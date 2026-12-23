// ========== ADMIN LOGIN SETTINGS ==========
const ADMIN_PASSWORD = 'apex2026';
// ==========================================

// API base URL
const API = '/api';

// --- Login Functions ---
function isLoggedIn() {
  return sessionStorage.getItem('admin_logged_in') === 'true';
}

function showLoginModal() {
  document.getElementById('login-modal').classList.add('active');
}

function hideLoginModal() {
  document.getElementById('login-modal').classList.remove('active');
}

function showAdmin() {
  const admin = document.getElementById('admin');
  const navLink = document.getElementById('admin-nav-link');
  const logout = document.getElementById('admin-logout');
  if (admin) admin.classList.add('visible');
  if (navLink) navLink.style.display = 'none';
  if (logout) logout.style.display = 'block';
  loadBookings();
}

function hideAdmin() {
  const admin = document.getElementById('admin');
  const navLink = document.getElementById('admin-nav-link');
  const logout = document.getElementById('admin-logout');
  if (admin) admin.classList.remove('visible');
  if (navLink) navLink.style.display = 'block';
  if (logout) logout.style.display = 'none';
}

// Login form handler
document.getElementById('login-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const password = document.getElementById('login-password').value;
  const error = document.getElementById('login-error');

  if (password === ADMIN_PASSWORD) {
    sessionStorage.setItem('admin_logged_in', 'true');
    hideLoginModal();
    document.getElementById('login-password').value = '';
    error.style.display = 'none';
    showAdmin();
  } else {
    error.style.display = 'block';
    error.textContent = 'Incorrect password. Try again.';
  }
});

// Logout handler
document.getElementById('admin-logout').addEventListener('click', (e) => {
  e.preventDefault();
  sessionStorage.removeItem('admin_logged_in');
  hideAdmin();
});

// Close modal
document.querySelector('.close-btn').addEventListener('click', hideLoginModal);
document.getElementById('login-modal').addEventListener('click', (e) => {
  if (e.target.id === 'login-modal') hideLoginModal();
});

// Admin link click
document.getElementById('admin-nav-link').addEventListener('click', (e) => {
  e.preventDefault();
  if (isLoggedIn()) {
    showAdmin();
  } else {
    showLoginModal();
  }
});

// Check login state on page load
if (isLoggedIn()) {
  showAdmin();
} else {
  hideAdmin();
}

// --- Populate Service Select ---
async function populateServiceSelect() {
  try {
    const res = await fetch(`${API}/services`);
    const services = await res.json();
    const select = document.getElementById('service-select');
    select.innerHTML = '<option value="">-- Choose a service --</option>' +
      services.map(s => `<option value="${s.title}">${s.title}</option>`).join('');
  } catch (err) {
    console.error('Error populating services:', err);
  }
}

// --- Init ---
loadServices();
loadPricing();
populateServiceSelect();

// Check login state on page load
if (isLoggedIn()) {
  showAdmin();
}

// --- Load Services ---
async function loadServices() {
  try {
    const res = await fetch(`${API}/services`);
    const services = await res.json();
    const grid = document.getElementById('services-grid');
    grid.innerHTML = services.map(s => `
      <div class="service-card">
        <span class="service-icon">${s.icon}</span>
        <h3>${s.title}</h3>
        <p>${s.description}</p>
        <ul class="features">
          ${s.features.map(f => `<li>${f}</li>`).join('')}
        </ul>
      </div>
    `).join('');
  } catch (err) {
    console.error('Error loading services:', err);
  }
}

// --- Load Pricing ---
async function loadPricing() {
  try {
    const res = await fetch(`${API}/pricing`);
    const plans = await res.json();
    const grid = document.getElementById('pricing-grid');
    grid.innerHTML = plans.map(p => `
      <div class="pricing-card ${p.popular ? 'popular' : ''}">
        <h3>${p.name}</h3>
        <div class="price-value">$${p.price}</div>
        <div class="price-interval">${p.interval}</div>
        <p>${p.description}</p>
        <ul class="features">
          ${p.features.map(f => `<li>${f}</li>`).join('')}
        </ul>
        <button class="btn btn-primary btn-block">Choose Plan</button>
      </div>
    `).join('');
  } catch (err) {
    console.error('Error loading pricing:', err);
  }
}