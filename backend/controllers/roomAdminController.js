const Room = require('../models/rooms');

// admin gets pending rooms for their society
const getPendingRooms = async (req, res) => {
  try {
    // only return pending rooms from admin's own society
    const rooms = await Room.find({
      listing_status: 'Pending Approval',
      society: req.user.society
    });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// admin approves a room
const approveRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    // admin can only approve rooms from their own society
    if (room.society !== req.user.society) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // set listing status to Approved
    room.listing_status = 'Approved';
    await room.save();

    res.json({ message: 'Room approved successfully' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// admin rejects a room
const rejectRoom = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });

    // Admin can only reject rooms from their own society
    if (room.society !== req.user.society) {
      return res.status(403).json({ message: 'Access denied' });
    }

    // Delete the room entirely
    await Room.findByIdAndDelete(req.params.id);

    res.json({ message: 'Room listing rejected and deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getPendingRooms, approveRoom, rejectRoom };