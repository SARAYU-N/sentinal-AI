const mongoose = require('mongoose');

const venueSchema = new mongoose.Schema({
  name: { type: String, required: true },
  type: {
    type: String,
    enum: ['hotel', 'resort', 'restaurant', 'convention_center', 'mall', 'airport', 'stadium', 'event_space'],
    required: true,
  },
  address: { type: String, required: true },
  city: { type: String, required: true },
  country: { type: String, required: true },
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
  },
  floors: { type: Number, default: 1 },
  capacity: { type: Number, default: 100 },
  currentOccupancy: { type: Number, default: 0 },
  zones: [{ name: String, floor: Number, capacity: Number, type: String }],
  emergencyContacts: [{
    name: String, role: String, phone: String, email: String,
  }],
  nearbyServices: {
    fireStation: { name: String, distance: Number, phone: String, lat: Number, lng: Number },
    policeStation: { name: String, distance: Number, phone: String, lat: Number, lng: Number },
    hospital: { name: String, distance: Number, phone: String, lat: Number, lng: Number },
  },
  evacuationRoutes: [{ name: String, description: String, floor: Number, exits: [String] }],
  sensors: [{ type: mongoose.Schema.Types.ObjectId, ref: 'SensorData' }],
  isActive: { type: Boolean, default: true },
  adminId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Venue', venueSchema);
