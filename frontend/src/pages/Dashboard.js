import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { useFocus } from '../context/FocusContext';

const StatCard = ({ icon, label, value, sub, color, delay }) => (
  <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
    className="glass rounded-2xl p-6 border border-indigo-500/10 card-hover">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
      {sub && <span className="text-xs text-green-400 bg-green-400/10 px-2 py-1 rounded-full">{sub}</span>}
    </div>
    <div className="text-3xl font-black gradient-text mb-1">{value}</div>
    <div className="text-slate-400 text-sm">{label}</div>
  </motion.div>
);

export default function Dashboard() {
  const { user } = useAuth();
  const { isFocusMode, focusScore: liveFocusScore, tabSwitches, elapsed } = useFocus();
  const [analytics, setAnalytics] = useState(null);
  const [exams, setExams] = useState([]);
  const [schedules, setSchedules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [ana, ex, sch] = await Promise.all([
          axios.get('/api/analytics'),
          axios.get('/api/exam'),
          axios.get('/api/scheduler')
        ]);
        setAnalytics(ana.data.analytics);
        setExams(ex.data.exams?.slice(0, 4) || []);
        setSchedules(sch.data.schedules?.slice(0, 4) || []);
      } catch (e) {}
      finally { setLoading(false); }
    };
    fetchData();
  }, []);

  const formatTime = (s) => `${String(Math.floor(s/3600)).padStart(2,'0')}:${String(Math.floor((s%3600)/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;

  const getDaysLeft = (date) => {
    const d = Math.ceil((new Date(date) - new Date()) / 86400000);
    return d > 0 ? `${d} days` : 'Today!';
  };

  const priorityColor = { urgent: '#ef4444', high: '#f97316', medium: '#eab308', low: '#22c55e' };
  const typeEmoji = { study: '📚', exam: '📝', placement: '💼', break: '☕', revision: '🔄', other: '📌' };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-3 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const overview = analytics?.overview;

  return (
    <div className="space-y-8">
      {/* Header */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-black gradient-text">
          Good {new Date().getHours() < 12 ? 'Morning' : new Date().getHours() < 17 ? 'Afternoon' : 'Evening'}, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-slate-400 mt-1">
          {isFocusMode ? `🎯 Focus Mode Active — ${formatTime(elapsed)}` : "Ready to focus? Let's smash your goals today."}
        </p>
      </motion.div>

      {/* Focus Mode Banner */}
      {isFocusMode && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-2xl p-6 border border-indigo-500/40 bg-indigo-500/10">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 gradient-bg rounded-xl flex items-center justify-center text-2xl pulse-glow">🎯</div>
              <div>
                <p className="font-bold text-white text-lg">Focus Mode is Active</p>
                <p className="text-indigo-300 text-sm">Stay on this tab — distractions are being tracked</p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-center">
              <div><div className="text-2xl font-black text-white countdown-tick">{formatTime(elapsed)}</div><div className="text-xs text-slate-400">Elapsed</div></div>
              <div><div className="text-2xl font-black gradient-text">{liveFocusScore}</div><div className="text-xs text-slate-400">Focus Score</div></div>
              <div><div className="text-2xl font-black text-red-400">{tabSwitches}</div><div className="text-xs text-slate-400">Tab Switches</div></div>
            </div>
            <Link to="/focus">
              <button className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 rounded-xl text-white font-medium transition-colors">
                Manage Session →
              </button>
            </Link>
          </div>
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Focus Score</span><span>{liveFocusScore}%</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full">
              <div className="progress-bar h-2 transition-all duration-500" style={{ width: `${liveFocusScore}%` }}></div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon="🎯" label="Focus Score" value={overview?.focusScore || user?.focusScore || 100} sub="+5%" color="bg-indigo-500/20" delay={0} />
        <StatCard icon="🔥" label="Study Streak" value={`${user?.studyStreak || 0}d`} sub="Keep it up!" color="bg-orange-500/20" delay={0.1} />
        <StatCard icon="⏱️" label="Study Hours" value={`${overview?.totalStudyHours || 0}h`} sub="Total" color="bg-green-500/20" delay={0.2} />
        <StatCard icon="⚡" label="Sessions Done" value={overview?.totalSessions || 0} sub="This week" color="bg-purple-500/20" delay={0.3} />
      </div>

      {/* Charts + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Study Hours Chart */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="lg:col-span-2 glass rounded-2xl p-6 border border-indigo-500/10">
          <h3 className="font-bold text-white mb-4">📈 Study Hours Trend (7 days)</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={analytics?.dailyData || []}>
              <defs>
                <linearGradient id="studyGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#1e1e2e', border: '1px solid #6366f1', borderRadius: '12px', color: '#e2e8f0' }} />
              <Area type="monotone" dataKey="hours" stroke="#6366f1" strokeWidth={2} fill="url(#studyGrad)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Quick Actions */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
          className="glass rounded-2xl p-6 border border-indigo-500/10">
          <h3 className="font-bold text-white mb-4">⚡ Quick Actions</h3>
          <div className="space-y-3">
            {[
              { to: '/focus', icon: '🎯', label: 'Start Focus Session', color: 'from-indigo-500 to-purple-500' },
              { to: '/exam', icon: '📚', label: 'Manage Exams', color: 'from-blue-500 to-cyan-500' },
              { to: '/placement', icon: '💼', label: 'Placement Prep', color: 'from-purple-500 to-pink-500' },
              { to: '/scheduler', icon: '📅', label: 'Add Schedule', color: 'from-green-500 to-teal-500' },
            ].map((item, i) => (
              <Link key={i} to={item.to}>
                <motion.button whileHover={{ x: 4 }} whileTap={{ scale: 0.98 }}
                  className={`w-full flex items-center gap-3 p-3 rounded-xl bg-gradient-to-r ${item.color} bg-opacity-20 hover:opacity-90 transition-all text-left mb-2`}>
                  <span className="text-lg">{item.icon}</span>
                  <span className="text-sm font-medium text-white">{item.label}</span>
                  <span className="ml-auto text-white/60">→</span>
                </motion.button>
              </Link>
            ))}
          </div>
        </motion.div>
      </div>

      {/* Exams + Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Exams */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }}
          className="glass rounded-2xl p-6 border border-indigo-500/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white">📚 Upcoming Exams</h3>
            <Link to="/exam" className="text-indigo-400 text-sm hover:text-indigo-300">View all →</Link>
          </div>
          {exams.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-slate-400 text-sm">No exams added yet</p>
              <Link to="/exam"><button className="mt-4 px-4 py-2 gradient-bg rounded-xl text-white text-sm">+ Add Exam</button></Link>
            </div>
          ) : exams.map((exam, i) => (
            <div key={exam._id} className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg flex items-center justify-center text-sm font-bold text-white"
                  style={{ background: exam.color || '#6366f1' }}>
                  {exam.subject?.charAt(0)}
                </div>
                <div>
                  <p className="font-medium text-white text-sm">{exam.subject}</p>
                  <p className="text-xs text-slate-400">{new Date(exam.examDate).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="text-right">
                <span className={`text-xs font-bold px-3 py-1 rounded-full ${
                  getDaysLeft(exam.examDate) === 'Today!' ? 'bg-red-500/20 text-red-400' :
                  parseInt(getDaysLeft(exam.examDate)) <= 3 ? 'bg-orange-500/20 text-orange-400' : 'bg-indigo-500/20 text-indigo-300'
                }`}>{getDaysLeft(exam.examDate)}</span>
              </div>
            </div>
          ))}
        </motion.div>

        {/* Today's Schedule */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.6 }}
          className="glass rounded-2xl p-6 border border-indigo-500/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-white">📅 Today's Schedule</h3>
            <Link to="/scheduler" className="text-indigo-400 text-sm hover:text-indigo-300">View all →</Link>
          </div>
          {schedules.length === 0 ? (
            <div className="text-center py-8">
              <div className="text-4xl mb-3">📭</div>
              <p className="text-slate-400 text-sm">No schedules for today</p>
              <Link to="/scheduler"><button className="mt-4 px-4 py-2 gradient-bg rounded-xl text-white text-sm">+ Add Schedule</button></Link>
            </div>
          ) : schedules.map((sch) => (
            <div key={sch._id} className="flex items-center gap-3 py-3 border-b border-white/5 last:border-0">
              <span className="text-lg">{typeEmoji[sch.type] || '📌'}</span>
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium ${sch.completed ? 'line-through text-slate-500' : 'text-white'}`}>{sch.title}</p>
                <p className="text-xs text-slate-400">{new Date(sch.startTime).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
              </div>
              <div className="w-2 h-2 rounded-full" style={{ background: priorityColor[sch.priority] || '#6366f1' }}></div>
            </div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
