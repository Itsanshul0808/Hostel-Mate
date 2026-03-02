// ============================================================
// admin.js – Admin Dashboard Logic
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
    requireAuth();
    if (!Session.isAdmin()) {
        showToast('Admin access required', 'error');
        setTimeout(() => window.location.href = 'dashboard.html', 1500);
        return;
    }
    renderNavbar('admin');
    await Promise.all([loadAnalytics(), loadAdminHostels(), loadAdminMess(), loadAdminRentals()]);
});

// ── Analytics ────────────────────────────────────────────────
async function loadAnalytics() {
    try {
        const res = await api.get('/admin/analytics');
        const d = res.data;
        document.getElementById('a-users').textContent = d.totalUsers || 0;
        document.getElementById('a-bookings').textContent = d.totalBookings || 0;
        document.getElementById('a-confirmed').textContent = d.confirmedBookings || 0;
        document.getElementById('a-rentals').textContent = d.activeRentals || 0;
        document.getElementById('a-subs').textContent = d.activeSubscriptions || 0;
        document.getElementById('a-revenue').textContent = formatCurrency(d.totalRevenue || 0);
    } catch (err) {
        console.warn('Analytics error:', err.message);
    }
}

// ── Tab Switcher ─────────────────────────────────────────────
function switchTab(tabId, el) {
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.admin-tab').forEach(t => t.classList.remove('active'));
    document.getElementById(tabId).classList.add('active');
    el.classList.add('active');
}

