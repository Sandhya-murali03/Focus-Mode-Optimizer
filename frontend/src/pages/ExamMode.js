import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const colors = ['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f97316', '#ef4444', '#ec4899'];

export default function ExamMode() {
  const [exams, setExams] = useState([]);
  const [modal, setModal] = useState(false);
  const [selectedExam, setSelectedExam] = useState(null);
  const [form, setForm] = useState({ subject: '', examDate: '', examTime: '09:00', venue: '', difficulty: 'medium', syllabus: '', importantTopics: '', color: '#6366f1' });
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchExams(); }, []);

  const fetchExams = async () => {
    try {
      const res = await axios.get('/api/exam');
      setExams(res.data.exams || []);
    } catch {} finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...form,
        syllabus: form.syllabus.split(',').map(s => s.trim()).filter(Boolean),
        importantTopics: form.importantTopics.split(',').map(s => s.trim()).filter(Boolean)
      };
      await axios.post('/api/exam', payload);
      toast.success('📚 Exam added with smart study plan!');
      setModal(false);
      setForm({ subject: '', examDate: '', examTime: '09:00', venue: '', difficulty: 'medium', syllabus: '', importantTopics: '', color: '#6366f1' });
      fetchExams();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to add exam'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this exam?')) return;
    try {
      await axios.delete(`/api/exam/${id}`);
      toast.success('Exam deleted');
      fetchExams();
    } catch { toast.error('Failed to delete'); }
  };

  const togglePlanItem = async (examId, day, completed) => {
    try {
      await axios.patch(`/api/exam/${examId}/plan`, { day, completed });
      fetchExams();
    } catch {}
  };

  const getDaysLeft = (date) => {
    const d = Math.ceil((new Date(date) - new Date()) / 86400000);
    if (d < 0) return { label: 'Passed', color: 'text-slate-500' };
    if (d === 0) return { label: 'TODAY!', color: 'text-red-400' };
    if (d <= 3) return { label: `${d} day${d>1?'s':''} left`, color: 'text-red-400' };
    if (d <= 7) return { label: `${d} days left`, color: 'text-orange-400' };
    return { label: `${d} days left`, color: 'text-green-400' };
  };

  const difficultyColor = { easy: 'text-green-400 bg-green-400/20', medium: 'text-yellow-400 bg-yellow-400/20', hard: 'text-red-400 bg-red-400/20' };

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-black gradient-text">📚 Exam Mode</h1>
          <p className="text-slate-400 mt-1">Track exams, get smart study plans with countdown timers</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => setModal(true)}
          className="px-6 py-3 gradient-bg rounded-xl text-white font-bold pulse-glow">
          + Add Exam
        </motion.button>
      </div>

      {/* Exam Cards */}
      {loading ? (
        <div className="text-center py-12"><div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      ) : exams.length === 0 ? (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}
          className="glass rounded-2xl p-16 text-center border border-indigo-500/10">
          <div className="text-6xl mb-4">📭</div>
          <h3 className="text-xl font-bold text-white mb-2">No Exams Added</h3>
          <p className="text-slate-400 mb-6">Add your upcoming exams to get smart study plans & countdowns</p>
          <button onClick={() => setModal(true)} className="px-8 py-3 gradient-bg rounded-xl text-white font-bold">+ Add First Exam</button>
        </motion.div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {exams.map((exam, i) => {
            const dl = getDaysLeft(exam.examDate);
            return (
              <motion.div key={exam._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                className="glass rounded-2xl p-6 border border-indigo-500/10 card-hover">
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl font-black text-white"
                      style={{ background: exam.color || '#6366f1' }}>
                      {exam.subject.charAt(0)}
                    </div>
                    <div>
                      <h3 className="font-bold text-white text-lg">{exam.subject}</h3>
                      <p className="text-xs text-slate-400">{new Date(exam.examDate).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })} at {exam.examTime}</p>
                    </div>
                  </div>
                  <button onClick={() => handleDelete(exam._id)} className="text-slate-500 hover:text-red-400 transition-colors text-lg">🗑️</button>
                </div>

                {/* Countdown */}
                <div className={`text-center py-4 rounded-xl glass mb-4`}>
                  <div className={`text-3xl font-black countdown-tick ${dl.color}`}>{dl.label}</div>
                  <div className="text-xs text-slate-400 mt-1">{new Date(exam.examDate).toLocaleDateString()}</div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-2 mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${difficultyColor[exam.difficulty]}`}>
                    {exam.difficulty?.toUpperCase()}
                  </span>
                  {exam.venue && <span className="px-3 py-1 bg-slate-500/20 text-slate-400 rounded-full text-xs">📍 {exam.venue}</span>}
                </div>

                {/* Preparation Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-400">Preparation</span>
                    <span className="text-indigo-300">{exam.preparationStatus || 0}%</span>
                  </div>
                  <div className="h-2 bg-slate-700 rounded-full">
                    <div className="progress-bar h-2" style={{ width: `${exam.preparationStatus || 0}%` }}></div>
                  </div>
                </div>

                {/* Study Plan */}
                {exam.studyPlan && exam.studyPlan.length > 0 && (
                  <div>
                    <button onClick={() => setSelectedExam(selectedExam?._id === exam._id ? null : exam)}
                      className="text-sm text-indigo-400 hover:text-indigo-300 font-medium">
                      {selectedExam?._id === exam._id ? '▲ Hide Plan' : '▼ Show Study Plan'}
                    </button>
                    <AnimatePresence>
                      {selectedExam?._id === exam._id && (
                        <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
                          className="mt-3 max-h-48 overflow-y-auto space-y-1">
                          {exam.studyPlan.slice(0, 10).map((plan) => (
                            <div key={plan.day} className="flex items-center gap-2 py-1.5 px-3 glass rounded-lg">
                              <input type="checkbox" checked={plan.completed} onChange={() => togglePlanItem(exam._id, plan.day, !plan.completed)}
                                className="w-4 h-4 accent-indigo-500 cursor-pointer" />
                              <span className="text-xs text-slate-400">Day {plan.day}:</span>
                              <span className={`text-xs flex-1 ${plan.completed ? 'line-through text-slate-600' : 'text-white'}`}>{plan.topic}</span>
                              <span className="text-xs text-slate-500">{plan.duration}h</span>
                            </div>
                          ))}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Syllabus */}
                {exam.syllabus?.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1">
                    {exam.syllabus.slice(0, 4).map((t, i) => (
                      <span key={i} className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-xs">{t}</span>
                    ))}
                    {exam.syllabus.length > 4 && <span className="text-xs text-slate-400">+{exam.syllabus.length - 4} more</span>}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Add Exam Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
              className="glass rounded-3xl p-8 w-full max-w-lg border border-indigo-500/20 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black gradient-text">📚 Add New Exam</h2>
                <button onClick={() => setModal(false)} className="text-slate-400 hover:text-white text-2xl">✕</button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><label className="block text-sm text-slate-300 mb-1">Subject *</label>
                  <input type="text" value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} placeholder="e.g. Database Management Systems" required /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-sm text-slate-300 mb-1">Exam Date *</label>
                    <input type="date" value={form.examDate} onChange={e => setForm({...form, examDate: e.target.value})} required /></div>
                  <div><label className="block text-sm text-slate-300 mb-1">Exam Time</label>
                    <input type="time" value={form.examTime} onChange={e => setForm({...form, examTime: e.target.value})} /></div>
                </div>
                <div><label className="block text-sm text-slate-300 mb-1">Venue</label>
                  <input type="text" value={form.venue} onChange={e => setForm({...form, venue: e.target.value})} placeholder="Hall A, Block 2..." /></div>
                <div><label className="block text-sm text-slate-300 mb-1">Difficulty</label>
                  <select value={form.difficulty} onChange={e => setForm({...form, difficulty: e.target.value})}>
                    <option value="easy">Easy</option><option value="medium">Medium</option><option value="hard">Hard</option>
                  </select></div>
                <div><label className="block text-sm text-slate-300 mb-1">Syllabus (comma-separated)</label>
                  <input type="text" value={form.syllabus} onChange={e => setForm({...form, syllabus: e.target.value})} placeholder="SQL, Normalization, Transactions, Indexing" /></div>
                <div><label className="block text-sm text-slate-300 mb-1">Important Topics (comma-separated)</label>
                  <input type="text" value={form.importantTopics} onChange={e => setForm({...form, importantTopics: e.target.value})} placeholder="ER Diagrams, ACID Properties" /></div>
                <div>
                  <label className="block text-sm text-slate-300 mb-2">Color</label>
                  <div className="flex gap-2">
                    {colors.map(c => (
                      <button key={c} type="button" onClick={() => setForm({...form, color: c})}
                        className={`w-8 h-8 rounded-full border-2 transition-all ${form.color === c ? 'border-white scale-110' : 'border-transparent'}`}
                        style={{ background: c }}></button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button type="button" onClick={() => setModal(false)} className="flex-1 py-3 glass rounded-xl text-slate-400">Cancel</button>
                  <button type="submit" className="flex-1 py-3 gradient-bg rounded-xl text-white font-bold">Add Exam 🚀</button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
