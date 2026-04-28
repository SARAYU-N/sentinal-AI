const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  incidentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident', required: true },
  responderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Responder' },
  teamName: { type: String },
  type: { type: String, enum: ['fire_response', 'police_response', 'medical', 'evacuation', 'security', 'support'], required: true },
  status: { type: String, enum: ['pending', 'accepted', 'en_route', 'on_scene', 'completed', 'cancelled'], default: 'pending' },
  priority: { type: Number, default: 5, min: 1, max: 10 },
  assignedAt: { type: Date, default: Date.now },
  acknowledgedAt: { type: Date },
  arrivedAt: { type: Date },
  completedAt: { type: Date },
  eta: { type: Number },
  notes: { type: String },
  route: { type: mongoose.Schema.Types.Mixed },
  zone: { type: String },
  floor: { type: Number },
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);
