// ============================================================
// rental.js – Essentials Rental Logic
// ============================================================

let selectedItem = null;
let allItems = [];

document.addEventListener('DOMContentLoaded', async () => {
    requireAuth();
    renderNavbar('rentals');
    setDefaultDates();
    await Promise.all([loadItems(), loadMyRentals()]);
});

function setDefaultDates() {
    const today = new Date().toISOString().split('T')[0];
    const next = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    const s = document.getElementById('rent-start');
    const e = document.getElementById('rent-end');
    if (s) { s.value = today; s.min = today; s.addEventListener('change', calcCost); }
    if (e) { e.value = next; e.min = today; e.addEventListener('change', calcCost); }
}

async function loadItems() {
    const container = document.getElementById('items-list');
    container.innerHTML = `<div class="hm-loader"><div class="spinner"></div> Loading...</div>`;
    try {
        const res = await api.get('/rentals/items');
        allItems = res.data || [];
        renderItems(allItems);
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ ${err.message}</div>`;
    }
}

async function filterItems() {
    const cat = document.getElementById('filter-cat').value;
    const avail = document.getElementById('filter-avail').value;
    let filtered = [...allItems];
    if (cat) filtered = filtered.filter(i => i.category === cat);
    if (avail === 'available') filtered = filtered.filter(i => i.availableStock > 0);
    renderItems(filtered);
}

const catIcons = {
    Appliance: '🔌', Furniture: '🪑', Accessories: '🧴'
};

function renderItems(items) {
    const container = document.getElementById('items-list');
    if (!items.length) {
        container.innerHTML = `<div class="empty-state"><div class="empty-icon">📦</div><h3>No items found</h3></div>`;
        return;
    }
    container.innerHTML = `<div class="items-grid">${items.map(item => `
    <div class="item-card">
      <div class="item-icon">${catIcons[item.category] || '📦'}</div>
      <div class="item-name">${item.itemName}</div>
      <div class="item-cat">${item.category || ''}</div>
      <div>${item.availableStock > 0
            ? `<span class="avail-pill available">✅ ${item.availableStock} in stock</span>`
            : `<span class="avail-pill unavailable">❌ Out of stock</span>`}</div>
      <div class="item-rate" style="margin-top:8px;">${formatCurrency(item.pricePerDay)}<span style="font-size:.8rem;font-weight:400;color:var(--muted);">/day</span></div>
      <p style="font-size:.82rem;color:var(--muted);margin:6px 0 12px;">${item.description || ''}</p>
      <button class="btn-hm btn-primary-hm btn-sm-hm" style="width:100%;justify-content:center;"
        onclick="openRentModal(${JSON.stringify(item).replace(/"/g, '&quot;')})"
        ${item.availableStock <= 0 ? 'disabled style="opacity:.5;cursor:not-allowed;"' : ''}>
        ${item.availableStock > 0 ? 'Rent Now' : 'Out of Stock'}
      </button>
    </div>`).join('')}</div>`;
}

async function loadMyRentals() {
    const container = document.getElementById('my-rentals-list');
    try {
        const res = await api.get(`/rentals/user/${Session.getUserId()}`);
        const rentals = res.data || [];
        if (!rentals.length) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">📭</div><h3>No rentals yet</h3></div>`;
            return;
        }
        const statusBadge = { PENDING: 'badge-warning', ACTIVE: 'badge-success', RETURNED: 'badge-info', CANCELLED: 'badge-danger' };
        container.innerHTML = `<table class="hm-table">
      <thead><tr><th>Item</th><th>From</th><th>To</th><th>Cost</th><th>Status</th></tr></thead>
      <tbody>${rentals.map(r => `<tr>
        <td><strong>${r.rentalItem?.itemName || '—'}</strong></td>
        <td>${formatDate(r.startDate)}</td>
        <td>${formatDate(r.endDate)}</td>
        <td>${formatCurrency(r.totalCost)}</td>
        <td><span class="badge-hm ${statusBadge[r.status] || 'badge-info'}">${r.status}</span></td>
      </tr>`).join('')}</tbody>
    </table>`;
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ ${err.message}</div>`;
    }
}

function openRentModal(item) {
    selectedItem = item;
    document.getElementById('modal-item-name').textContent = item.itemName + ' – ' + formatCurrency(item.pricePerDay) + '/day';
    calcCost();
    document.getElementById('rent-modal').classList.add('active');
}

function calcCost() {
    if (!selectedItem) return;
    const start = new Date(document.getElementById('rent-start').value);
    const end = new Date(document.getElementById('rent-end').value);
    if (isNaN(start) || isNaN(end) || end <= start) {
        document.getElementById('cost-preview').style.display = 'none';
        return;
    }
    const days = Math.max(1, Math.ceil((end - start) / (24 * 60 * 60 * 1000)));
    const cost = days * selectedItem.pricePerDay;
    document.getElementById('cost-amount').textContent = ` ${formatCurrency(cost)} (${days} day${days > 1 ? 's' : ''})`;
    document.getElementById('cost-preview').style.display = 'block';
}

function proceedToRentalPayment() {
    const start = document.getElementById('rent-start').value;
    const end = document.getElementById('rent-end').value;
    if (!start || !end || new Date(end) <= new Date(start)) {
        showToast('Please select valid dates', 'error');
        return;
    }
    const days = Math.max(1, Math.ceil((new Date(end) - new Date(start)) / (24 * 60 * 60 * 1000)));
    const amount = days * selectedItem.pricePerDay;
    const params = new URLSearchParams({
        type: 'rental', rentalItemId: selectedItem.id,
        userId: Session.getUserId(), amount,
        startDate: start, endDate: end
    });
    window.location.href = `payment.html?${params.toString()}`;
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}
