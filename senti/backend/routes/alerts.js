const express = require('express');
const router = express.Router();
const Alert = require('../models/Alert');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const { venueId, isActive, limit = 20 } = req.query;
    const query = {};
    if (venueId) query.venueId = venueId;
    if (isActive !== undefined) query.isActive = isActive === 'true';
    const alerts = await Alert.find(query).sort({ createdAt: -1 }).limit(parseInt(limit));
    res.json({ alerts });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const { incidentId, venueId, type, title, message, targetAudience, channel } = req.body;
    const io = req.app.get('io');
    const alert = await Alert.create({ incidentId, venueId, type, title, message, targetAudience, channel });
    if (io) {
      io.to(`venue_${venueId}`).emit('new_alert', alert);
      if (targetAudience === 'all' || !targetAudience) io.emit('broadcast_alert', alert);
    }
    res.status(201).json({ alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/dismiss', protect, async (req, res) => {
  try {
    const alert = await Alert.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    res.json({ alert });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
