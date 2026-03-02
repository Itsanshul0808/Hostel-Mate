// ============================================================
// dashboard.js
// ============================================================

document.addEventListener('DOMContentLoaded', async () => {
    requireAuth();
    renderNavbar('dashboard');
    const user = Session.get();
    document.getElementById('user-name').textContent = user?.name || 'Student';

    const uid = Session.getUserId();

    // Fetch activity stats in parallel
    try {
        const [bookings, subs, rentals, payments] = await Promise.all([
            api.get(`/hostels/bookings/user/${uid}`),
            api.get(`/mess/subscriptions/user/${uid}`),
            api.get(`/rentals/user/${uid}`),
            api.get(`/payments/user/${uid}`),
        ]);

        const activeBookings = (bookings.data || []).filter(b => b.status === 'CONFIRMED').length;
        const activeSubs = (subs.data || []).filter(s => s.status === 'ACTIVE').length;
        const activeRentals = (rentals.data || []).filter(r => r.status === 'ACTIVE').length;

        document.getElementById('stat-bookings').textContent = activeBookings;
        document.getElementById('stat-subs').textContent = activeSubs;
        document.getElementById('stat-rentals').textContent = activeRentals;
        document.getElementById('stat-payments').textContent = (payments.data || []).length;
    } catch (err) {
        console.warn('Stats failed to load:', err.message);
        ['stat-bookings', 'stat-subs', 'stat-rentals', 'stat-payments'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.textContent = '0';
        });
    }
});
