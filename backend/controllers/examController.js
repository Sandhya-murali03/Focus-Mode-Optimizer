const Exam = require('../models/Exam');

const generateStudyPlan = (exam) => {
  const daysRemaining = Math.ceil((new Date(exam.examDate) - new Date()) / (1000 * 60 * 60 * 24));
  const topics = exam.syllabus.length > 0 ? exam.syllabus : ['Overview', 'Core Concepts', 'Practice', 'Revision'];
  const plan = [];
  const topicsPerDay = Math.ceil(topics.length / Math.max(daysRemaining, 1));
  let topicIndex = 0;

  for (let day = 1; day <= Math.min(daysRemaining, 30); day++) {
    const dayTopics = [];
    for (let i = 0; i < topicsPerDay && topicIndex < topics.length; i++, topicIndex++) {
      dayTopics.push(topics[topicIndex]);
    }
    if (day === daysRemaining) dayTopics.push('Full Revision');
    if (day === daysRemaining - 1) dayTopics.push('Mock Test');
    plan.push({ day, topic: dayTopics.join(', '), duration: 2, completed: false });
  }
  return plan;
};

exports.createExam = async (req, res) => {
  try {
    const { subject, examDate, examTime, venue, syllabus, importantTopics, difficulty, color } = req.body;
    const exam = await Exam.create({
      user: req.user._id, subject, examDate, examTime, venue,
      syllabus: syllabus || [], importantTopics: importantTopics || [],
      difficulty, color: color || '#6366f1'
    });
    exam.studyPlan = generateStudyPlan(exam);
    await exam.save();
    res.status(201).json({ success: true, message: '📚 Exam added!', exam });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getExams = async (req, res) => {
  try {
    const exams = await Exam.find({ user: req.user._id }).sort({ examDate: 1 });
    res.json({ success: true, exams });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateExam = async (req, res) => {
  try {
    const exam = await Exam.findOneAndUpdate(
      { _id: req.params.id, user: req.user._id },
      req.body,
      { new: true, runValidators: true }
    );
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, message: 'Exam updated', exam });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteExam = async (req, res) => {
  try {
    const exam = await Exam.findOneAndDelete({ _id: req.params.id, user: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    res.json({ success: true, message: 'Exam deleted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateStudyPlanItem = async (req, res) => {
  try {
    const { day, completed } = req.body;
    const exam = await Exam.findOne({ _id: req.params.id, user: req.user._id });
    if (!exam) return res.status(404).json({ success: false, message: 'Exam not found' });
    const item = exam.studyPlan.find(p => p.day === day);
    if (item) item.completed = completed;
    const completedCount = exam.studyPlan.filter(p => p.completed).length;
    exam.preparationStatus = Math.round((completedCount / exam.studyPlan.length) * 100);
    await exam.save();
    res.json({ success: true, exam });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
