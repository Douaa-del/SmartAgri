const mongoose = require('mongoose');

const sensorSchema = new mongoose.Schema({
  field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  name: { type: String, required: true },
  type: { type: String, required: true },
  value: { type: Number, default: 0 },
  history: [{
    timestamp: { type: Date, default: Date.now },
    value: Number
  }]
}, { timestamps: true });

module.exports = mongoose.model('Sensor', sensorSchema);
