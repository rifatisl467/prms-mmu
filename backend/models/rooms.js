const mongoose = require('mongoose');

const roomSchema = new mongoose.Schema({
  room_number: { type: String, required: true },
  room_type: { 
    type: String, 
    required: true, 
    enum: ['RT-01', 'RT-02', 'RT-03', 'RT-04', 'RT-05'] 
  },
  floor: { type: Number, required: true },
  price_per_month: { type: Number, required: true },
  available_from: { type: Date, required: true },
  status: { 
    type: String, 
    default: 'Available', 
    enum: ['Available', 'Occupied'] 
  },
  listing_status: { 
    type: String, 
    default: 'Pending Approval', 
    enum: ['Pending Approval', 'Approved', 'Rejected'] 
  },
  description: { type: String },
  photos: [{ type: String }],
  society: { 
    type: String, 
    required: true, 
    enum: ['Exrora', 'UGC', 'Emerald', 'Tower', 'Zelore'] 
  },
  renter_id: { type: mongoose.Schema.Types.ObjectId, ref: 'Renter', required: true }
});

module.exports = mongoose.model('Room', roomSchema);