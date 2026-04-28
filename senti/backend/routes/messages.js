const express = require('express');
const router = express.Router();
const Message = require('../models/Message');
const { protect } = require('../middleware/auth');
const { detectKeywords } = require('../services/aiVerification');

router.get('/', protect, async (req, res) => {
  try {
    const { incidentId, venueId, channel, limit = 50 } = req.query;
    const query = {};
    if (incidentId) query.incidentId = incidentId;
    if (venueId) query.venueId = venueId;
    if (channel) query.channel = channel;
    query.isDeleted = false;
    const messages = await Message.find(query).sort({ createdAt: -1 }).limit(parseInt(limit));
    res.json({ messages: messages.reverse() });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { incidentId, venueId, content, channel, type } = req.body;
    const io = req.app.get('io');
    const keywords = detectKeywords(content);
    const isEmergency = Object.keys(keywords).length > 0;

    const message = await Message.create({
      incidentId, venueId,
      senderId: req.user._id,
      senderName: req.user.name,
      senderRole: req.user.role,
      content, channel: channel || 'command',
      type: type || 'text',
      isEmergency,
      emergencyKeywords: Object.values(keywords).flat(),
    });

    const target = incidentId ? `incident_${incidentId}` : `venue_${venueId}`;
    if (io) {
      io.to(target).emit('new_message', message);
      if (isEmergency) io.emit('emergency_message', { message, keywords });
    }

    res.status(201).json({ message, isEmergency, keywords });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
