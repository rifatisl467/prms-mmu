// ======= TOAST =======
function showToast(message, type = 'success') {
  Toastify({
    text: message,
    duration: 3000,
    gravity: 'top',
    position: 'right',
    backgroundColor: type === 'success' ? '#16a34a' : '#dc2626',
    stopOnFocus: true
  }).showToast();
}

function showError(msg) {
  showToast(msg, 'error');
}

// ======= LOGIN =======
async function handleLogin() {
  const username = document.getElementById('username').value.trim();
  const password = document.getElementById('password').value.trim();

  if (!username || !password) {
    showError('Please enter your username and password');
    return;
  }

  try {
    // Try admin login first
    let res = await fetch('https://prms-mmu.onrender.com/api/auth/admin/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, password })
    });

    let data = await res.json();

    // If admin login failed, try renter login
    if (!res.ok) {
      res = await fetch('https://prms-mmu.onrender.com/api/auth/renter/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ renter_id: username, password })
      });
      data = await res.json();
    }

    if (!res.ok) {
      showError(data.message || 'Invalid username or password');
      return;
    }

    // Save token and role to localStorage
    localStorage.setItem('token', data.token);
    localStorage.setItem('role', data.role);
    if (data.society) localStorage.setItem('society', data.society);

    // Redirect based on role
    if (data.role === 'admin') {
      window.location.href = 'admin-dashboard.html';
    } else if (data.role === 'renter') {
      window.location.href = 'renter-dashboard.html';
    }

  } catch (err) {
    showError('Server error. Please try again.');
  }
}

// ======= REGISTER RENTER =======
async function handleRegister() {
  const full_name = document.getElementById('full_name').value.trim();
  const renter_id = document.getElementById('renter_id').value.trim();
  const password = document.getElementById('password').value.trim();

  // Validation
  if (!full_name || !renter_id || !password) {
    showError('Please fill in all fields');
    return;
  }

  // Validate renter ID format R-XXX
  const renterIdFormat = /^R-\d{4}$/;
  if (!renterIdFormat.test(renter_id)) {
    showError('Renter ID must be in format R-0001, R-0002, etc.');
    return;
  }

  try {
    const res = await fetch('https://prms-mmu.onrender.com/api/auth/renter/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ full_name, renter_id, password })
    });

    const data = await res.json();

    if (!res.ok) {
      showError(data.message || 'Registration failed');
      return;
    }

    // Show success toast and redirect
    showToast('Registration successful! Redirecting to login...', 'success');

    setTimeout(() => {
      window.location.href = 'login.html';
    }, 3000);

  } catch (err) {
    showError('Server error. Please try again.');
  }
}