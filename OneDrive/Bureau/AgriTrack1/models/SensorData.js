const mongoose = require('mongoose');

const SensorDataSchema = new mongoose.Schema({
  field: { type: mongoose.Schema.Types.ObjectId, ref: 'Field', required: true },
  sensor: { type: mongoose.Schema.Types.ObjectId, ref: 'Sensor' },
  sensorType: String,
  value: Number,
  timestamp: { type: Date, default: Date.now }
});

module.exports = mongoose.model('SensorData', SensorDataSchema);
