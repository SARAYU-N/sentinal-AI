const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const Incident = require('../models/Incident');
const { protect } = require('../middleware/auth');
const { verifyIncident } = require('../services/aiVerification');
const { dispatch } = require('../services/dispatchEngine');
const { createIncidentAlert } = require('../services/notificationService');
const Venue = require('../models/Venue');
const Log = require('../models/Log');

// Get all incidents (with filters)
router.get('/', protect, async (req, res) => {
  try {
    const { venueId, status, severity, type, limit = 50, page = 1 } = req.query;
    const query = {};
    if (venueId) query.venueId = venueId;
    if (status) query.status = status;
    if (severity) query.severity = severity;
    if (type) query.type = type;

    const incidents = await Incident.find(query)
      .populate('venueId', 'name address location')
      .populate('reportedBy', 'name role')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));

    const total = await Incident.countDocuments(query);
    res.json({ incidents, total, page: parseInt(page), pages: Math.ceil(total / limit) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Get single incident
router.get('/:id', protect, async (req, res) => {
  try {
    const incident = await Incident.findById(req.params.id)
      .populate('venueId')
      .populate('reportedBy', 'name role email')
      .populate({ path: 'assignedTeams', populate: { path: 'responderId' } });
    if (!incident) return res.status(404).json({ message: 'Incident not found' });
    res.json({ incident });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Create new incident
router.post('/', protect, async (req, res) => {
  try {
    const { venueId, type, title, description, location, sources, affectedPeople } = req.body;
    const io = req.app.get('io');

    // AI Verification
    const verification = await verifyIncident({ type, sources: sources || [], description, location });

    const incident = await Incident.create({
      incidentId: `INC-${uuidv4().slice(0, 8).toUpperCase()}`,
      venueId,
      type,
      title,
      description,
      location,
      sources: sources || [],
      severity: verification.severity,
      status: verification.confidence >= 60 ? 'confirmed' : 'verifying',
      affectedPeople: affectedPeople || 0,
      reportedBy: req.user._id,
      aiVerification: {
        confidence: verification.confidence,
        reasoning: verification.reasoning,
        verifiedAt: verification.verifiedAt,
        sources: verification.corroborations?.map(c => c.reason) || [],
      },
      timeline: [{
        event: `Incident detected via ${(sources || []).map(s => s.type).join(', ') || 'manual report'}`,
        timestamp: new Date(),
        actorName: req.user.name,
      }],
    });

    // Emit real-time alert
    if (io) {
      io.to(`venue_${venueId}`).emit('new_incident', { incident, verification });
      io.emit('incident_created', { incident, verification });
    }

    // Auto-dispatch if confirmed
    let dispatchPayload = null;
    if (verification.confidence >= 60) {
      try {
        dispatchPayload = await dispatch(incident, io);
        await Incident.findByIdAndUpdate(incident._id, {
          status: 'dispatched',
          $push: { timeline: { event: 'Emergency services dispatched', actorName: 'CrisisGrid AI', timestamp: new Date() } },
        });
      } catch (dispatchErr) {
        console.error('Auto-dispatch failed:', dispatchErr.message);
      }
    }

    // Create alert
    const venue = await Venue.findById(venueId);
    if (venue) {
      const alert = await createIncidentAlert(incident, venue);
      if (io) io.to(`venue_${venueId}`).emit('new_alert', alert);
    }

    await Log.create({
      type: 'incident', action: 'INCIDENT_CREATED', actorId: req.user._id,
      actorName: req.user.name, actorRole: req.user.role,
      targetId: incident._id, targetType: 'Incident', venueId,
      data: { type, severity: verification.severity }, severity: verification.severity,
    });

    res.status(201).json({ incident, verification, dispatch: dispatchPayload });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Update incident status
router.patch('/:id/status', protect, async (req, res) => {
  try {
    const { status, notes } = req.body;
    const io = req.app.get('io');
    const update = {
      status,
      $push: {
        timeline: {
          event: `Status updated to ${status}${notes ? ': ' + notes : ''}`,
          actorName: req.user.name,
          timestamp: new Date(),
        },
      },
    };
    if (status === 'resolved') {
      update.resolvedAt = new Date();
      update.resolutionNotes = notes;
    }
    const incident = await Incident.findByIdAndUpdate(req.params.id, update, { new: true });
    if (io) io.emit('incident_updated', { incidentId: req.params.id, status, updatedBy: req.user.name });
    res.json({ incident });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Manual trigger (panic button / staff trigger)
router.post('/trigger', protect, async (req, res) => {
  try {
    const { venueId, type, location, message, sourceType } = req.body;
    const io = req.app.get('io');

    const source = { type: sourceType || 'panic_button', confidence: 70, data: { message }, timestamp: new Date() };
    const verification = await verifyIncident({ type: type || 'unknown', sources: [source], description: message || '' });

    const incident = await Incident.create({
      incidentId: `INC-${uuidv4().slice(0, 8).toUpperCase()}`,
      venueId,
      type: type || 'unknown',
      title: `Emergency triggered by ${req.user.name}`,
      description: message || 'Emergency triggered via panic button',
      location,
      sources: [source],
      severity: verification.severity,
      status: 'confirmed',
      reportedBy: req.user._id,
      aiVerification: { confidence: verification.confidence, reasoning: verification.reasoning, verifiedAt: new Date() },
      timeline: [{ event: `Panic button activated by ${req.user.name}`, actorName: req.user.name, timestamp: new Date() }],
    });

    if (io) {
      io.emit('panic_alert', { incident, user: { name: req.user.name, role: req.user.role }, location });
    }

    res.status(201).json({ incident, verification });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
