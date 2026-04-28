const mongoose = require('mongoose');

const alertSchema = new mongoose.Schema({
  incidentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },
  venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue' },
  type: { type: String, enum: ['emergency', 'warning', 'info', 'all_clear'], default: 'warning' },
  channel: { type: String, enum: ['sms', 'push', 'in_app', 'broadcast', 'pa_system', 'all'], default: 'all' },
  title: { type: String, required: true },
  message: { type: String, required: true },
  targetAudience: { type: String, enum: ['all', 'guests', 'staff', 'responders', 'specific'], default: 'all' },
  targetUsers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
  sentAt: { type: Date, default: Date.now },
  deliveredCount: { type: Number, default: 0 },
  readCount: { type: Number, default: 0 },
  isActive: { type: Boolean, default: true },
  expiresAt: { type: Date },
  language: { type: String, default: 'en' },
  translations: { type: mongoose.Schema.Types.Mixed },
  priority: { type: Number, default: 5, min: 1, max: 10 },
}, { timestamps: true });

module.exports = mongoose.model('Alert', alertSchema);
