// ======= CAROUSEL =======
let current = 0;
const total = 5;

function updateCarousel() {
  document.getElementById('carousel').style.transform = `translateX(-${current * 100}%)`;
  document.querySelectorAll('.dot').forEach((dot, i) => {
    dot.style.opacity = i === current ? '1' : '0.5';
  });
}

function nextSlide() {
  current = (current + 1) % total;
  updateCarousel();
}

function prevSlide() {
  current = (current - 1 + total) % total;
  updateCarousel();
}

function goToSlide(index) {
  current = index;
  updateCarousel();
}

setInterval(nextSlide, 4000);

// ======= FETCH ROOMS =======
let allRooms = [];

async function fetchRooms() {
  try {
    const res = await fetch('https://prms-mmu.onrender.com/api/rooms');
    allRooms = await res.json();
    renderRooms(allRooms);
  } catch (err) {
    document.getElementById('roomCards').innerHTML = '<p class="text-red-500 col-span-3 text-center">Failed to load rooms.</p>';
  }
}

function getBadgeColor(status) {
  if (status === 'Available Now') return 'bg-green-100 text-green-700';
  if (status === 'Available Next Month') return 'bg-yellow-100 text-yellow-700';
  if (status === 'Available in 2 Months') return 'bg-blue-100 text-blue-700';
  return 'bg-gray-100 text-gray-500';
}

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

function renderRooms(rooms) {
  const container = document.getElementById('roomCards');
  if (rooms.length === 0) {
    container.innerHTML = '<p class="text-gray-400 col-span-3 text-center py-10">No rooms found.</p>';
    return;
  }

  container.innerHTML = rooms.map(room => {
    const photoHTML = room.photos && room.photos.length > 0
      ? `<div class="h-48 bg-gray-200 rounded-t-lg overflow-hidden">
         <img src="${room.photos[0]}" class="w-full h-full object-cover" />
        </div>`
      : `<div class="h-48 bg-gray-100 rounded-t-lg flex items-center justify-center text-gray-400">No Photo</div>`;

    return `
      <div class="bg-white rounded-lg shadow hover:shadow-lg transition">
        ${photoHTML}
        <div class="p-4">
          <div class="flex justify-between items-center mb-2">
            <span class="font-bold text-red-700">${room.society}</span>
            <span class="text-xs px-2 py-1 rounded-full font-medium ${getBadgeColor(room.availability_status)}">${room.availability_status}</span>
          </div>
          <p class="text-sm text-gray-600">Room ${room.room_number} • Floor ${room.floor}</p>
          <p class="text-sm text-gray-500">${getRoomTypeDescription(room.room_type)}</p>
          <p class="text-lg font-bold text-gray-800 mt-2">RM ${room.price_per_month}/month</p>
          <p class="text-xs text-gray-400 mt-1">Available from: ${new Date(room.available_from).toLocaleDateString()}</p>
          <p class="text-sm text-gray-500 mt-2 italic">${room.description || ''}</p>
          ${room.status === 'Occupied'
            ? `<button class="mt-3 w-full bg-gray-300 text-gray-500 py-2 rounded text-sm cursor-not-allowed" disabled>Occupied</button>`
            : `<button onclick="openRequestModal('${room._id}', 'Room ${room.room_number} - ${room.society}')" class="mt-3 w-full bg-red-700 text-white py-2 rounded hover:bg-red-800 text-sm">Request This Room</button>`
          }
        </div>
      </div>
    `;
  }).join('');
}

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

// ======= REQUEST MODAL =======
let selectedRoomId = '';

function openRequestModal(roomId, roomName) {
  selectedRoomId = roomId;
  document.getElementById('modalRoomName').textContent = roomName;
  document.getElementById('requestModal').classList.remove('hidden');
}

function closeRequestModal() {
  document.getElementById('requestModal').classList.add('hidden');
  document.getElementById('student_name').value = '';
  document.getElementById('student_id').value = '';
  document.getElementById('student_email').value = '';
  document.getElementById('student_phone').value = '';
  document.getElementById('preferred_date').value = '';
  document.getElementById('message').value = '';
}

async function submitRequest() {
  const student_name = document.getElementById('student_name').value.trim();
  const student_id = document.getElementById('student_id').value.trim();
  const student_email = document.getElementById('student_email').value.trim();
  const student_phone = document.getElementById('student_phone').value.trim();
  const preferred_date = document.getElementById('preferred_date').value;
  const message = document.getElementById('message').value.trim();

  // Validate required fields
  if (!student_name || !student_id || !student_email || !student_phone || !preferred_date) {
    showToast('Please fill in all required fields', 'error');
    return;
  }

  // Validate MMU email
  if (!student_email.endsWith('@student.mmu.edu.my')) {
    showToast('Email must be a valid MMU email (@student.mmu.edu.my)', 'error');
    return;
  }

  // Validate phone number (11 digits)
  const phoneFormat = /^\d{11}$/;
  if (!phoneFormat.test(student_phone)) {
    showToast('Phone number must be exactly 11 digits', 'error');
    return;
  }

  try {
    const res = await fetch('https://prms-mmu.onrender.com/api/requests', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ student_name, student_id, student_email, student_phone, preferred_date, message, room_id: selectedRoomId })
    });

    const data = await res.json();

    if (!res.ok) {
      showToast(data.message || 'Request failed', 'error');
      return;
    }

    showToast('Request submitted successfully!', 'success');
    setTimeout(() => closeRequestModal(), 3000);

  } catch (err) {
    showToast('Server error. Please try again.', 'error');
  }
}

// ======= FILTER =======
function applyFilter() {
  const society = document.getElementById('filterSociety').value;
  const status = document.getElementById('filterStatus').value;

  let filtered = allRooms.filter(room => {
    return (
      (society === '' || room.society === society) &&
      (status === '' || room.availability_status === status)
    );
  });
  renderRooms(filtered);
}

function resetFilter() {
  document.getElementById('filterSociety').value = '';
  document.getElementById('filterStatus').value = '';
  renderRooms(allRooms);
}

fetchRooms();