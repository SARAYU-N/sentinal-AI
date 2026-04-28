const mongoose = require('mongoose');

const logSchema = new mongoose.Schema({
  type: { type: String, enum: ['incident', 'alert', 'dispatch', 'sensor', 'auth', 'system', 'ai'], required: true },
  action: { type: String, required: true },
  actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  actorName: { type: String },
  actorRole: { type: String },
  targetId: { type: mongoose.Schema.Types.ObjectId },
  targetType: { type: String },
  venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue' },
  incidentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },
  data: { type: mongoose.Schema.Types.Mixed },
  severity: { type: String, enum: ['critical', 'high', 'medium', 'low', 'info'], default: 'info' },
  ip: { type: String },
  userAgent: { type: String },
}, { timestamps: true });

module.exports = mongoose.model('Log', logSchema);
