// ============================================================
// payment.js – Payment Processing & Result Display
// ============================================================

const params = new URLSearchParams(window.location.search);
let paymentType = params.get('type');
let selectedMethod = 'UPI';

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    renderNavbar('');
    populateSummary();
});

function populateSummary() {
    const amount = parseFloat(params.get('amount') || 0);
    const typeLabels = { booking: 'PG / Hostel Booking', mess: 'Mess Subscription', rental: 'Essentials Rental' };

    document.getElementById('summary-type').textContent = typeLabels[paymentType] || paymentType;
    document.getElementById('summary-amount').textContent = formatCurrency(amount);

    if (paymentType === 'booking') {
        const checkIn = params.get('checkIn');
        const checkOut = params.get('checkOut');
        document.getElementById('summary-desc').textContent = `Room ID #${params.get('roomId')} · Check-in: ${formatDate(checkIn)}`;
    } else if (paymentType === 'mess') {
        const start = params.get('startDate'), end = params.get('endDate');
        document.getElementById('summary-desc').textContent = `Plan ID #${params.get('messPlanId')} · ${formatDate(start)} → ${formatDate(end)}`;
    } else if (paymentType === 'rental') {
        const start = params.get('startDate'), end = params.get('endDate');
        document.getElementById('summary-desc').textContent = `Item ID #${params.get('rentalItemId')} · ${formatDate(start)} → ${formatDate(end)}`;
    }
}

function selectMethod(el, method) {
    document.querySelectorAll('.pay-method').forEach(m => m.classList.remove('selected'));
    el.classList.add('selected');
    selectedMethod = method;
}

async function processPayment() {
    const btn = document.getElementById('pay-btn');
    const amount = parseFloat(params.get('amount') || 0);
    const userId = parseInt(params.get('userId') || Session.getUserId());

    if (!amount || amount <= 0) {
        showToast('Invalid payment amount', 'error');
        return;
    }

    btn.textContent = '⏳ Processing...';
    btn.disabled = true;

    // Simulate processing delay
    await new Promise(r => setTimeout(r, 1800));

    try {
        const payRes = await api.post('/payments/process', {
            userId, amount, paymentMethod: selectedMethod,
            description: `HOSTELMATE – ${paymentType}`
        });

        const payment = payRes.data;

        if (payment.status === 'SUCCESS') {
            await confirmService(payment.id);
            document.getElementById('txn-id').textContent = payment.transactionId;
            document.getElementById('payment-form-section').style.display = 'none';
            document.getElementById('success-result').style.display = 'block';
            showToast('Payment successful!', 'success');
        } else {
            document.getElementById('payment-form-section').style.display = 'none';
            document.getElementById('fail-result').style.display = 'block';
            showToast('Payment failed. Please retry.', 'error');
        }
    } catch (err) {
        document.getElementById('payment-form-section').style.display = 'none';
        document.getElementById('fail-result').style.display = 'block';
        console.error(err);
    }
}

async function confirmService(paymentId) {
    const userId = parseInt(params.get('userId') || Session.getUserId());
    try {
        if (paymentType === 'booking') {
            const today = params.get('checkIn') || new Date().toISOString().split('T')[0];
            const end = params.get('checkOut') || null;
            const res = await api.post(`/hostels/book?paymentId=${paymentId}`, {
                userId, roomId: parseInt(params.get('roomId')), checkIn: today, checkOut: end
            });
            const bookingId = res.data?.id;
            document.getElementById('confirm-id-box').innerHTML =
                `<div class="badge-hm badge-success" style="font-size:.9rem;padding:8px 16px;">✅ Booking ID: #${bookingId}</div>`;
        } else if (paymentType === 'mess') {
            const res = await api.post(`/mess/subscribe?paymentId=${paymentId}`, {
                userId, messPlanId: parseInt(params.get('messPlanId')),
                startDate: params.get('startDate'), endDate: params.get('endDate')
            });
            document.getElementById('confirm-id-box').innerHTML =
                `<div class="badge-hm badge-success" style="font-size:.9rem;padding:8px 16px;">✅ Subscription ID: #${res.data?.id}</div>`;
        } else if (paymentType === 'rental') {
            const res = await api.post(`/rentals/confirm?paymentId=${paymentId}`, {
                userId, rentalItemId: parseInt(params.get('rentalItemId')),
                startDate: params.get('startDate'), endDate: params.get('endDate')
            });
            document.getElementById('confirm-id-box').innerHTML =
                `<div class="badge-hm badge-success" style="font-size:.9rem;padding:8px 16px;">✅ Rental ID: #${res.data?.id}</div>`;
        }
    } catch (err) {
        console.warn('Service confirmation error:', err.message);
    }
}

function retryPayment() {
    document.getElementById('fail-result').style.display = 'none';
    document.getElementById('payment-form-section').style.display = 'block';
    const btn = document.getElementById('pay-btn');
    btn.textContent = '🔒 Pay Now';
    btn.disabled = false;
}
