const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const signToken = (id) => jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role, venueId, phone } = req.body;
    const existing = await User.findOne({ email });
    if (existing) return res.status(400).json({ message: 'Email already registered' });
    const user = await User.create({ name, email, password, role: role || 'guest', venueId, phone });
    const token = signToken(user._id);
    res.status(201).json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role, venueId: user.venueId } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email }).select('+password');
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    user.lastLogin = new Date();
    await user.save();
    const token = signToken(user._id);
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role, venueId: user.venueId } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/me', protect, async (req, res) => {
  res.json({ user: req.user });
});

router.put('/profile', protect, async (req, res) => {
  try {
    const { name, phone, preferredLanguage, location } = req.body;
    const user = await User.findByIdAndUpdate(req.user._id, { name, phone, preferredLanguage, location }, { new: true });
    res.json({ user });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// Demo login endpoint (no password required, for hackathon demo)
router.post('/demo-login', async (req, res) => {
  try {
    const { role } = req.body;
    const demoEmails = {
      admin: 'admin@crisisgrid.demo',
      staff: 'staff@crisisgrid.demo',
      guest: 'guest@crisisgrid.demo',
      responder: 'responder@crisisgrid.demo',
    };
    const email = demoEmails[role] || demoEmails.guest;
    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name: `Demo ${role}`, email, password: 'demo123456', role });
    }
    const token = signToken(user._id);
    res.json({ token, user: { _id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
