const mongoose = require('mongoose');

// Exam Schema
const examSchema = new mongoose.Schema({
  title: { type: String, required: true, unique: true },
  description: String,
  questions: [{
    text: String,
    options: [String],
    correct: Number,
    points: { type: Number, default: 1 }
  }],
  totalPoints: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Exam', examSchema);
