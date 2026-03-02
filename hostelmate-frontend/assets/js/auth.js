// ============================================================
// auth.js – Login & Registration Logic
// ============================================================

function showAlert(msg, type = 'error') {
    const box = document.getElementById('alert-box');
    if (!box) return;
    box.innerHTML = `<div class="hm-alert hm-alert-${type}">${type === 'error' ? '❌' : '✅'} ${msg}</div>`;
}

// ── Login ─────────────────────────────────────────────────────
const loginForm = document.getElementById('login-form');
if (loginForm) {
    // Redirect if already logged in
    if (Session.isLoggedIn()) window.location.href = 'dashboard.html';

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('login-btn');
        btn.textContent = 'Signing in...';
        btn.disabled = true;

        const body = {
            email: document.getElementById('email').value.trim(),
            password: document.getElementById('password').value,
        };

        try {
            const res = await api.post('/auth/login', body);
            Session.set(res.data);
            showAlert('Login successful! Redirecting...', 'success');
            setTimeout(() => window.location.href = 'dashboard.html', 900);
        } catch (err) {
            showAlert(err.message || 'Invalid email or password');
            btn.textContent = 'Sign In';
            btn.disabled = false;
        }
    });
}

// ── Register ──────────────────────────────────────────────────
const registerForm = document.getElementById('register-form');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = document.getElementById('reg-btn');
        const pass = document.getElementById('reg-password').value;
        const conf = document.getElementById('reg-confirm').value;

        if (pass !== conf) {
            showAlert('Passwords do not match');
            return;
        }

        btn.textContent = 'Creating account...';
        btn.disabled = true;

        const body = {
            name: document.getElementById('reg-name').value.trim(),
            email: document.getElementById('reg-email').value.trim(),
            password: pass,
            phone: document.getElementById('reg-phone').value.trim(),
        };

        try {
            await api.post('/auth/register', body);
            showAlert('Account created! Redirecting to login...', 'success');
            setTimeout(() => window.location.href = 'index.html', 1400);
        } catch (err) {
            showAlert(err.message || 'Registration failed');
            btn.textContent = 'Create Account';
            btn.disabled = false;
        }
    });
}
