/**
 * Authentication Module
 * Handles user authentication UI and state
 */

/**
 * Update auth UI based on login state
 */
function updateAuthUI() {
    const guestLinks = document.getElementById('guestLinks');
    const userMenu = document.getElementById('userMenu');
    const userNameSpan = document.getElementById('userName');
    const adminLink = document.getElementById('adminLink');

    if (api.isLoggedIn()) {
        const user = api.getUser();

        if (guestLinks) guestLinks.classList.add('hidden');
        if (userMenu) {
            userMenu.classList.remove('hidden');
            if (userNameSpan && user) {
                userNameSpan.textContent = user.name.split(' ')[0];
            }
        }

        // Show admin link for admins
        if (adminLink && user && user.role === 'admin') {
            adminLink.classList.remove('hidden');
            adminLink.href = '/pages/admin/dashboard.html';
        }
    } else {
        if (guestLinks) guestLinks.classList.remove('hidden');
        if (userMenu) userMenu.classList.add('hidden');
    }
}

/**
 * Update cart count in navbar
 */
async function updateCartCount() {
    const cartCountEl = document.getElementById('cartCount');
    if (!cartCountEl) return;

    if (api.isLoggedIn()) {
        try {
            const data = await api.get('/cart', true);
            cartCountEl.textContent = data.cart.totalItems || 0;
        } catch (error) {
            cartCountEl.textContent = 0;
        }
    } else {
        // Get from localStorage for guests
        const cart = JSON.parse(localStorage.getItem('guestCart') || '[]');
        const count = cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCountEl.textContent = count;
    }
}

/**
 * Handle logout
 */
function setupLogout() {
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            api.removeToken();
            showToast('Logged out successfully', 'success');
            setTimeout(() => {
                window.location.href = '/';
            }, 1000);
        });
    }
}

/**
 * Protect page - redirect to login if not authenticated
 */
function requireAuth() {
    if (!api.isLoggedIn()) {
        window.location.href = '/pages/login.html?redirect=' + encodeURIComponent(window.location.pathname);
        return false;
    }
    return true;
}

/**
 * Protect admin pages
 */
function requireAdmin() {
    if (!requireAuth()) return false;

    if (!api.isAdmin()) {
        showToast('Admin access required', 'error');
        setTimeout(() => {
            window.location.href = '/';
        }, 1500);
        return false;
    }
    return true;
}

/**
 * Redirect if already logged in
 */
function redirectIfLoggedIn() {
    if (api.isLoggedIn()) {
        const params = getUrlParams();
        const redirect = params.get('redirect') || '/';
        window.location.href = redirect;
    }
}

/**
 * Handle login form submission
 */
async function handleLogin(event) {
    event.preventDefault();

    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    // Get form data
    const email = form.email.value.trim();
    const password = form.password.value;

    // Validate
    if (!email || !password) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    // Show loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Logging in...';

    try {
        const data = await api.post('/auth/login', { email, password }, false);

        // Store token and user
        api.setToken(data.token);
        api.setUser(data.user);

        showToast('Login successful!', 'success');

        // Redirect
        const params = getUrlParams();
        const redirect = params.get('redirect') || '/';
        setTimeout(() => {
            window.location.href = redirect;
        }, 1000);

    } catch (error) {
        showToast(error.message || 'Login failed', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

/**
 * Handle registration form submission
 */
async function handleRegister(event) {
    event.preventDefault();

    const form = event.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;

    // Get form data
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const password = form.password.value;
    const confirmPassword = form.confirmPassword.value;

    // Validate
    if (!name || !email || !password || !confirmPassword) {
        showToast('Please fill in all fields', 'error');
        return;
    }

    if (password !== confirmPassword) {
        showToast('Passwords do not match', 'error');
        return;
    }

    if (password.length < 6) {
        showToast('Password must be at least 6 characters', 'error');
        return;
    }

    // Show loading
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating account...';

    try {
        const data = await api.post('/auth/register', { name, email, password }, false);

        // Store token and user
        api.setToken(data.token);
        api.setUser(data.user);

        showToast('Account created successfully!', 'success');

        // Redirect
        setTimeout(() => {
            window.location.href = '/';
        }, 1000);

    } catch (error) {
        showToast(error.message || 'Registration failed', 'error');
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalText;
    }
}

// Initialize auth on page load
document.addEventListener('DOMContentLoaded', () => {
    setupLogout();
});
