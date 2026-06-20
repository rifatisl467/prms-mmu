const RoomRequest = require('../models/room_request');
const Room = require('../models/rooms');

// Student submits a room request (no login needed)
const submitRequest = async (req, res) => {
  try {
    // Get student details and room from the form
    const { student_name, student_id, student_email, student_phone, preferred_date, message, room_id } = req.body;

    // Check if room exists and is not occupied
    const room = await Room.findById(room_id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    if (room.status === 'Occupied') {
      return res.status(400).json({ message: 'Room is already occupied' });
    }

    // Check if student already has a pending request for this room
    const existing = await RoomRequest.findOne({ student_id, room_id, status: 'Pending' });
    if (existing) {
      return res.status(400).json({ message: 'You already have a pending request for this room' });
    }

    // Save the request
    const request = await RoomRequest.create({
      student_name,
      student_id,
      student_email,
      student_phone,
      preferred_date,
      message,
      room_id
    });

    res.status(201).json({ message: 'Room request submitted successfully', request });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin views pending requests for their society
const getPendingRequests = async (req, res) => {
  try {
    const requests = await RoomRequest.find({ status: 'Pending' }).populate({
      path: 'room_id',
      match: { society: req.user.society }
    });

    const filtered = requests.filter(r => r.room_id !== null);
    res.json(filtered);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin approves a request
const approveRequest = async (req, res) => {
  try {
    const request = await RoomRequest.findById(req.params.id).populate('room_id');
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.room_id.society !== req.user.society) {
      return res.status(403).json({ message: 'Access denied' });
    }

    request.status = 'Approved';
    await request.save();

    await Room.findByIdAndUpdate(request.room_id._id, { status: 'Occupied' });

    res.json({ message: 'Request approved and room marked as Occupied' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Admin rejects a request
const rejectRequest = async (req, res) => {
  try {
    const request = await RoomRequest.findById(req.params.id).populate('room_id');
    if (!request) return res.status(404).json({ message: 'Request not found' });

    if (request.room_id.society !== req.user.society) {
      return res.status(403).json({ message: 'Access denied' });
    }

    request.status = 'Rejected';
    await request.save();

    res.json({ message: 'Request rejected' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { submitRequest, getPendingRequests, approveRequest, rejectRequest };