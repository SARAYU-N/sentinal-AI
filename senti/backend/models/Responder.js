const mongoose = require('mongoose');

const responderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  type: { type: String, enum: ['fire_fighter', 'police', 'paramedic', 'security', 'first_aid', 'evacuation_officer'], required: true },
  unit: { type: String },
  badgeNumber: { type: String },
  phone: { type: String, required: true },
  status: { type: String, enum: ['available', 'responding', 'on_scene', 'returning', 'off_duty'], default: 'available' },
  currentLocation: {
    lat: { type: Number },
    lng: { type: Number },
    updatedAt: { type: Date, default: Date.now },
  },
  assignedIncident: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },
  venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue' },
  specializations: [String],
  responseHistory: [{ incidentId: mongoose.Schema.Types.ObjectId, respondedAt: Date, resolvedAt: Date }],
  estimatedArrival: { type: Date },
  isOnDuty: { type: Boolean, default: true },
}, { timestamps: true });

module.exports = mongoose.model('Responder', responderSchema);
