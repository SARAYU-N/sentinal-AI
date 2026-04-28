const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  incidentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Incident' },
  venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue' },
  senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  senderName: { type: String, required: true },
  senderRole: { type: String },
  type: { type: String, enum: ['text', 'sos', 'status_update', 'system', 'ai_analysis', 'image', 'location'], default: 'text' },
  content: { type: String, required: true },
  channel: { type: String, enum: ['command', 'responder', 'guest', 'public', 'private'], default: 'command' },
  isEmergency: { type: Boolean, default: false },
  emergencyKeywords: [String],
  readBy: [{ userId: mongoose.Schema.Types.ObjectId, readAt: Date }],
  attachment: { url: String, type: String, name: String },
  metadata: { type: mongoose.Schema.Types.Mixed },
  isDeleted: { type: Boolean, default: false },
}, { timestamps: true });

module.exports = mongoose.model('Message', messageSchema);
