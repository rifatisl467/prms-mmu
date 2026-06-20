const mongoose = require('mongoose');

const societySchema = new mongoose.Schema({
  society_name: {
    type: String,
    required: true,
    enum: ['Exrora', 'UGC', 'Emerald', 'Tower', 'Zelore']
  }
});

module.exports = mongoose.model('Society', societySchema);