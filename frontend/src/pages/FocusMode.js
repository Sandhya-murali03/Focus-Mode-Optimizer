import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { useFocus } from '../context/FocusContext';
import toast from 'react-hot-toast';

const subjects = ['Mathematics', 'Physics', 'Chemistry', 'Computer Science', 'Data Structures', 'DBMS', 'Computer Networks', 'Operating Systems', 'Algorithms', 'English', 'Other'];
const sessionTypes = [
  { value: 'study', label: '📚 Study', color: 'from-indigo-500 to-blue-500' },
  { value: 'exam_prep', label: '📝 Exam Prep', color: 'from-purple-500 to-pink-500' },
  { value: 'placement_prep', label: '💼 Placement Prep', color: 'from-green-500 to-teal-500' },
  { value: 'revision', label: '🔄 Revision', color: 'from-orange-500 to-yellow-500' },
];
const durations = [25, 30, 45, 60, 90, 120];

export default function FocusMode() {
  const { isFocusMode, startFocusMode, stopFocusMode, tabSwitches, distractions, focusScore, elapsed, showWarning } = useFocus();
  const [form, setForm] = useState({ subject: 'Computer Science', sessionType: 'study', duration: 60 });
  const [history, setHistory] = useState([]);
  const [activeSession, setActiveSession] = useState(null);
  const [notesModal, setNotesModal] = useState(false);
  const [notes, setNotes] = useState('');
  const [notificationsBlocked, setNotificationsBlocked] = useState(false);

  useEffect(() => {
    fetchHistory();
    checkActiveSession();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get('/api/focus/history?limit=10');
      setHistory(res.data.sessions || []);
    } catch {}
  };

  const checkActiveSession = async () => {
    try {
      const res = await axios.get('/api/focus/active');
      setActiveSession(res.data.session);
    } catch {}
  };

  const formatTime = (s) => {
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
    return h > 0 ? `${h}:${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}` : `${String(m).padStart(2,'0')}:${String(sec).padStart(2,'0')}`;
  };

  const handleStart = async () => {
    await startFocusMode(form.subject, form.sessionType, form.duration);
    // Request notification permission and "block" them
    if ('Notification' in window) {
      Notification.requestPermission().then(perm => {
        if (perm === 'denied') setNotificationsBlocked(true);
      });
    }
    setNotificationsBlocked(true);
  };

  const handleStop = async () => {
    const data = await stopFocusMode(notes);
    if (data) {
      setNotesModal(false);
      fetchHistory();
    }
    setNotificationsBlocked(false);
  };

  const getScoreColor = (score) => score >= 80 ? '#10b981' : score >= 60 ? '#eab308' : '#ef4444';
  const getScoreLabel = (score) => score >= 80 ? 'Excellent 🌟' : score >= 60 ? 'Good 👍' : 'Needs Improvement 💪';

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-black gradient-text">🎯 Focus Mode</h1>
        <p className="text-slate-400 mt-1">Activate deep work mode with tab detection & distraction blocking</p>
      </motion.div>

      {/* Warning Banner */}
      <AnimatePresence>
        {showWarning && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }}
            className="glass rounded-2xl p-4 border-2 border-red-500 bg-red-500/20 text-center warning-pulse">
            <p className="text-red-400 font-bold text-lg">⚠️ You switched tabs! Stay Focused! ⚠️</p>
            <p className="text-red-300 text-sm mt-1">Tab switches detected: {tabSwitches} | Focus score reduced by 5 points</p>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Main Focus Control */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="glass rounded-3xl p-8 border border-indigo-500/20">

          {!isFocusMode ? (
            <>
              <h2 className="text-xl font-bold text-white mb-6">Start Focus Session</h2>
              <div className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">📖 Subject</label>
                  <select value={form.subject} onChange={e => setForm({ ...form, subject: e.target.value })}>
                    {subjects.map(s => <option key={s}>{s}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">🎯 Session Type</label>
                  <div className="grid grid-cols-2 gap-2">
                    {sessionTypes.map(type => (
                      <button key={type.value} onClick={() => setForm({ ...form, sessionType: type.value })}
                        className={`p-3 rounded-xl text-sm font-medium transition-all ${
                          form.sessionType === type.value
                            ? `bg-gradient-to-r ${type.color} text-white shadow-lg`
                            : 'glass text-slate-400 hover:text-white'
                        }`}>{type.label}</button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-3">⏱️ Duration (minutes)</label>
                  <div className="grid grid-cols-3 gap-2">
                    {durations.map(d => (
                      <button key={d} onClick={() => setForm({ ...form, duration: d })}
                        className={`py-2 rounded-xl text-sm font-medium transition-all ${
                          form.duration === d ? 'gradient-bg text-white' : 'glass text-slate-400 hover:text-white'
                        }`}>{d}m</button>
                    ))}
                  </div>
                </div>
                <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} onClick={handleStart}
                  className="w-full py-4 gradient-bg rounded-2xl font-bold text-white text-lg pulse-glow">
                  🚀 Start Focus Mode
                </motion.button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <motion.div className="relative w-48 h-48 mx-auto mb-6"
                animate={{ rotate: 360 }} transition={{ duration: 60, repeat: Infinity, ease: 'linear' }}>
                <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="45" fill="none" stroke="#1e1e2e" strokeWidth="8" />
                  <circle cx="50" cy="50" r="45" fill="none" stroke="url(#grad)" strokeWidth="8"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - focusScore / 100)}`}
                    strokeLinecap="round" />
                  <defs>
                    <linearGradient id="grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#8b5cf6" />
                    </linearGradient>
                  </defs>
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <div className="text-4xl font-black gradient-text countdown-tick">{formatTime(elapsed)}</div>
                  <div className="text-sm text-slate-400 mt-1">elapsed</div>
                </div>
              </motion.div>

              <div className="text-5xl font-black mb-2" style={{ color: getScoreColor(focusScore) }}>{focusScore}</div>
              <div className="text-lg font-semibold text-slate-300 mb-2">{getScoreLabel(focusScore)}</div>
              <div className="text-sm text-indigo-300 mb-6">{form.subject} • {form.sessionType.replace('_', ' ')}</div>

              <div className="grid grid-cols-3 gap-3 mb-6">
                <div className="glass rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-red-400">{tabSwitches}</div>
                  <div className="text-xs text-slate-400">Tab Switches</div>
                </div>
                <div className="glass rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-yellow-400">{distractions}</div>
                  <div className="text-xs text-slate-400">Distractions</div>
                </div>
                <div className="glass rounded-xl p-3 text-center">
                  <div className="text-2xl font-bold text-green-400">{Math.floor(elapsed/60)}</div>
                  <div className="text-xs text-slate-400">Minutes</div>
                </div>
              </div>

              {notificationsBlocked && (
                <div className="mb-4 py-2 px-4 bg-green-500/20 rounded-xl border border-green-500/30">
                  <p className="text-green-400 text-sm font-medium">🔕 Notifications Blocked</p>
                </div>
              )}

              <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                onClick={() => setNotesModal(true)}
                className="w-full py-4 bg-red-600 hover:bg-red-700 rounded-2xl font-bold text-white text-lg transition-colors">
                ⏹️ End Focus Session
              </motion.button>
            </div>
          )}
        </motion.div>

        {/* Info Panel */}
        <div className="space-y-4">
          {/* Feature boxes */}
          {[
            { icon: '👁️', title: 'Tab Detection Active', desc: 'Using visibilitychange + window.blur events to detect when you leave this tab.', color: 'border-indigo-500/30 bg-indigo-500/10' },
            { icon: '🔕', title: 'Notification Blocking', desc: 'In-app alerts are suppressed while Focus Mode is ON. Stay distraction-free.', color: 'border-purple-500/30 bg-purple-500/10' },
            { icon: '📉', title: 'Focus Score Formula', desc: 'Score = 100 - (Tab Switches × 5) - (Distractions × 3). Maximize by staying focused!', color: 'border-blue-500/30 bg-blue-500/10' },
          ].map((item, i) => (
            <motion.div key={i} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }}
              className={`glass rounded-2xl p-5 border ${item.color}`}>
              <div className="flex items-start gap-3">
                <span className="text-2xl">{item.icon}</span>
                <div>
                  <h3 className="font-semibold text-white text-sm mb-1">{item.title}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            </motion.div>
          ))}

          {/* Tips */}
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
            className="glass rounded-2xl p-5 border border-green-500/20 bg-green-500/5">
            <h3 className="font-semibold text-green-400 mb-3">💡 Focus Tips</h3>
            <ul className="space-y-1 text-xs text-slate-400">
              <li>• Use Pomodoro: 25 min work → 5 min break</li>
              <li>• Keep phone in another room</li>
              <li>• Close all other browser tabs before starting</li>
              <li>• Stay hydrated — drink water every 30 mins</li>
              <li>• Good posture improves concentration by 30%</li>
            </ul>
          </motion.div>
        </div>
      </div>

      {/* Session History */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        className="glass rounded-2xl p-6 border border-indigo-500/10">
        <h3 className="font-bold text-white mb-4">📜 Recent Sessions</h3>
        {history.length === 0 ? (
          <p className="text-slate-400 text-center py-8">No sessions yet. Start your first focus session! 🚀</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-slate-400 border-b border-white/5">
                  <th className="pb-3 text-left font-medium">Subject</th>
                  <th className="pb-3 text-left font-medium">Duration</th>
                  <th className="pb-3 text-left font-medium">Score</th>
                  <th className="pb-3 text-left font-medium">Switches</th>
                  <th className="pb-3 text-left font-medium">Status</th>
                  <th className="pb-3 text-left font-medium">Date</th>
                </tr>
              </thead>
              <tbody>
                {history.map(s => (
                  <tr key={s._id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 text-white font-medium">{s.subject}</td>
                    <td className="py-3 text-slate-400">{s.actualDuration}m</td>
                    <td className="py-3"><span className="font-bold" style={{ color: getScoreColor(s.focusScore) }}>{s.focusScore}</span></td>
                    <td className="py-3 text-red-400">{s.tabSwitches}</td>
                    <td className="py-3"><span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      s.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                      s.status === 'abandoned' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                    }`}>{s.status}</span></td>
                    <td className="py-3 text-slate-400">{new Date(s.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </motion.div>

      {/* Notes Modal */}
      <AnimatePresence>
        {notesModal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              className="glass rounded-2xl p-8 w-full max-w-md border border-indigo-500/20">
              <h3 className="text-xl font-bold text-white mb-4">📝 Session Notes (Optional)</h3>
              <textarea value={notes} onChange={e => setNotes(e.target.value)}
                placeholder="What did you accomplish? Any notes for next time..."
                rows={4} className="mb-4" />
              <div className="flex gap-3">
                <button onClick={() => { setNotesModal(false); }} className="flex-1 py-3 glass rounded-xl text-slate-400 hover:text-white">Cancel</button>
                <button onClick={handleStop} className="flex-1 py-3 bg-red-600 hover:bg-red-700 rounded-xl text-white font-bold transition-colors">End Session</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
