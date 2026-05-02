const User = require('../models/User');
const jwt = require('jsonwebtoken');

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET || 'secret', {
    expiresIn: process.env.JWT_EXPIRE || '7d'
  });
};

// @desc Register user
exports.register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide all fields' });
    }
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({ success: false, message: 'User already exists with this email' });
    }
    const user = await User.create({ name, email, password });
    const token = generateToken(user._id);
    res.status(201).json({
      success: true,
      message: 'Registration successful! Welcome to Focus Optimizer 🎯',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        focusScore: user.focusScore,
        studyStreak: user.studyStreak,
        darkMode: user.darkMode
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Login user
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide email and password' });
    }
    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }
    user.updateStreak();
    await user.save();
    const token = generateToken(user._id);
    res.json({
      success: true,
      message: `Welcome back, ${user.name}! 🚀`,
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        focusScore: user.focusScore,
        studyStreak: user.studyStreak,
        totalStudyHours: user.totalStudyHours,
        darkMode: user.darkMode
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Get profile
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// @desc Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, goals, darkMode } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { name, goals, darkMode },
      { new: true, runValidators: true }
    ).select('-password');
    res.json({ success: true, message: 'Profile updated', user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
