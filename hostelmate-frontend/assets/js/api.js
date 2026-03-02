// ============================================================
// HOSTELMATE — Centralized API Utility
// ============================================================

const API_BASE = 'http://localhost:8080/api';

// ── Toast Notification System ─────────────────────────────────
function showToast(message, type = 'info') {
  let container = document.getElementById('hm-toast-container');
  if (!container) {
    container = document.createElement('div');
    container.id = 'hm-toast-container';
    document.body.appendChild(container);
  }
  const toast = document.createElement('div');
  toast.className = `hm-toast ${type}`;
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// ── Session Helpers ───────────────────────────────────────────
const Session = {
  set(user) { localStorage.setItem('hm_user', JSON.stringify(user)); },
  get()     { try { return JSON.parse(localStorage.getItem('hm_user')); } catch { return null; } },
  clear()   { localStorage.removeItem('hm_user'); },
  isLoggedIn() { return !!this.get(); },
  getUserId()  { return this.get()?.userId; },
  getRole()    { return this.get()?.role; },
  isAdmin()    { return this.get()?.role === 'ADMIN'; },
};

// ── Guard: require login ──────────────────────────────────────
function requireAuth() {
  if (!Session.isLoggedIn()) {
    window.location.href = 'index.html';
  }
}

function requireAdmin() {
  if (!Session.isAdmin()) {
    showToast('Admin access required', 'error');
    setTimeout(() => window.location.href = 'dashboard.html', 1500);
  }
}

// ── Core Fetch Wrapper ────────────────────────────────────────
async function apiRequest(method, endpoint, body = null) {
  const url = API_BASE + endpoint;
  const options = {
    method,
    headers: { 'Content-Type': 'application/json' },
  };
  if (body) options.body = JSON.stringify(body);
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.message || 'Request failed');
  return data;
}

const api = {
  get:    (endpoint)       => apiRequest('GET',    endpoint),
  post:   (endpoint, body) => apiRequest('POST',   endpoint, body),
  put:    (endpoint, body) => apiRequest('PUT',    endpoint, body),
  delete: (endpoint)       => apiRequest('DELETE', endpoint),
};

// ── Navbar Renderer ────────────────────────────────────────────
function renderNavbar(activePage = '') {
  const user = Session.get();
  const isLogged = !!user;
  const isAdmin  = user?.role === 'ADMIN';

  const navLinks = isLogged ? `
    <a href="dashboard.html" class="${activePage==='dashboard'?'active':''}">🏠 Dashboard</a>
    <a href="hostels.html"   class="${activePage==='hostels'?'active':''}">🏨 Hostels</a>
    <a href="mess.html"      class="${activePage==='mess'?'active':''}">🍱 Mess</a>
    <a href="rentals.html"   class="${activePage==='rentals'?'active':''}">📦 Rentals</a>
    ${isAdmin ? `<a href="admin-dashboard.html" class="${activePage==='admin'?'active':''}">⚙️ Admin</a>` : ''}
    <a href="#" class="btn-logout" onclick="logout()">Logout</a>
  ` : `
    <a href="index.html">Login</a>
    <a href="register.html">Register</a>
  `;

  const navbar = `
  <nav class="hm-navbar">
    <a class="brand" href="${isLogged ? 'dashboard.html' : 'index.html'}">
      HOSTEL<span>MATE</span>
    </a>
    <div class="nav-links">
      ${navLinks}
    </div>
  </nav>`;

  document.body.insertAdjacentHTML('afterbegin', navbar);
}

function logout() {
  Session.clear();
  showToast('Logged out successfully', 'success');
  setTimeout(() => window.location.href = 'index.html', 800);
}

// ── Format Currency ────────────────────────────────────────────
function formatCurrency(amount) {
  return '₹' + Number(amount).toLocaleString('en-IN');
}

// ── Format Date ────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

// ── Loader ────────────────────────────────────────────────────
function showLoader(containerId) {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = `<div class="hm-loader"><div class="spinner"></div> Loading...</div>`;
}

function showEmpty(containerId, icon = '📭', title = 'No data found', msg = '') {
  const el = document.getElementById(containerId);
  if (el) el.innerHTML = `
    <div class="empty-state">
      <div class="empty-icon">${icon}</div>
      <h3>${title}</h3>
      <p>${msg}</p>
    </div>`;
}
