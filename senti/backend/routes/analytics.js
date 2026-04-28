const express = require('express');
const router = express.Router();
const Incident = require('../models/Incident');
const Alert = require('../models/Alert');
const Responder = require('../models/Responder');
const Log = require('../models/Log');
const { protect } = require('../middleware/auth');

router.get('/summary', protect, async (req, res) => {
  try {
    const { venueId, days = 30 } = req.query;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const query = venueId ? { venueId, createdAt: { $gte: since } } : { createdAt: { $gte: since } };

    const [total, active, resolved, bySeverity, byType, avgResolution] = await Promise.all([
      Incident.countDocuments(query),
      Incident.countDocuments({ ...query, status: { $in: ['confirmed', 'dispatched', 'responding'] } }),
      Incident.countDocuments({ ...query, status: 'resolved' }),
      Incident.aggregate([{ $match: query }, { $group: { _id: '$severity', count: { $sum: 1 } } }]),
      Incident.aggregate([{ $match: query }, { $group: { _id: '$type', count: { $sum: 1 } } }]),
      Incident.aggregate([
        { $match: { ...query, resolvedAt: { $exists: true } } },
        { $project: { responseTime: { $subtract: ['$resolvedAt', '$createdAt'] } } },
        { $group: { _id: null, avg: { $avg: '$responseTime' } } },
      ]),
    ]);

    res.json({
      summary: { total, active, resolved, falseAlarms: total - resolved - active },
      bySeverity: bySeverity.reduce((acc, s) => ({ ...acc, [s._id]: s.count }), {}),
      byType: byType.reduce((acc, t) => ({ ...acc, [t._id]: t.count }), {}),
      avgResolutionMinutes: avgResolution[0] ? Math.round(avgResolution[0].avg / 60000) : 0,
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/trends', protect, async (req, res) => {
  try {
    const { days = 7 } = req.query;
    const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
    const trends = await Incident.aggregate([
      { $match: { createdAt: { $gte: since } } },
      { $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
        count: { $sum: 1 },
        critical: { $sum: { $cond: [{ $eq: ['$severity', 'critical'] }, 1, 0] } },
      }},
      { $sort: { _id: 1 } },
    ]);
    res.json({ trends });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/responder-stats', protect, async (req, res) => {
  try {
    const responders = await Responder.find().select('name type status responseHistory');
    const stats = responders.map(r => ({
      id: r._id,
      name: r.name,
      type: r.type,
      status: r.status,
      totalResponses: r.responseHistory?.length || 0,
    }));
    res.json({ responders: stats });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/heatmap', protect, async (req, res) => {
  try {
    const incidents = await Incident.find({ 'location.lat': { $exists: true } })
      .select('location type severity createdAt');
    const heatmap = incidents.map(i => ({
      lat: i.location.lat,
      lng: i.location.lng,
      weight: i.severity === 'critical' ? 1 : i.severity === 'high' ? 0.7 : i.severity === 'medium' ? 0.4 : 0.2,
      type: i.type,
    }));
    res.json({ heatmap });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
