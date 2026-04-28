const mongoose = require('mongoose');

const sensorDataSchema = new mongoose.Schema({
  sensorId: { type: String, required: true, unique: true },
  venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true },
  type: { type: String, enum: ['smoke', 'heat', 'gas', 'motion', 'flood', 'co2', 'seismic', 'crowd_density'], required: true },
  location: {
    floor: { type: Number },
    zone: { type: String },
    lat: { type: Number },
    lng: { type: Number },
    description: { type: String },
  },
  currentValue: { type: Number },
  unit: { type: String },
  threshold: {
    warning: { type: Number },
    critical: { type: Number },
  },
  status: { type: String, enum: ['normal', 'warning', 'critical', 'offline'], default: 'normal' },
  lastReading: { type: Date, default: Date.now },
  readings: [{
    value: Number,
    timestamp: { type: Date, default: Date.now },
    status: String,
  }],
  isActive: { type: Boolean, default: true },
  triggeredIncident: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },
}, { timestamps: true });

module.exports = mongoose.model('SensorData', sensorDataSchema);
