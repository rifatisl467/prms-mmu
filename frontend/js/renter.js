// Check if renter is logged in
const token = localStorage.getItem('token');
const role = localStorage.getItem('role');

if (!token || role !== 'renter') {
  window.location.href = 'login.html';
}

// ======= FETCH MY LISTINGS =======
async function fetchMyListings() {
  try {
    const res = await fetch('https://prms-mmu.onrender.com/api/rooms/my-listings', {
      headers: { Authorization: `Bearer ${token}` }
    });

    const rooms = await res.json();
    document.getElementById('loading').classList.add('hidden');

    if (rooms.length === 0) {
      document.getElementById('emptyMsg').classList.remove('hidden');
      return;
    }

    renderListings(rooms);

  } catch (err) {
    document.getElementById('loading').textContent = 'Failed to load listings.';
  }
}

function getStatusStyle(status) {
  if (status === 'Approved') return { color: 'bg-green-100 text-green-700 border border-green-300', icon: '✅' };
  if (status === 'Rejected') return { color: 'bg-red-100 text-red-700 border border-red-300', icon: '❌' };
  return { color: 'bg-yellow-100 text-yellow-700 border border-yellow-300', icon: '⏳' };
}

function renderListings(rooms) {
  const container = document.getElementById('listingsContainer');
  container.classList.remove('hidden');

  container.innerHTML = `
    <div class="bg-white rounded-xl shadow p-6">
      <ol class="space-y-3 list-decimal list-inside">
        ${rooms.map(room => {
          const status = getStatusStyle(room.listing_status);
          return `
            <li class="flex justify-between items-center py-2 border-b border-gray-100 last:border-0">
              <span class="text-gray-800 font-medium">Room ${room.room_number} - ${room.society}</span>
              <span class="px-3 py-1 rounded-full text-xs font-medium ${status.color}">
                ${status.icon} ${room.listing_status}
              </span>
            </li>
          `;
        }).join('')}
      </ol>
    </div>
  `;
}
//======= SHOW Room description ==========
function getRoomTypeDescription(type) {
  const types = {
    'RT-01': 'Single room, single bed, Non-AC',
    'RT-02': 'Single room, shared bedroom, Non-AC',
    'RT-03': 'Single room, single bed, private bathroom, AC',
    'RT-04': 'Single room, shared bedroom, AC',
    'RT-05': 'Single room, shared bedroom, shared bathroom, AC'
  };
  return types[type] || type;
}

// ======== SHOW TOAST ============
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

// ======= UPLOAD ROOM =======
async function uploadRoom() {
  const room_number = document.getElementById('room_number').value.trim();
  const society = document.getElementById('society').value;
  const room_type = document.getElementById('room_type').value;
  const floor = document.getElementById('floor').value;
  const price_per_month = document.getElementById('price_per_month').value;
  const available_from = document.getElementById('available_from').value;
  const description = document.getElementById('description').value.trim();
  const photo = document.getElementById('photos').files[0];

  if (!room_number || !society || !room_type || !floor || !price_per_month || !available_from) {
    showToast('Please fill in all required fields', 'error');
    return;
  }

  if (!photo) {
    showToast('Please upload a photo', 'error');
    return;
  }

  try {
    const formData = new FormData();
    formData.append('room_number', room_number);
    formData.append('society', society);
    formData.append('room_type', room_type);
    formData.append('floor', floor);
    formData.append('price_per_month', price_per_month);
    formData.append('available_from', available_from);
    formData.append('description', description);
    formData.append('photo', photo);

    const res = await fetch('https://prms-mmu.onrender.com/api/rooms/upload', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: formData
    });

    const data = await res.json();

    if (!res.ok) {
      showToast(data.message || 'Upload failed', 'error');
      return;
    }

    showToast('Room listing submitted for approval!', 'success');

    // Reset form
    document.getElementById('room_number').value = '';
    document.getElementById('society').value = '';
    document.getElementById('room_type').value = '';
    document.getElementById('floor').value = '';
    document.getElementById('price_per_month').value = '';
    document.getElementById('available_from').value = '';
    document.getElementById('description').value = '';
    document.getElementById('photos').value = '';

    setTimeout(() => {
      fetchMyListings();
    }, 3000);

  } catch (err) {
    showToast('Server error. Please try again.', 'error');
  }
}

// ======= LOGOUT =======
function logout() {
  localStorage.clear();
  window.location.href = 'login.html';
}

fetchMyListings();