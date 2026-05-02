const FocusSession = require('../models/FocusSession');
const User = require('../models/User');
const Schedule = require('../models/Schedule');

exports.getAnalytics = async (req, res) => {
  try {
    const userId = req.user._id;
    const { period = '7' } = req.query;
    const days = parseInt(period);
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    const sessions = await FocusSession.find({
      user: userId,
      status: 'completed',
      createdAt: { $gte: startDate }
    }).sort({ createdAt: 1 });

    const user = await User.findById(userId).select('-password');

    // Daily study hours
    const dailyData = {};
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const dateStr = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      dailyData[dateStr] = { hours: 0, focusScore: 0, distractions: 0, sessions: 0 };
    }

    sessions.forEach(session => {
      const dateStr = new Date(session.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (dailyData[dateStr]) {
        dailyData[dateStr].hours += session.actualDuration / 60;
        dailyData[dateStr].focusScore += session.focusScore;
        dailyData[dateStr].distractions += session.distractions + session.tabSwitches;
        dailyData[dateStr].sessions += 1;
      }
    });

    // Average focus score per day
    Object.keys(dailyData).forEach(date => {
      if (dailyData[date].sessions > 0) {
        dailyData[date].focusScore = Math.round(dailyData[date].focusScore / dailyData[date].sessions);
        dailyData[date].hours = Math.round(dailyData[date].hours * 10) / 10;
      }
    });

    const totalSessions = await FocusSession.countDocuments({ user: userId, status: 'completed' });
    const totalStudyTime = sessions.reduce((sum, s) => sum + s.actualDuration, 0);
    const avgFocusScore = sessions.length > 0
      ? Math.round(sessions.reduce((sum, s) => sum + s.focusScore, 0) / sessions.length)
      : 0;
    const totalDistractions = sessions.reduce((sum, s) => sum + s.distractions + s.tabSwitches, 0);

    // Subject breakdown
    const subjectMap = {};
    sessions.forEach(s => {
      if (!subjectMap[s.subject]) subjectMap[s.subject] = { hours: 0, sessions: 0 };
      subjectMap[s.subject].hours += s.actualDuration / 60;
      subjectMap[s.subject].sessions += 1;
    });
    const subjectBreakdown = Object.entries(subjectMap).map(([subject, data]) => ({
      subject, hours: Math.round(data.hours * 10) / 10, sessions: data.sessions
    }));

    // Completed schedules
    const completedSchedules = await Schedule.countDocuments({ user: userId, completed: true });
    const totalSchedules = await Schedule.countDocuments({ user: userId });

    res.json({
      success: true,
      analytics: {
        overview: {
          totalSessions,
          totalStudyTime: Math.round(totalStudyTime / 60 * 10) / 10,
          avgFocusScore,
          totalDistractions,
          focusScore: user.focusScore,
          studyStreak: user.studyStreak,
          totalStudyHours: Math.round(user.totalStudyHours * 10) / 10,
          scheduleCompletion: totalSchedules > 0 ? Math.round((completedSchedules / totalSchedules) * 100) : 0
        },
        dailyData: Object.entries(dailyData).map(([date, data]) => ({ date, ...data })),
        subjectBreakdown,
        recentSessions: sessions.slice(-5).reverse()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
