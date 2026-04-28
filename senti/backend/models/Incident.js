const mongoose = require('mongoose');

const incidentSchema = new mongoose.Schema({
  incidentId: { type: String, unique: true, required: true },
  venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue', required: true },
  type: {
    type: String,
    enum: ['fire', 'gas_leak', 'flood', 'violence', 'medical', 'structural', 'stampede', 'earthquake', 'security_threat', 'unknown'],
    required: true,
  },
  severity: { type: String, enum: ['critical', 'high', 'medium', 'low'], default: 'medium' },
  status: {
    type: String,
    enum: ['detected', 'verifying', 'confirmed', 'dispatched', 'responding', 'contained', 'resolved', 'false_alarm'],
    default: 'detected',
  },
  title: { type: String, required: true },
  description: { type: String },
  location: {
    lat: { type: Number },
    lng: { type: Number },
    floor: { type: Number },
    zone: { type: String },
    roomNumber: { type: String },
  },
  sources: [{
    type: { type: String, enum: ['panic_button', 'staff_trigger', 'sms', 'cctv', 'sensor', 'satellite', 'manual', 'ai_detection'] },
    confidence: { type: Number, min: 0, max: 100 },
    data: { type: mongoose.Schema.Types.Mixed },
    timestamp: { type: Date, default: Date.now },
  }],
  aiVerification: {
    confidence: { type: Number, default: 0 },
    reasoning: { type: String },
    verifiedAt: { type: Date },
    sources: [String],
  },
  affectedPeople: { type: Number, default: 0 },
  reportedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  assignedTeams: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Assignment' }],
  responders: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Responder' }],
  timeline: [{
    event: String,
    timestamp: { type: Date, default: Date.now },
    actor: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    actorName: String,
  }],
  resolvedAt: { type: Date },
  resolutionNotes: { type: String },
  casualties: { type: Number, default: 0 },
  evacuated: { type: Number, default: 0 },
}, { timestamps: true });

module.exports = mongoose.model('Incident', incidentSchema);
