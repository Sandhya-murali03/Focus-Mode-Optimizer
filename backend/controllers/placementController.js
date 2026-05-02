const Placement = require('../models/Placement');

const generatePlacementPlan = (data) => {
  const { aptitudeLevel, codingLevel, interviewLevel, gdLevel } = data;
  const plan = [];
  const weeks = 12;

  for (let week = 1; week <= weeks; week++) {
    let focus, topics, resources;

    if (week <= 3) {
      focus = 'Aptitude & Quantitative';
      topics = aptitudeLevel < 5
        ? ['Number System', 'Percentages', 'Ratios', 'Time & Work', 'Algebra']
        : ['Advanced Problems', 'Data Interpretation', 'Logical Reasoning', 'Mock Tests'];
      resources = ['IndiaBIX', 'R.S. Aggarwal', 'Previous Year Papers'];
    } else if (week <= 6) {
      focus = 'Coding & DSA';
      topics = codingLevel < 5
        ? ['Arrays', 'Strings', 'LinkedList', 'Stacks & Queues', 'Basic DP']
        : ['Advanced DP', 'Graph Algorithms', 'Trees', 'System Design Basics', 'LeetCode Medium'];
      resources = ['LeetCode', 'GeeksForGeeks', 'Striver SDE Sheet'];
    } else if (week <= 9) {
      focus = 'Interview Preparation';
      topics = interviewLevel < 5
        ? ['HR Questions', 'Technical Basics', 'OOPS Concepts', 'DBMS', 'OS Concepts']
        : ['System Design', 'Advanced DBMS', 'Distributed Systems', 'Behavioral Questions'];
      resources = ['InterviewBit', 'Glassdoor', 'CTCI Book'];
    } else {
      focus = 'Group Discussion & Mock Interviews';
      topics = gdLevel < 5
        ? ['GD Basics', 'Current Affairs', 'Communication Skills', 'Body Language']
        : ['Advanced GD', 'Case Studies', 'Mock Interviews', 'Offer Letter Prep'];
      resources = ['Unacademy', 'YouTube GD Videos', 'Mock Interview Platforms'];
    }
    plan.push({ week, focus, topics, resources, completed: false });
  }
  return plan;
};

exports.createPlacement = async (req, res) => {
  try {
    const existing = await Placement.findOne({ user: req.user._id });
    if (existing) {
      const updated = await Placement.findOneAndUpdate(
        { user: req.user._id },
        { ...req.body, updatedAt: new Date() },
        { new: true }
      );
      updated.studyPlan = generatePlacementPlan(updated);
      await updated.save();
      return res.json({ success: true, message: 'Placement plan updated 🎯', placement: updated });
    }
    const placement = await Placement.create({ user: req.user._id, ...req.body });
    placement.studyPlan = generatePlacementPlan(placement);
    await placement.save();
    res.status(201).json({ success: true, message: 'Placement plan created 🚀', placement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getPlacement = async (req, res) => {
  try {
    const placement = await Placement.findOne({ user: req.user._id });
    res.json({ success: true, placement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateProgress = async (req, res) => {
  try {
    const placement = await Placement.findOneAndUpdate(
      { user: req.user._id },
      { progress: req.body.progress, updatedAt: new Date() },
      { new: true }
    );
    res.json({ success: true, placement });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
