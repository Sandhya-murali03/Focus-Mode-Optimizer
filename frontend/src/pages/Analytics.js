import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
  XAxis, YAxis, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#6366f1', '#8b5cf6', '#3b82f6', '#10b981', '#f97316', '#ef4444', '#ec4899'];

const MetricCard = ({ icon, title, value, sub, trend, color }) => (
  <motion.div whileHover={{ y: -4 }} className="glass rounded-2xl p-6 border border-indigo-500/10 card-hover">
    <div className="flex items-start justify-between mb-4">
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-2xl ${color}`}>{icon}</div>
      {trend && <span className={`text-xs px-2 py-1 rounded-full font-medium ${trend > 0 ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
        {trend > 0 ? '▲' : '▼'} {Math.abs(trend)}%
      </span>}
    </div>
    <div className="text-3xl font-black gradient-text mb-1">{value}</div>
    <div className="text-slate-400 text-sm font-medium">{title}</div>
    {sub && <div className="text-xs text-slate-500 mt-1">{sub}</div>}
  </motion.div>
);

export default function Analytics() {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [period, setPeriod] = useState('7');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchAnalytics(); }, [period]);

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`/api/analytics?period=${period}`);
      setAnalytics(res.data.analytics);
    } catch {} finally { setLoading(false); }
  };

  const tooltipStyle = { background: '#1e1e2e', border: '1px solid #6366f1', borderRadius: '12px', color: '#e2e8f0' };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  const ov = analytics?.overview;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black gradient-text">📊 Analytics Dashboard</h1>
          <p className="text-slate-400 mt-1">Track your productivity, focus trends and study patterns</p>
        </div>
        <div className="flex gap-2">
          {['7', '14', '30'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${period === p ? 'gradient-bg text-white' : 'glass text-slate-400 hover:text-white'}`}>
              {p}d
            </button>
          ))}
        </div>
      </div>

      {/* Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard icon="🎯" title="Avg Focus Score" value={ov?.avgFocusScore || 0} sub="Higher is better" color="bg-indigo-500/20" trend={5} />
        <MetricCard icon="⏱️" title="Study Hours" value={`${ov?.totalStudyHours || 0}h`} sub={`${period} days`} color="bg-blue-500/20" trend={12} />
        <MetricCard icon="⚡" title="Sessions Done" value={ov?.totalSessions || 0} sub="Completed sessions" color="bg-purple-500/20" trend={8} />
        <MetricCard icon="⚠️" title="Distractions" value={ov?.totalDistractions || 0} sub="Tab switches + others" color="bg-red-500/20" trend={-15} />
      </div>

      {/* Streak & Score row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass rounded-2xl p-6 border border-orange-500/20 text-center">
          <div className="text-5xl mb-2">🔥</div>
          <div className="text-4xl font-black text-orange-400">{user?.studyStreak || 0}</div>
          <div className="text-slate-400 text-sm mt-1">Day Study Streak</div>
          <div className="mt-3 text-xs text-slate-500">Keep it going! Don't break the chain.</div>
        </div>
        <div className="glass rounded-2xl p-6 border border-indigo-500/20 text-center">
          <div className="text-5xl mb-2">🏆</div>
          <div className="text-4xl font-black gradient-text">{ov?.focusScore || 100}</div>
          <div className="text-slate-400 text-sm mt-1">Overall Focus Score</div>
          <div className="mt-3 h-2 bg-slate-700 rounded-full">
            <div className="progress-bar h-2" style={{ width: `${ov?.focusScore || 0}%` }}></div>
          </div>
        </div>
        <div className="glass rounded-2xl p-6 border border-green-500/20 text-center">
          <div className="text-5xl mb-2">✅</div>
          <div className="text-4xl font-black text-green-400">{ov?.scheduleCompletion || 0}%</div>
          <div className="text-slate-400 text-sm mt-1">Schedule Completion</div>
          <div className="mt-3 h-2 bg-slate-700 rounded-full">
            <div className="h-2 rounded-full bg-green-500 transition-all" style={{ width: `${ov?.scheduleCompletion || 0}%` }}></div>
          </div>
        </div>
      </div>

      {/* Charts row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Study Hours Area Chart */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass rounded-2xl p-6 border border-indigo-500/10">
          <h3 className="font-bold text-white mb-4">📈 Daily Study Hours</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={analytics?.dailyData || []}>
              <defs>
                <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Area type="monotone" dataKey="hours" name="Hours" stroke="#6366f1" strokeWidth={2} fill="url(#g1)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Focus Score Trend */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass rounded-2xl p-6 border border-indigo-500/10">
          <h3 className="font-bold text-white mb-4">🎯 Focus Score Trend</h3>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={analytics?.dailyData || []}>
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Line type="monotone" dataKey="focusScore" name="Focus Score" stroke="#10b981" strokeWidth={2} dot={{ fill: '#10b981', strokeWidth: 0, r: 3 }} />
            </LineChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Charts row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distractions Bar */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass rounded-2xl p-6 border border-indigo-500/10">
          <h3 className="font-bold text-white mb-4">⚠️ Daily Distractions</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={analytics?.dailyData || []}>
              <XAxis dataKey="date" tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fill: '#64748b', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} />
              <Bar dataKey="distractions" name="Distractions" fill="#ef4444" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Subject Breakdown Pie */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass rounded-2xl p-6 border border-indigo-500/10">
          <h3 className="font-bold text-white mb-4">📚 Subject Breakdown</h3>
          {analytics?.subjectBreakdown?.length > 0 ? (
            <div className="flex items-center gap-4">
              <ResponsiveContainer width="60%" height={200}>
                <PieChart>
                  <Pie data={analytics.subjectBreakdown} dataKey="hours" cx="50%" cy="50%" outerRadius={80} innerRadius={40}>
                    {analytics.subjectBreakdown.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={tooltipStyle} formatter={(v) => [`${v}h`, 'Hours']} />
                </PieChart>
              </ResponsiveContainer>
              <div className="flex-1 space-y-2">
                {analytics.subjectBreakdown.slice(0, 5).map((s, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ background: COLORS[i % COLORS.length] }}></div>
                    <span className="text-xs text-slate-300 flex-1 truncate">{s.subject}</span>
                    <span className="text-xs text-slate-400">{s.hours}h</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="text-center py-12 text-slate-400">
              <div className="text-4xl mb-3">📊</div>
              <p className="text-sm">Complete sessions to see subject breakdown</p>
            </div>
          )}
        </motion.div>
      </div>

      {/* Recent Sessions Table */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.4 }}
        className="glass rounded-2xl p-6 border border-indigo-500/10">
        <h3 className="font-bold text-white mb-4">📋 Recent Sessions</h3>
        {analytics?.recentSessions?.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr className="text-slate-400 border-b border-white/5">
                <th className="pb-3 text-left font-medium">Subject</th>
                <th className="pb-3 text-left font-medium">Type</th>
                <th className="pb-3 text-left font-medium">Duration</th>
                <th className="pb-3 text-left font-medium">Focus Score</th>
                <th className="pb-3 text-left font-medium">Switches</th>
                <th className="pb-3 text-left font-medium">Date</th>
              </tr></thead>
              <tbody>
                {analytics.recentSessions.map(s => (
                  <tr key={s._id} className="border-b border-white/5 hover:bg-white/5">
                    <td className="py-3 text-white font-medium">{s.subject}</td>
                    <td className="py-3"><span className="px-2 py-0.5 bg-indigo-500/20 text-indigo-300 rounded text-xs">{s.sessionType}</span></td>
                    <td className="py-3 text-slate-400">{s.actualDuration}m</td>
                    <td className="py-3"><span className={`font-bold ${s.focusScore >= 80 ? 'text-green-400' : s.focusScore >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{s.focusScore}</span></td>
                    <td className="py-3 text-red-400">{s.tabSwitches}</td>
                    <td className="py-3 text-slate-400">{new Date(s.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8 text-slate-400">
            <div className="text-4xl mb-3">📋</div>
            <p>No sessions recorded yet. Start a focus session to see analytics!</p>
          </div>
        )}
      </motion.div>
    </div>
  );
}
