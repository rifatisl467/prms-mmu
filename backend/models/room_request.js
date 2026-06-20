const mongoose = require('mongoose');

const roomRequestSchema = new mongoose.Schema({
  student_name: { type: String, required: true },
  student_id: { type: String, required: true },
  student_email: { type: String, required: true },
  student_phone: { type: String, required: true },
  preferred_date: { type: Date, required: true },
  message: { type: String },
  status: {
    type: String,
    default: 'Pending',
    enum: ['Pending', 'Approved', 'Rejected']
  },
  room_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Room', required: true },
  created_at: { type: Date, default: Date.now }
});

module.exports = mongoose.model('RoomRequest', roomRequestSchema);