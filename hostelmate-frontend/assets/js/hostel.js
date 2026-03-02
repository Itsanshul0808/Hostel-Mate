// ============================================================
// hostel.js – Hostel browse, search, and booking
// ============================================================

document.addEventListener('DOMContentLoaded', () => {
    requireAuth();
    renderNavbar('hostels');
    loadHostels();
});

async function loadHostels() {
    const container = document.getElementById('hostel-list');
    container.innerHTML = `<div class="hm-loader"><div class="spinner"></div> Loading hostels...</div>`;
    try {
        const res = await api.get('/hostels');
        renderHostels(res.data || []);
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ Failed to load hostels: ${err.message}</div>`;
    }
}

async function searchHostels() {
    const city = document.getElementById('filter-city').value.trim();
    const minPrice = document.getElementById('filter-min').value;
    const maxPrice = document.getElementById('filter-max').value;
    const avail = document.getElementById('filter-avail').value;

    const params = new URLSearchParams();
    if (city) params.append('city', city);
    if (minPrice) params.append('minPrice', minPrice);
    if (maxPrice) params.append('maxPrice', maxPrice);
    if (avail) params.append('available', avail);

    const container = document.getElementById('hostel-list');
    container.innerHTML = `<div class="hm-loader"><div class="spinner"></div> Searching...</div>`;
    try {
        const res = await api.get(`/hostels/search?${params.toString()}`);
        renderHostels(res.data || []);
    } catch (err) {
        container.innerHTML = `<div class="hm-alert hm-alert-error">❌ Search failed: ${err.message}</div>`;
    }
}

function renderHostels(hostels) {
    const container = document.getElementById('hostel-list');
    if (!hostels.length) {
        container.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon">🏚️</div>
        <h3>No hostels found</h3>
        <p>Try changing your search filters.</p>
      </div>`;
        return;
    }
    const icons = ['🏨', '🏠', '🏡', '🏢', '🏬'];
    container.innerHTML = `<div class="hostel-grid">${hostels.map((h, i) => `
    <div class="hostel-card">
      <div class="hostel-thumb">${icons[i % icons.length]}</div>
      <div class="hostel-body">
        <div class="hostel-name">${h.name}</div>
        <div class="hostel-city">📍 ${h.address}, ${h.city}</div>
        <div class="hostel-meta">
          <span class="badge-hm badge-info">${h.genderType?.replace('_', ' ')}</span>
          <span class="avail-pill ${h.availableRooms > 0 ? 'available' : 'unavailable'}">
            ${h.availableRooms > 0 ? '✅ ' + h.availableRooms + ' Available' : '❌ Full'}
          </span>
        </div>
        ${h.amenities ? `<p style="font-size:.8rem;color:var(--muted);margin-bottom:12px;">🛜 ${h.amenities.split(',').slice(0, 4).join(' · ')}</p>` : ''}
        <div class="hostel-price">${formatCurrency(h.pricePerMonth)}<sub>/month</sub></div>
        <div class="hostel-actions" style="margin-top:14px;">
          <button class="btn-hm btn-outline-hm btn-sm-hm" onclick="viewRooms(${h.id})">🛏️ Rooms</button>
          <button class="btn-hm btn-primary-hm btn-sm-hm" onclick="startBooking(${h.id},'${h.name}')">Book Now →</button>
        </div>
      </div>
    </div>`).join('')}</div>`;
}

async function viewRooms(hostelId) {
    const modal = document.getElementById('room-modal');
    const list = document.getElementById('room-list');
    list.innerHTML = `<div class="hm-loader"><div class="spinner"></div> Loading rooms...</div>`;
    modal.classList.add('active');
    try {
        const res = await api.get(`/hostels/${hostelId}/rooms`);
        const rooms = res.data || [];
        if (!rooms.length) {
            list.innerHTML = `<p style="color:var(--muted);">No rooms defined yet.</p>`;
            return;
        }
        list.innerHTML = `<table class="hm-table">
      <thead><tr><th>Room</th><th>Type</th><th>Floor</th><th>Price</th><th>Status</th><th>Action</th></tr></thead>
      <tbody>${rooms.map(r => `
        <tr>
          <td>#${r.roomNumber}</td>
          <td>${r.roomType}</td>
          <td>${r.floorNo}</td>
          <td>${formatCurrency(r.price)}</td>
          <td><span class="avail-pill ${r.isAvailable ? 'available' : 'unavailable'}">${r.isAvailable ? '✅ Available' : '❌ Booked'}</span></td>
          <td>${r.isAvailable ? `<button class="btn-hm btn-primary-hm btn-sm-hm" onclick="bookRoom(${r.id}, ${r.price})">Book</button>` : '—'}</td>
        </tr>`).join('')}</tbody>
    </table>`;
    } catch (err) {
        list.innerHTML = `<div class="hm-alert hm-alert-error">❌ ${err.message}</div>`;
    }
}

function startBooking(hostelId, name) {
    viewRooms(hostelId);
}

function bookRoom(roomId, price) {
    const userId = Session.getUserId();
    const today = new Date().toISOString().split('T')[0];
    const end = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
    // Pass booking info to payment page
    const params = new URLSearchParams({ type: 'booking', roomId, userId, price, checkIn: today, checkOut: end });
    window.location.href = `payment.html?${params.toString()}`;
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}
