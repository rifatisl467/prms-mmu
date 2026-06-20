const mongoose = require('mongoose');

const renterSchema = new mongoose.Schema({
  full_name: { type: String, required: true },
  renter_id: { type: String, required: true, unique: true },
  password: { type: String, required: true }
});

module.exports = mongoose.model('Renter', renterSchema);