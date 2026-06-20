// Check if admin is logged in
const token = localStorage.getItem('token');
const role = localStorage.getItem('role');
const society = localStorage.getItem('society');

if (!token || role !== 'admin') {
  window.location.href = 'login.html';
}

// Show society name in navbar
document.getElementById('adminSociety').textContent = society + ' Admin';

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

// ======= TABS =======
function showTab(tab) {
  document.getElementById('listingsTab').classList.add('hidden');
  document.getElementById('requestsTab').classList.add('hidden');
  document.getElementById('tab-listings').className = 'px-6 py-2 rounded-lg bg-gray-200 text-gray-700 font-semibold text-sm';
  document.getElementById('tab-requests').className = 'px-6 py-2 rounded-lg bg-gray-200 text-gray-700 font-semibold text-sm';

  if (tab === 'listings') {
    document.getElementById('listingsTab').classList.remove('hidden');
    document.getElementById('tab-listings').className = 'px-6 py-2 rounded-lg bg-red-700 text-white font-semibold text-sm';
    fetchPendingListings();
  } else {
    document.getElementById('requestsTab').classList.remove('hidden');
    document.getElementById('tab-requests').className = 'px-6 py-2 rounded-lg bg-red-700 text-white font-semibold text-sm';
    fetchPendingRequests();
  }
}

// ======= FETCH PENDING LISTINGS =======
async function fetchPendingListings() {
  try {
    const res = await fetch('https://prms-mmu.onrender.com/api/rooms/admin/pending', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const rooms = await res.json();

    document.getElementById('listingsLoading').classList.add('hidden');

    if (rooms.length === 0) {
      document.getElementById('listingsEmpty').classList.remove('hidden');
      return;
    }

    const list = document.getElementById('listingsList');
    list.classList.remove('hidden');

    list.innerHTML = rooms.map(room => `
      <div class="bg-white rounded-lg shadow p-4 flex justify-between items-center">
        <div>
          <p class="font-bold text-gray-800">Room ${room.room_number} — ${room.society}</p>
          <p class="text-sm text-gray-600">${room.room_type} • Floor ${room.floor} • RM ${room.price_per_month}/month</p>
          <p class="text-sm text-gray-500">Available from: ${new Date(room.available_from).toLocaleDateString()}</p>
          ${room.description ? `<p class="text-sm text-gray-400 mt-1">${room.description}</p>` : ''}
          ${room.photos && room.photos.length > 0
            ? `<div class="flex gap-2 mt-2">
               ${room.photos.map(p => `<img src="${p}" class="h-16 w-16 object-cover rounded" />`).join('')}
              </div>`
            : ''}
        </div>
        <div class="flex flex-col gap-2 ml-4">
          <button onclick="approveRoom('${room._id}')"
            class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm">Approve</button>
          <button onclick="rejectRoom('${room._id}')"
            class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm">Reject</button>
        </div>
      </div>
    `).join('');

  } catch (err) {
    document.getElementById('listingsLoading').textContent = 'Failed to load listings.';
  }
}

// ======= APPROVE ROOM =======
async function approveRoom(roomId) {
  try {
    const res = await fetch(`https://prms-mmu.onrender.com/api/rooms/admin/approve/${roomId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.ok) {
      showToast('Room approved successfully!', 'success');
      fetchPendingListings();
    }
  } catch (err) {
    showToast('Failed to approve room.', 'error');
  }
}

// ======= REJECT ROOM =======
async function rejectRoom(roomId) {
  try {
    const res = await fetch(`https://prms-mmu.onrender.com/api/rooms/admin/reject/${roomId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.ok) {
      showToast('Room rejected!', 'error');
      fetchPendingListings();
    }
  } catch (err) {
    showToast('Failed to reject room.', 'error');
  }
}

// ======= FETCH PENDING REQUESTS =======
async function fetchPendingRequests() {
  try {
    const res = await fetch('https://prms-mmu.onrender.com/api/requests/admin/pending', {
      headers: { Authorization: `Bearer ${token}` }
    });
    const requests = await res.json();

    document.getElementById('requestsLoading').classList.add('hidden');

    if (requests.length === 0) {
      document.getElementById('requestsEmpty').classList.remove('hidden');
      return;
    }

    const list = document.getElementById('requestsList');
    list.classList.remove('hidden');

    list.innerHTML = requests.map(req => `
  <div class="bg-white rounded-lg shadow p-4 flex justify-between items-center">
    <div>
      <p class="font-bold text-gray-800">${req.student_name} — ${req.student_id}</p>
      <p class="text-sm text-gray-600">📧 ${req.student_email}</p>
      <p class="text-sm text-gray-600">📱 ${req.student_phone}</p>
      <p class="text-sm text-gray-600">Room: ${req.room_id?.room_number} — ${req.room_id?.society}</p>
      <p class="text-sm text-gray-500">Preferred move-in: ${new Date(req.preferred_date).toLocaleDateString()}</p>
      ${req.message ? `<p class="text-sm text-gray-400 mt-1">"${req.message}"</p>` : ''}
    </div>
    <div class="flex flex-col gap-2 ml-4">
      <button onclick="approveRequest('${req._id}')"
        class="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700 text-sm">Approve</button>
      <button onclick="rejectRequest('${req._id}')"
        class="bg-red-600 text-white px-4 py-2 rounded hover:bg-red-700 text-sm">Reject</button>
    </div>
  </div>
`).join('');

  } catch (err) {
    document.getElementById('requestsLoading').textContent = 'Failed to load requests.';
  }
}

// ======= APPROVE REQUEST =======
async function approveRequest(requestId) {
  try {
    const res = await fetch(`https://prms-mmu.onrender.com/api/requests/admin/approve/${requestId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.ok) {
      showToast('Request approved! Room marked as Occupied.', 'success');
      fetchPendingRequests();
    }
  } catch (err) {
    showToast('Failed to approve request.', 'error');
  }
}

// ======= REJECT REQUEST =======
async function rejectRequest(requestId) {
  try {
    const res = await fetch(`https://prms-mmu.onrender.com/api/requests/admin/reject/${requestId}`, {
      method: 'PUT',
      headers: { Authorization: `Bearer ${token}` }
    });

    if (res.ok) {
      showToast('Request rejected!', 'error');
      fetchPendingRequests();
    }
  } catch (err) {
    showToast('Failed to reject request.', 'error');
  }
}

// ======= LOGOUT =======
function logout() {
  localStorage.clear();
  window.location.href = 'login.html';
}

// Load listings on page load
fetchPendingListings();