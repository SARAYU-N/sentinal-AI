const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true, minlength: 6 },
  role: {
    type: String,
    enum: ['admin', 'staff', 'guest', 'responder', 'security'],
    default: 'guest',
  },
  phone: { type: String },
  venueId: { type: mongoose.Schema.Types.ObjectId, ref: 'Venue' },
  avatar: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
  lastLogin: { type: Date },
  location: {
    lat: { type: Number },
    lng: { type: Number },
    floor: { type: Number },
    zone: { type: String },
  },
  deviceToken: { type: String },
  preferredLanguage: { type: String, default: 'en' },
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

userSchema.methods.matchPassword = async function (entered) {
  return bcrypt.compare(entered, this.password);
};

module.exports = mongoose.model('User', userSchema);
