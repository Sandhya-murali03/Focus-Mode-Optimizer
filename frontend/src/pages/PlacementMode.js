import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const LevelSlider = ({ label, icon, value, onChange, desc }) => (
  <div className="glass rounded-xl p-4 border border-indigo-500/10">
    <div className="flex justify-between items-center mb-2">
      <span className="font-medium text-white text-sm">{icon} {label}</span>
      <span className={`text-lg font-black ${value <= 3 ? 'text-red-400' : value <= 6 ? 'text-yellow-400' : 'text-green-400'}`}>{value}/10</span>
    </div>
    <input type="range" min="1" max="10" value={value} onChange={e => onChange(parseInt(e.target.value))}
      className="w-full h-2 rounded-full appearance-none cursor-pointer"
      style={{ background: `linear-gradient(to right, #6366f1 ${(value-1)*100/9}%, #1e1e2e ${(value-1)*100/9}%)`, padding: '0', border: 'none' }} />
    <p className="text-xs text-slate-500 mt-2">{desc}</p>
  </div>
);

export default function PlacementMode() {
  const [placement, setPlacement] = useState(null);
  const [form, setForm] = useState({ aptitudeLevel: 5, codingLevel: 5, interviewLevel: 5, gdLevel: 5, targetRole: 'Software Engineer', targetCompanies: '', currentCGPA: '', skills: '' });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeWeek, setActiveWeek] = useState(null);

  useEffect(() => { fetchPlacement(); }, []);

  const fetchPlacement = async () => {
    try {
      const res = await axios.get('/api/placement');
      if (res.data.placement) {
        setPlacement(res.data.placement);
        const p = res.data.placement;
        setForm({ ...p, targetCompanies: p.targetCompanies?.join(', ') || '', skills: p.skills?.join(', ') || '' });
      }
    } catch {} finally { setLoading(false); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        targetCompanies: form.targetCompanies.split(',').map(s => s.trim()).filter(Boolean),
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
        currentCGPA: form.currentCGPA ? parseFloat(form.currentCGPA) : undefined
      };
      const res = await axios.post('/api/placement', payload);
      setPlacement(res.data.placement);
      toast.success(res.data.message);
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); } finally { setSaving(false); }
  };

  const getLabel = (v) => v <= 3 ? 'Beginner' : v <= 6 ? 'Intermediate' : 'Advanced';
  const overallScore = placement ? Math.round((placement.aptitudeLevel + placement.codingLevel + placement.interviewLevel + placement.gdLevel) / 4 * 10) : 0;

  if (loading) return <div className="flex items-center justify-center h-64"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin"></div></div>;

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <h1 className="text-3xl font-black gradient-text">💼 Placement Mode</h1>
        <p className="text-slate-400 mt-1">AI-powered 12-week placement preparation plan based on your skill levels</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Form */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
          className="glass rounded-2xl p-6 border border-indigo-500/20">
          <h2 className="text-xl font-bold text-white mb-6">📝 Set Your Skill Levels</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <LevelSlider label="Aptitude" icon="🧮" value={form.aptitudeLevel} onChange={v => setForm({...form, aptitudeLevel: v})} desc={`Current level: ${getLabel(form.aptitudeLevel)} — Quant, Logical, Verbal`} />
            <LevelSlider label="Coding / DSA" icon="💻" value={form.codingLevel} onChange={v => setForm({...form, codingLevel: v})} desc={`Current level: ${getLabel(form.codingLevel)} — Algorithms, Data Structures`} />
            <LevelSlider label="Interview Skills" icon="🎤" value={form.interviewLevel} onChange={v => setForm({...form, interviewLevel: v})} desc={`Current level: ${getLabel(form.interviewLevel)} — Technical + HR rounds`} />
            <LevelSlider label="Group Discussion" icon="🗣️" value={form.gdLevel} onChange={v => setForm({...form, gdLevel: v})} desc={`Current level: ${getLabel(form.gdLevel)} — Communication, leadership`} />

            <div><label className="block text-sm text-slate-300 mb-1">🎯 Target Role</label>
              <input type="text" value={form.targetRole} onChange={e => setForm({...form, targetRole: e.target.value})} placeholder="Software Engineer, Data Scientist..." /></div>
            <div><label className="block text-sm text-slate-300 mb-1">🏢 Target Companies (comma-separated)</label>
              <input type="text" value={form.targetCompanies} onChange={e => setForm({...form, targetCompanies: e.target.value})} placeholder="Google, Microsoft, Amazon..." /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="block text-sm text-slate-300 mb-1">📚 Current CGPA</label>
                <input type="number" step="0.1" min="0" max="10" value={form.currentCGPA} onChange={e => setForm({...form, currentCGPA: e.target.value})} placeholder="8.5" /></div>
              <div><label className="block text-sm text-slate-300 mb-1">🛠️ Skills</label>
                <input type="text" value={form.skills} onChange={e => setForm({...form, skills: e.target.value})} placeholder="Python, React, SQL..." /></div>
            </div>
            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit" disabled={saving}
              className="w-full py-4 gradient-bg rounded-xl text-white font-bold disabled:opacity-50">
              {saving ? 'Generating Plan...' : '🚀 Generate 12-Week Plan'}
            </motion.button>
          </form>
        </motion.div>

        {/* Stats */}
        <div className="space-y-4">
          {placement && (
            <>
              {/* Score overview */}
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
                className="glass rounded-2xl p-6 border border-indigo-500/20 text-center">
                <div className="text-6xl font-black gradient-text mb-2">{overallScore}%</div>
                <div className="text-slate-300 font-semibold">Placement Readiness Score</div>
                <div className="h-3 bg-slate-700 rounded-full mt-4">
                  <div className="progress-bar h-3" style={{ width: `${overallScore}%` }}></div>
                </div>
              </motion.div>

              {/* Skill bars */}
              <div className="glass rounded-2xl p-6 border border-indigo-500/10">
                <h3 className="font-bold text-white mb-4">📊 Skill Breakdown</h3>
                {[
                  { label: 'Aptitude', value: placement.aptitudeLevel, icon: '🧮', max: 10 },
                  { label: 'Coding', value: placement.codingLevel, icon: '💻', max: 10 },
                  { label: 'Interview', value: placement.interviewLevel, icon: '🎤', max: 10 },
                  { label: 'Group Discussion', value: placement.gdLevel, icon: '🗣️', max: 10 },
                ].map((skill, i) => (
                  <div key={i} className="mb-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-slate-300">{skill.icon} {skill.label}</span>
                      <span className="text-indigo-300">{skill.value}/10 — {getLabel(skill.value)}</span>
                    </div>
                    <div className="h-2 bg-slate-700 rounded-full">
                      <div className="progress-bar h-2" style={{ width: `${skill.value * 10}%` }}></div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Target companies */}
              {placement.targetCompanies?.length > 0 && (
                <div className="glass rounded-2xl p-4 border border-indigo-500/10">
                  <h3 className="font-bold text-white text-sm mb-3">🏢 Target Companies</h3>
                  <div className="flex flex-wrap gap-2">
                    {placement.targetCompanies.map((c, i) => (
                      <span key={i} className="px-3 py-1 bg-indigo-500/20 text-indigo-300 rounded-full text-xs font-medium">{c}</span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* 12-Week Study Plan */}
      {placement?.studyPlan?.length > 0 && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
          className="glass rounded-2xl p-6 border border-indigo-500/10">
          <h2 className="text-xl font-bold text-white mb-6">📅 Your 12-Week Placement Plan</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {placement.studyPlan.map((week, i) => (
              <motion.div key={i} whileHover={{ y: -3 }}
                className={`rounded-xl p-4 border cursor-pointer transition-all ${
                  week.completed ? 'border-green-500/30 bg-green-500/10' : 'border-indigo-500/20 glass'
                }`}
                onClick={() => setActiveWeek(activeWeek === i ? null : i)}>
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-indigo-300 text-sm">Week {week.week}</span>
                  {week.completed ? <span className="text-green-400 text-lg">✅</span> : <span className="text-slate-500 text-lg">○</span>}
                </div>
                <p className="font-semibold text-white text-sm mb-2">{week.focus}</p>
                {activeWeek === i && (
                  <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                    <div className="mt-2 space-y-1">
                      {week.topics.map((t, j) => <div key={j} className="text-xs text-slate-400 flex items-center gap-1"><span className="text-indigo-500">•</span>{t}</div>)}
                    </div>
                    <div className="mt-3 pt-2 border-t border-white/5">
                      <p className="text-xs text-slate-500 mb-1">Resources:</p>
                      {week.resources.map((r, j) => <div key={j} className="text-xs text-blue-400">→ {r}</div>)}
                    </div>
                  </motion.div>
                )}
                {activeWeek !== i && <p className="text-xs text-slate-500">{week.topics.length} topics • Click to expand</p>}
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