// ── HOSTELS ──────────────────────────────────────────────────
async function loadAdminHostels() {
    const container = document.getElementById('admin-hostel-list');
    try {
        const res = await api.get('/hostels');
        const hostels = res.data || [];
        if (!hostels.length) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">🏚️</div><h3>No hostels found</h3></div>`;
            return;
        }
        container.innerHTML = `<table class="hm-table">
      <thead><tr><th>Name</th><th>City</th><th>Price/Mo</th><th>Rooms</th><th>Available</th><th>Type</th><th>Actions</th></tr></thead>
      <tbody>${hostels.map(h => `<tr>
        <td><strong>${h.name}</strong></td>
        <td>${h.city}</td>
        <td>${formatCurrency(h.pricePerMonth)}</td>
        <td>${h.totalRooms}</td>
        <td><span class="avail-pill ${h.availableRooms > 0 ? 'available' : 'unavailable'}">${h.availableRooms}</span></td>
        <td><span class="badge-hm badge-info">${h.genderType?.replace('_', ' ')}</span></td>
        <td><button class="btn-hm btn-danger-hm btn-sm-hm" onclick="deleteHostelAdmin(${h.id})">🗑️ Delete</button></td>
      </tr>`).join('')}</tbody>
    </table>`;
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ ${err.message}</div>`;
    }
}

async function addHostel() {
    const name = document.getElementById('h-name').value.trim();
    const city = document.getElementById('h-city').value.trim();
    const address = document.getElementById('h-address').value.trim();
    const pricePerMonth = parseFloat(document.getElementById('h-price').value);
    const totalRooms = parseInt(document.getElementById('h-rooms').value);
    const availableRooms = parseInt(document.getElementById('h-avail').value);
    const genderType = document.getElementById('h-gender').value;
    const amenities = document.getElementById('h-amenities').value.trim();
    const description = document.getElementById('h-desc').value.trim();

    if (!name || !city || !address || !pricePerMonth) {
        showToast('Please fill required fields', 'error'); return;
    }
    try {
        await api.post('/hostels', { name, city, address, pricePerMonth, totalRooms, availableRooms, genderType, amenities, description });
        showToast('Hostel added successfully!', 'success');
        await loadAdminHostels();
        ['h-name', 'h-city', 'h-address', 'h-price', 'h-rooms', 'h-avail', 'h-amenities', 'h-desc'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
    } catch (err) {
        showToast(err.message, 'error');
    }
}

async function deleteHostelAdmin(id) {
    if (!confirm('Delete this hostel? This cannot be undone.')) return;
    try {
        await api.delete(`/hostels/${id}`);
        showToast('Hostel deleted', 'success');
        loadAdminHostels();
    } catch (err) {
        showToast(err.message, 'error');
    }
}

// ── MESS PLANS ────────────────────────────────────────────────
async function loadAdminMess() {
    const container = document.getElementById('admin-mess-list');
    try {
        const res = await api.get('/mess/plans');
        const plans = res.data || [];
        if (!plans.length) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">🍽️</div><h3>No plans yet</h3></div>`;
            return;
        }
        container.innerHTML = `<table class="hm-table">
      <thead><tr><th>Plan Name</th><th>Type</th><th>Price/Mo</th><th>Meals/Day</th><th>Status</th><th>Actions</th></tr></thead>
      <tbody>${plans.map(p => `<tr>
        <td><strong>${p.planName}</strong></td>
        <td>${p.planType?.replace('_', ' ')}</td>
        <td>${formatCurrency(p.pricePerMonth)}</td>
        <td>${p.mealsPerDay}</td>
        <td><span class="badge-hm ${p.isActive ? 'badge-success' : 'badge-danger'}">${p.isActive ? 'Active' : 'Inactive'}</span></td>
        <td><button class="btn-hm btn-danger-hm btn-sm-hm" onclick="deleteMessAdmin(${p.id})">🗑️ Delete</button></td>
      </tr>`).join('')}</tbody>
    </table>`;
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ ${err.message}</div>`;
    }
}

async function addMessPlan() {
    const planName = document.getElementById('m-name').value.trim();
    const planType = document.getElementById('m-type').value;
    const pricePerMonth = parseFloat(document.getElementById('m-price').value);
    const mealsPerDay = parseInt(document.getElementById('m-meals').value);
    const menuDescription = document.getElementById('m-menu').value.trim();

    if (!planName || !pricePerMonth) { showToast('Fill required fields', 'error'); return; }
    try {
        await api.post('/mess/plans', { planName, planType, pricePerMonth, mealsPerDay, menuDescription, isActive: true });
        showToast('Mess plan added!', 'success');
        await loadAdminMess();
        ['m-name', 'm-price', 'm-menu'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    } catch (err) { showToast(err.message, 'error'); }
}

async function deleteMessAdmin(id) {
    if (!confirm('Delete this mess plan?')) return;
    try { await api.delete(`/mess/plans/${id}`); showToast('Plan deleted', 'success'); loadAdminMess(); }
    catch (err) { showToast(err.message, 'error'); }
}

// ── RENTAL ITEMS ─────────────────────────────────────────────
async function loadAdminRentals() {
    const container = document.getElementById('admin-rental-list');
    try {
        const res = await api.get('/rentals/items');
        const items = res.data || [];
        if (!items.length) {
            container.innerHTML = `<div class="empty-state"><div class="empty-icon">📦</div><h3>No items yet</h3></div>`;
            return;
        }
        container.innerHTML = `<table class="hm-table">
      <thead><tr><th>Item</th><th>Category</th><th>Price/Day</th><th>Total</th><th>Available</th><th>Actions</th></tr></thead>
      <tbody>${items.map(i => `<tr>
        <td><strong>${i.itemName}</strong></td>
        <td>${i.category || '—'}</td>
        <td>${formatCurrency(i.pricePerDay)}</td>
        <td>${i.totalStock}</td>
        <td><span class="avail-pill ${i.availableStock > 0 ? 'available' : 'unavailable'}">${i.availableStock}</span></td>
        <td><button class="btn-hm btn-danger-hm btn-sm-hm" onclick="deleteRentalAdmin(${i.id})">🗑️ Delete</button></td>
      </tr>`).join('')}</tbody>
    </table>`;
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ ${err.message}</div>`;
    }
}

async function addRentalItem() {
    const itemName = document.getElementById('r-name').value.trim();
    const category = document.getElementById('r-cat').value;
    const pricePerDay = parseFloat(document.getElementById('r-price').value);
    const totalStock = parseInt(document.getElementById('r-stock').value);
    const description = document.getElementById('r-desc').value.trim();

    if (!itemName || !pricePerDay) { showToast('Fill required fields', 'error'); return; }
    try {
        await api.post('/rentals/items', { itemName, category, pricePerDay, totalStock, availableStock: totalStock, description });
        showToast('Item added!', 'success');
        await loadAdminRentals();
        ['r-name', 'r-price', 'r-stock', 'r-desc'].forEach(id => { const el = document.getElementById(id); if (el) el.value = ''; });
    } catch (err) { showToast(err.message, 'error'); }
}

async function deleteRentalAdmin(id) {
    if (!confirm('Delete this rental item?')) return;
    try { await api.delete(`/rentals/items/${id}`); showToast('Item deleted', 'success'); loadAdminRentals(); }
    catch (err) { showToast(err.message, 'error'); }
}
