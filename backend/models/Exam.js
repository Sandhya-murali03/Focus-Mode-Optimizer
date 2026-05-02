const mongoose = require('mongoose');

const examSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  examDate: { type: Date, required: true },
  examTime: { type: String, default: '09:00' },
  venue: { type: String, default: '' },
  syllabus: [{ type: String }],
  importantTopics: [{ type: String }],
  difficulty: { type: String, enum: ['easy', 'medium', 'hard'], default: 'medium' },
  preparationStatus: { type: Number, default: 0, min: 0, max: 100 },
  studyPlan: [{
    day: { type: Number },
    topic: { type: String },
    duration: { type: Number },
    completed: { type: Boolean, default: false }
  }],
  notes: { type: String, default: '' },
  color: { type: String, default: '#6366f1' },
  createdAt: { type: Date, default: Date.now }
});

// Virtual for days remaining
examSchema.virtual('daysRemaining').get(function () {
  const now = new Date();
  const examDate = new Date(this.examDate);
  const diff = examDate - now;
  return Math.ceil(diff / (1000 * 60 * 60 * 24));
});

examSchema.set('toJSON', { virtuals: true });

module.exports = mongoose.model('Exam', examSchema);
