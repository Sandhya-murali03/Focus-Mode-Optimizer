const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true, minlength: 6 },
  focusScore: { type: Number, default: 100 },
  studyStreak: { type: Number, default: 0 },
  totalStudyHours: { type: Number, default: 0 },
  lastActiveDate: { type: Date, default: Date.now },
  productivityScore: { type: Number, default: 0 },
  goals: {
    dailyStudyHours: { type: Number, default: 6 },
    targetScore: { type: Number, default: 90 }
  },
  darkMode: { type: Boolean, default: false },
  avatar: { type: String, default: '' },
  createdAt: { type: Date, default: Date.now }
});

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 12);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Update study streak
userSchema.methods.updateStreak = function () {
  const today = new Date().toDateString();
  const lastActive = new Date(this.lastActiveDate).toDateString();
  const yesterday = new Date(Date.now() - 86400000).toDateString();

  if (lastActive === today) return;
  if (lastActive === yesterday) {
    this.studyStreak += 1;
  } else {
    this.studyStreak = 1;
  }
  this.lastActiveDate = new Date();
};

module.exports = mongoose.model('User', userSchema);
