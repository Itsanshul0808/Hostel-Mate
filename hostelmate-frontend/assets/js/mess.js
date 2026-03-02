// ============================================================
// mess.js – Mess Plans & Subscriptions
// ============================================================

let selectedPlan = null;

document.addEventListener('DOMContentLoaded', async () => {
    requireAuth();
    renderNavbar('mess');
    await Promise.all([loadPlans(), loadSubscriptions()]);
    setDefaultDates();
});

function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    const next = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const s = document.getElementById('sub-start');
    const e = document.getElementById('sub-end');
    if (s) { s.value = today; s.min = today; }
    if (e) { e.value = next; e.min = today; }
    document.getElementById('sub-start')?.addEventListener('change', updateCostPreview);
    document.getElementById('sub-end')?.addEventListener('change', updateCostPreview);
}

async function loadPlans() {
    const container = document.getElementById('plans-list');
    try {
        const res = await api.get('/mess/plans');
        const plans = res.data || [];
        if (!plans.length) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">🍽️</div><h3>No plans available</h3></div>`;
            return;
        }
        const typeIcons = { VEG: '🥦', NON_VEG: '🍗', BOTH: '🥗' };
        const typeBadge = { VEG: 'badge-success', NON_VEG: 'badge-danger', BOTH: 'badge-info' };
        container.innerHTML = `<div class="plans-grid">${plans.map(p => `
      <div class="plan-card">
        <div class="plan-icon">${typeIcons[p.planType] || '🍱'}</div>
        <div class="plan-name">${p.planName}</div>
        <div class="plan-badge">
          <span class="badge-hm ${typeBadge[p.planType] || 'badge-info'}">${p.planType?.replace('_', ' ')}</span>
          <span class="badge-hm badge-warning">⏰ ${p.mealsPerDay}x / day</span>
        </div>
        <div class="plan-price">${formatCurrency(p.pricePerMonth)}<sub>/month</sub></div>
        <div class="plan-menu">${p.menuDescription || 'Balanced daily meals'}</div>
        <button class="btn-hm btn-primary-hm" style="width:100%;justify-content:center;"
          onclick="openSubscribeModal(${JSON.stringify(p).replace(/"/g, '&quot;')})">
          Subscribe Now
        </button>
      </div>`).join('')}</div>`;
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ ${err.message}</div>`;
    }
}

async function loadSubscriptions() {
    const container = document.getElementById('subs-list');
    try {
        const res = await api.get(`/mess/subscriptions/user/${Session.getUserId()}`);
        const subs = res.data || [];
        if (!subs.length) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><h3>No subscriptions yet</h3><p>Subscribe to a mess plan above.</p></div>`;
            return;
        }
        container.innerHTML = `<table class="hm-table">
      <thead><tr><th>Plan</th><th>From</th><th>To</th><th>Amount</th><th>Status</th></tr></thead>
      <tbody>${subs.map(s => `<tr>
        <td><strong>${s.messPlan?.planName || '—'}</strong></td>
        <td>${formatDate(s.startDate)}</td>
        <td>${formatDate(s.endDate)}</td>
        <td>${formatCurrency(s.totalAmount)}</td>
        <td><span class="badge-hm ${s.status === 'ACTIVE' ? 'badge-success' : s.status === 'EXPIRED' ? 'badge-warning' : 'badge-danger'}">${s.status}</span></td>
      </tr>`).join('')}</tbody>
    </table>`;
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ ${err.message}</div>`;
    }
}

function openSubscribeModal(plan) {
    selectedPlan = plan;
    document.getElementById('modal-plan-name').textContent = plan.planName + ' – ' + formatCurrency(plan.pricePerMonth) + '/month';
    updateCostPreview();
    document.getElementById('subscribe-modal').classList.add('active');
}

function updateCostPreview() {
    if (!selectedPlan) return;
    const start = new Date(document.getElementById('sub-start').value);
    const end = new Date(document.getElementById('sub-end').value);
    if (isNaN(start) || isNaN(end) || end <= start) {
        document.getElementById('sub-cost-preview').textContent = '';
        return;
    }
    const months = Math.max(1, Math.ceil((end - start) / (30 * 24 * 60 * 60 * 1000)));
    const total = months * selectedPlan.pricePerMonth;
    document.getElementById('sub-cost-preview').textContent = `💰 Total: ${formatCurrency(total)} for ~${months} month(s)`;
}

function proceedToPayment() {
    const userId = Session.getUserId();
    const start = document.getElementById('sub-start').value;
    const end = document.getElementById('sub-end').value;
    if (!start || !end || new Date(end) <= new Date(start)) {
        showToast('Please select valid start and end dates', 'error');
        return;
    }
    const months = Math.max(1, Math.ceil((new Date(end) - new Date(start)) / (30 * 24 * 60 * 60 * 1000)));
    const amount = months * selectedPlan.pricePerMonth;
    const params = new URLSearchParams({
        type: 'mess', messPlanId: selectedPlan.id, userId, amount,
        startDate: start, endDate: end
    });
    window.location.href = `payment.html?${params.toString()}`;
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}
