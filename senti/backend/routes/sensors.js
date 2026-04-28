const express = require('express');
const router = express.Router();
const SensorData = require('../models/SensorData');
const { protect } = require('../middleware/auth');
const { verifyIncident } = require('../services/aiVerification');
const Incident = require('../models/Incident');
const { v4: uuidv4 } = require('uuid');

router.get('/', protect, async (req, res) => {
  try {
    const { venueId, type, status } = req.query;
    const query = {};
    if (venueId) query.venueId = venueId;
    if (type) query.type = type;
    if (status) query.status = status;
    const sensors = await SensorData.find(query);
    res.json({ sensors });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/reading', async (req, res) => {
  try {
    const { sensorId, value, venueId } = req.body;
    const io = req.app.get('io');
    let sensor = await SensorData.findOne({ sensorId });
    if (!sensor) return res.status(404).json({ message: 'Sensor not found' });

    const status = value >= sensor.threshold.critical ? 'critical' : value >= sensor.threshold.warning ? 'warning' : 'normal';
    sensor.currentValue = value;
    sensor.status = status;
    sensor.lastReading = new Date();
    sensor.readings.push({ value, timestamp: new Date(), status });
    if (sensor.readings.length > 100) sensor.readings = sensor.readings.slice(-100);
    await sensor.save();

    if (io) io.to(`venue_${sensor.venueId}`).emit('sensor_reading', { sensorId, value, status, type: sensor.type, location: sensor.location });

    if (status === 'critical') {
      const incidentTypeMap = { smoke: 'fire', heat: 'fire', gas: 'gas_leak', flood: 'flood', seismic: 'earthquake' };
      const incidentType = incidentTypeMap[sensor.type] || 'unknown';
      const verification = await verifyIncident({
        type: incidentType,
        sources: [{ type: 'sensor', confidence: 85, data: { sensorId, value, threshold: sensor.threshold.critical } }],
        description: `${sensor.type} sensor triggered at ${JSON.stringify(sensor.location)}`,
      });
      const incident = await Incident.create({
        incidentId: `INC-${uuidv4().slice(0, 8).toUpperCase()}`,
        venueId: sensor.venueId,
        type: incidentType,
        title: `${sensor.type.toUpperCase()} sensor alert — ${sensor.location.zone || 'Unknown Zone'}`,
        description: `Sensor ${sensorId} exceeded critical threshold (${value} > ${sensor.threshold.critical})`,
        location: sensor.location,
        sources: [{ type: 'sensor', confidence: 85, data: { sensorId, value }, timestamp: new Date() }],
        severity: verification.severity,
        status: 'confirmed',
        aiVerification: { confidence: verification.confidence, reasoning: verification.reasoning, verifiedAt: new Date() },
      });
      if (io) io.emit('new_incident', { incident, verification });
      sensor.triggeredIncident = incident._id;
      await sensor.save();
    }

    res.json({ sensor, status });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const sensor = await SensorData.create(req.body);
    res.status(201).json({ sensor });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
