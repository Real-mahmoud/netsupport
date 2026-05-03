const mongoose = require('mongoose');

// Test Session Schema
const testSessionSchema = new mongoose.Schema({
  testId: { type: String, required: true, unique: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  examTitle: String,
  studentIds: [String],
  scheduledFor: Date,
  startTime: Date,
  endTime: Date,
  duration: { type: Number, default: 60 }, // in minutes
  status: { type: String, enum: ['Scheduled', 'Active', 'Completed', 'Cancelled'], default: 'Scheduled' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('TestSession', testSessionSchema);
