const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  subject: { type: String, default: '' },
  description: { type: String, default: '' },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  priority: { type: String, enum: ['low', 'medium', 'high', 'urgent'], default: 'medium' },
  type: { type: String, enum: ['study', 'exam', 'placement', 'break', 'revision', 'other'], default: 'study' },
  color: { type: String, default: '#6366f1' },
  isRecurring: { type: Boolean, default: false },
  recurringDays: [{ type: Number }], // 0=Sun, 1=Mon, etc.
  completed: { type: Boolean, default: false },
  reminder: { type: Number, default: 15 }, // minutes before
  tags: [{ type: String }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Schedule', scheduleSchema);
