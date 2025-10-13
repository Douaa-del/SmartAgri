const mongoose = require('mongoose');

const SensorSchema = new mongoose.Schema({
  field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', required: true },
  type: String, // e.g. temperature, humidity
  serialNumber: String,
  threshold: Number
});

module.exports = mongoose.model('Sensor', SensorSchema);
