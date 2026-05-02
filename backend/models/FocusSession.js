const mongoose = require('mongoose');

const focusSessionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  subject: { type: String, required: true },
  sessionType: {
    type: String,
    enum: ['study', 'exam_prep', 'placement_prep', 'revision'],
    default: 'study'
  },
  startTime: { type: Date, required: true },
  endTime: { type: Date },
  plannedDuration: { type: Number, default: 60 }, // minutes
  actualDuration: { type: Number, default: 0 }, // minutes
  focusScore: { type: Number, default: 100 },
  distractions: { type: Number, default: 0 },
  tabSwitches: { type: Number, default: 0 },
  breaksTaken: { type: Number, default: 0 },
  status: { type: String, enum: ['active', 'completed', 'abandoned'], default: 'active' },
  notes: { type: String, default: '' },
  distractionLog: [{
    timestamp: { type: Date },
    type: { type: String, enum: ['tab_switch', 'notification', 'break'] },
    duration: { type: Number, default: 0 }
  }],
  createdAt: { type: Date, default: Date.now }
});

// Calculate focus score before saving
focusSessionSchema.methods.calculateFocusScore = function () {
  const baseScore = 100;
  const tabSwitchPenalty = this.tabSwitches * 5;
  const distractionPenalty = this.distractions * 3;
  const breakBonus = Math.min(this.breaksTaken * 2, 10);
  let score = baseScore - tabSwitchPenalty - distractionPenalty + breakBonus;
  this.focusScore = Math.max(0, Math.min(100, score));
  return this.focusScore;
};

module.exports = mongoose.model('FocusSession', focusSessionSchema);
