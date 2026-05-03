const mongoose = require('mongoose');

// Result Schema
const resultSchema = new mongoose.Schema({
  testSessionId: { type: String, required: true },
  examId: { type: mongoose.Schema.Types.ObjectId, ref: 'Exam' },
  examTitle: String,
  studentName: { type: String, required: true },
  studentSocketId: String,
  answers: {}, // question index: answer index
  score: { type: Number, default: 0 },
  totalPoints: { type: Number, default: 0 },
  percentage: { type: Number, default: 0 },
  questionsAnswered: { type: Number, default: 0 },
  totalQuestions: { type: Number, default: 0 },
  submittedAt: { type: Date, default: Date.now },
  timeSpent: { type: Number, default: 0 }, // in seconds
  details: [{
    questionIndex: Number,
    question: String,
    studentAnswer: String,
    correctAnswer: String,
    isCorrect: Boolean,
    points: Number
  }]
});

module.exports = mongoose.model('Result', resultSchema);
