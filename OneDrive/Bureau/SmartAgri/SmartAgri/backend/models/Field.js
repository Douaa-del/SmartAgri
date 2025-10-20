const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  crop: { type: String, required: true },
  location: { type: String }
}, { timestamps: true });

module.exports = mongoose.model('Field', fieldSchema);
