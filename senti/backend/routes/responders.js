const express = require('express');
const router = express.Router();
const Responder = require('../models/Responder');
const Assignment = require('../models/Assignment');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const { status, type, venueId } = req.query;
    const query = {};
    if (status) query.status = status;
    if (type) query.type = type;
    if (venueId) query.venueId = venueId;
    const responders = await Responder.find(query).populate('userId', 'name email').populate('assignedIncident', 'type status');
    res.json({ responders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const responder = await Responder.create(req.body);
    res.status(201).json({ responder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/status', protect, async (req, res) => {
  try {
    const io = req.app.get('io');
    const { status, location } = req.body;
    const update = { status };
    if (location) { update['currentLocation.lat'] = location.lat; update['currentLocation.lng'] = location.lng; update['currentLocation.updatedAt'] = new Date(); }
    const responder = await Responder.findByIdAndUpdate(req.params.id, update, { new: true });
    if (io) io.emit('responder_status_update', { responderId: req.params.id, status, location });
    res.json({ responder });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/assignments', protect, async (req, res) => {
  try {
    const { responderId } = req.query;
    const query = responderId ? { responderId } : {};
    const assignments = await Assignment.find(query).populate('incidentId').sort({ assignedAt: -1 }).limit(20);
    res.json({ assignments });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/assignments/:id/accept', protect, async (req, res) => {
  try {
    const io = req.app.get('io');
    const assignment = await Assignment.findByIdAndUpdate(req.params.id, { status: 'accepted', acknowledgedAt: new Date() }, { new: true });
    if (io) io.emit('assignment_accepted', { assignmentId: req.params.id });
    res.json({ assignment });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
