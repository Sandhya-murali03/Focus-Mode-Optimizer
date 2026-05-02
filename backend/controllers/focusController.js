const FocusSession = require('../models/FocusSession');
const User = require('../models/User');

// @desc Start focus session
exports.startSession = async (req, res) => {
  try {
    const { subject, sessionType, plannedDuration } = req.body;
    // End any active sessions
    await FocusSession.updateMany(
      { user: req.user._id, status: 'active' },
      { status: 'abandoned', endTime: new Date() }
    );
    const session = await FocusSession.create({
      user: req.user._id,
      subject,
      sessionType: sessionType || 'study',
      startTime: new Date(),
      plannedDuration: plannedDuration || 60,
      status: 'active'
    });
    res.status(201).json({ success: true, message: '🎯 Focus session started!', session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc End focus session
exports.endSession = async (req, res) => {
  try {
    const { sessionId, tabSwitches, distractions, breaksTaken, notes } = req.body;
    const session = await FocusSession.findOne({
      _id: sessionId,
      user: req.user._id,
      status: 'active'
    });
    if (!session) {
      return res.status(404).json({ success: false, message: 'Active session not found' });
    }
    session.endTime = new Date();
    session.actualDuration = Math.round((session.endTime - session.startTime) / 60000);
    session.tabSwitches = tabSwitches || 0;
    session.distractions = distractions || 0;
    session.breaksTaken = breaksTaken || 0;
    session.notes = notes || '';
    session.status = 'completed';
    session.calculateFocusScore();
    await session.save();

    // Update user stats
    const user = await User.findById(req.user._id);
    user.totalStudyHours += session.actualDuration / 60;
    const sessions = await FocusSession.find({ user: req.user._id, status: 'completed' });
    if (sessions.length > 0) {
      user.focusScore = Math.round(sessions.reduce((sum, s) => sum + s.focusScore, 0) / sessions.length);
    }
    await user.save();

    res.json({ success: true, message: '✅ Session completed!', session, focusScore: session.focusScore });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Log distraction
exports.logDistraction = async (req, res) => {
  try {
    const { sessionId, type } = req.body;
    const session = await FocusSession.findOne({ _id: sessionId, user: req.user._id, status: 'active' });
    if (!session) return res.status(404).json({ success: false, message: 'Session not found' });

    session.distractionLog.push({ timestamp: new Date(), type: type || 'tab_switch' });
    if (type === 'tab_switch') session.tabSwitches += 1;
    else session.distractions += 1;
    session.calculateFocusScore();
    await session.save();
    res.json({ success: true, message: 'Distraction logged', focusScore: session.focusScore });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get focus history
exports.getHistory = async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const sessions = await FocusSession.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .limit(parseInt(limit))
      .skip((parseInt(page) - 1) * parseInt(limit));
    const total = await FocusSession.countDocuments({ user: req.user._id });
    res.json({ success: true, sessions, total, pages: Math.ceil(total / limit) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get active session
exports.getActiveSession = async (req, res) => {
  try {
    const session = await FocusSession.findOne({ user: req.user._id, status: 'active' });
    res.json({ success: true, session });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
