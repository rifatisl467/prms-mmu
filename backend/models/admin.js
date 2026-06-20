const mongoose = require('mongoose');

const adminSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  society: { type: String, required: true, enum: ['Exrora', 'UGC', 'Emerald', 'Tower', 'Zelore'] }
});

module.exports = mongoose.model('Admin', adminSchema);