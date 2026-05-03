const mongoose = require('mongoose');

// Student Schema
const studentSchema = new mongoose.Schema({
  name: { type: String, required: true },
  socketId: String,
  status: { type: String, enum: ['Online', 'Offline', 'Testing'], default: 'Offline' },
  locked: { type: Boolean, default: false },
  joinedAt: { type: Date, default: Date.now },
  lastSeen: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Student', studentSchema);
