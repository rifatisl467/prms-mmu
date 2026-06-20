const Room = require('../models/rooms');

// Renter uploads a room listing
const uploadRoom = async (req, res) => {
  try {
    // Get room details from the form
    const { room_number, room_type, floor, price_per_month, available_from, description, society } = req.body;

    // Validate society
    if (!society) {
      return res.status(400).json({ message: 'Please select a society' });
    }

    // Get uploaded photo paths
    const photos = req.file ? [req.file.path] : [];

    // Create room linked to the logged in renter
    const room = await Room.create({
      room_number,
      room_type,
      floor,
      price_per_month,
      available_from,
      description,
      photos,
      society,
      renter_id: req.user.id
    });

    res.status(201).json({ message: 'Room listing submitted for approval', room });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Renter views their own listings
const getMyListings = async (req, res) => {
  try {
    // Only return rooms uploaded by this renter
    const rooms = await Room.find({ renter_id: req.user.id });
    res.json(rooms);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { uploadRoom, getMyListings };