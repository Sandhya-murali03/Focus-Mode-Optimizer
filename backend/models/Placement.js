const mongoose = require('mongoose');

const placementSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  aptitudeLevel: { type: Number, min: 1, max: 10, default: 5 },
  codingLevel: { type: Number, min: 1, max: 10, default: 5 },
  interviewLevel: { type: Number, min: 1, max: 10, default: 5 },
  gdLevel: { type: Number, min: 1, max: 10, default: 5 },
  targetCompanies: [{ type: String }],
  targetRole: { type: String, default: 'Software Engineer' },
  placementDate: { type: Date },
  currentCGPA: { type: Number, min: 0, max: 10 },
  skills: [{ type: String }],
  studyPlan: [{
    week: { type: Number },
    focus: { type: String },
    topics: [{ type: String }],
    resources: [{ type: String }],
    completed: { type: Boolean, default: false }
  }],
  progress: {
    aptitude: { type: Number, default: 0 },
    coding: { type: Number, default: 0 },
    interview: { type: Number, default: 0 },
    gd: { type: Number, default: 0 }
  },
  mockTests: [{
    date: { type: Date },
    type: { type: String },
    score: { type: Number },
    totalMarks: { type: Number }
  }],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Placement', placementSchema);
