const Schedule = require('../models/Schedule');

exports.createSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.create({ user: req.user._id, ...req.body });
    res.status(201).json({ success: true, message: 'Schedule created ✅', schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getSchedules = async (req, res) => {
  try {
    const { start, end, type } = req.query;
    const query = { user: req.user._id };
    if (start && end) {
      query.startTime = { $gte: new Date(start), $lte: new Date(end) };
    }
    if (type) query.type = type;
    const schedules = await Schedule.find(query).sort({ startTime: 1 });
    res.json({ success: true, schedules });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, message: 'Schedule updated', schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteSchedule = async (req, res) => {
  try {
    const schedule = await Schedule.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!schedule) return res.status(404).json({ success: false, message: 'Schedule not found' });
    res.json({ success: true, message: 'Schedule deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.toggleComplete = async (req, res) => {
  try {
    const schedule = await Schedule.findOne({ _id: req.params.id, user: req.user._id });
    if (!schedule) return res.status(404).json({ success: false, message: 'Not found' });
    schedule.completed = !schedule.completed;
    await schedule.save();
    res.json({ success: true, schedule });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
