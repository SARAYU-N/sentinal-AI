const express = require('express');
const router = express.Router();
const Venue = require('../models/Venue');
const { protect } = require('../middleware/auth');

router.get('/', protect, async (req, res) => {
  try {
    const venues = await Venue.find({ isActive: true }).select('-sensors');
    res.json({ venues });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const venue = await Venue.findById(req.params.id).populate('sensors');
    if (!venue) return res.status(404).json({ message: 'Venue not found' });
    res.json({ venue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, async (req, res) => {
  try {
    const venue = await Venue.create({ ...req.body, adminId: req.user._id });
    res.status(201).json({ venue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch('/:id/occupancy', protect, async (req, res) => {
  try {
    const { currentOccupancy } = req.body;
    const venue = await Venue.findByIdAndUpdate(req.params.id, { currentOccupancy }, { new: true });
    res.json({ venue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
