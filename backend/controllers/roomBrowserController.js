const Room = require('../models/rooms');

// browse approved rooms
const getApprovedRooms = async (req, res) => {
  try {
    // get today's date
    const today = new Date();

    // calculate 60 days from today
    const sixtyDaysLater = new Date();
    sixtyDaysLater.setDate(today.getDate() + 60);

    // get all approved rooms within 60 days
    const rooms = await Room.find({
      listing_status: 'Approved',
      available_from: { $lte: sixtyDaysLater }
    });

    // calculate availability status for each room
    const roomsWithStatus = rooms.map(room => {
      const availableFrom = new Date(room.available_from);
      const diffDays = Math.ceil((availableFrom - today) / (1000 * 60 * 60 * 24));

      let availability_status;
      if (room.status === 'Occupied') {
        availability_status = 'Occupied';
      } else if (diffDays <= 0) {
        availability_status = 'Available Now';
      } else if (diffDays <= 30) {
        availability_status = 'Available Next Month';
      } else {
        availability_status = 'Available in 2 Months';
      }

      return { ...room._doc, availability_status };
    });

    res.json(roomsWithStatus);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};


const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return res.status(404).json({ message: 'Room not found' });
    res.json(room);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { getApprovedRooms, getRoomById };