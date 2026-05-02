import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import toast from 'react-hot-toast';

const PRIORITY = { urgent: { color: '#ef4444', label: '🔴 Urgent' }, high: { color: '#f97316', label: '🟠 High' }, medium: { color: '#eab308', label: '🟡 Medium' }, low: { color: '#22c55e', label: '🟢 Low' } };
const TYPES = [
  { value: 'study', label: '📚 Study', color: 'bg-indigo-500/20 text-indigo-300' },
  { value: 'exam', label: '📝 Exam', color: 'bg-red-500/20 text-red-400' },
  { value: 'placement', label: '💼 Placement', color: 'bg-purple-500/20 text-purple-300' },
  { value: 'break', label: '☕ Break', color: 'bg-green-500/20 text-green-400' },
  { value: 'revision', label: '🔄 Revision', color: 'bg-blue-500/20 text-blue-400' },
  { value: 'other', label: '📌 Other', color: 'bg-slate-500/20 text-slate-400' },
];

const typeColor = { study: 'bg-indigo-500/20 text-indigo-300', exam: 'bg-red-500/20 text-red-400', placement: 'bg-purple-500/20 text-purple-300', break: 'bg-green-500/20 text-green-400', revision: 'bg-blue-500/20 text-blue-400', other: 'bg-slate-500/20 text-slate-400' };

const emptyForm = { title: '', subject: '', description: '', startTime: '', endTime: '', priority: 'medium', type: 'study', color: '#6366f1', tags: '' };

export default function Scheduler() {
  const [schedules, setSchedules] = useState([]);
  const [modal, setModal] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [view, setView] = useState('list');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchSchedules(); }, []);

  const fetchSchedules = async () => {
    try {
      const res = await axios.get('/api/scheduler');
      setSchedules(res.data.schedules || []);
    } catch {} finally { setLoading(false); }
  };

  const openModal = (item = null) => {
    if (item) {
      setForm({ ...item, startTime: new Date(item.startTime).toISOString().slice(0,16), endTime: new Date(item.endTime).toISOString().slice(0,16), tags: item.tags?.join(', ') || '' });
      setEditItem(item);
    } else {
      setForm(emptyForm);
      setEditItem(null);
    }
    setModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const payload = { ...form, tags: form.tags.split(',').map(s => s.trim()).filter(Boolean) };
    try {
      if (editItem) {
        await axios.put(`/api/scheduler/${editItem._id}`, payload);
        toast.success('Schedule updated ✅');
      } else {
        await axios.post('/api/scheduler', payload);
        toast.success('Schedule created ✅');
      }
      setModal(false);
      fetchSchedules();
    } catch (err) { toast.error(err.response?.data?.message || 'Failed to save'); }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this schedule?')) return;
    try { await axios.delete(`/api/scheduler/${id}`); toast.success('Deleted'); fetchSchedules(); } catch { toast.error('Failed'); }
  };

  const handleToggle = async (id) => {
    try { await axios.patch(`/api/scheduler/${id}/toggle`); fetchSchedules(); } catch {}
  };

  const filtered = filter === 'all' ? schedules : filter === 'completed' ? schedules.filter(s => s.completed) : schedules.filter(s => !s.completed && s.type === filter);

  const groupByDate = (items) => {
    const groups = {};
    items.forEach(item => {
      const date = new Date(item.startTime).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
      if (!groups[date]) groups[date] = [];
      groups[date].push(item);
    });
    return groups;
  };

  const grouped = groupByDate(filtered);

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-black gradient-text">📅 Smart Scheduler</h1>
          <p className="text-slate-400 mt-1">Plan, organize and track your study sessions</p>
        </div>
        <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} onClick={() => openModal()}
          className="px-6 py-3 gradient-bg rounded-xl text-white font-bold pulse-glow">
          + Add Schedule
        </motion.button>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {[
          { label: 'Total', value: schedules.length, color: 'text-indigo-400' },
          { label: 'Completed', value: schedules.filter(s => s.completed).length, color: 'text-green-400' },
          { label: 'Pending', value: schedules.filter(s => !s.completed).length, color: 'text-yellow-400' },
          { label: 'Urgent', value: schedules.filter(s => s.priority === 'urgent').length, color: 'text-red-400' },
        ].map((stat, i) => (
          <div key={i} className="glass rounded-xl p-4 text-center border border-indigo-500/10">
            <div className={`text-2xl font-black ${stat.color}`}>{stat.value}</div>
            <div className="text-xs text-slate-400">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {['all', 'study', 'exam', 'placement', 'revision', 'completed'].map(f => (
          <button key={f} onClick={() => setFilter(f)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all capitalize ${filter === f ? 'gradient-bg text-white' : 'glass text-slate-400 hover:text-white'}`}>
            {f}
          </button>
        ))}
      </div>

      {/* Schedule List */}
      {loading ? <div className="text-center py-12"><div className="w-10 h-10 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto"></div></div>
      : filtered.length === 0 ? (
        <div className="glass rounded-2xl p-16 text-center border border-indigo-500/10">
          <div className="text-6xl mb-4">📅</div>
          <h3 className="text-xl font-bold text-white mb-2">No schedules found</h3>
          <p className="text-slate-400 mb-6">Create your first study schedule to stay organized</p>
          <button onClick={() => openModal()} className="px-8 py-3 gradient-bg rounded-xl text-white font-bold">+ Create Schedule</button>
        </div>
      ) : (
        Object.entries(grouped).map(([date, items]) => (
          <motion.div key={date} initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <h3 className="text-sm font-semibold text-indigo-400 mb-3 flex items-center gap-2">
              <span className="w-6 h-px bg-indigo-500/50"></span>{date}<span className="flex-1 h-px bg-indigo-500/20"></span>
              <span className="text-xs text-slate-500">{items.length} item{items.length>1?'s':''}</span>
            </h3>
            <div className="space-y-3">
              {items.map((sch, i) => (
                <motion.div key={sch._id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                  className={`glass rounded-xl p-4 border flex items-center gap-4 card-hover group ${sch.completed ? 'opacity-60' : 'border-indigo-500/10'}`}
                  style={{ borderLeft: `4px solid ${PRIORITY[sch.priority]?.color || '#6366f1'}` }}>
                  {/* Checkbox */}
                  <button onClick={() => handleToggle(sch._id)}
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center flex-shrink-0 transition-all ${sch.completed ? 'bg-green-500 border-green-500' : 'border-slate-500 hover:border-indigo-400'}`}>
                    {sch.completed && <span className="text-white text-xs">✓</span>}
                  </button>

                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className={`font-semibold text-sm ${sch.completed ? 'line-through text-slate-500' : 'text-white'}`}>{sch.title}</p>
                      <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${typeColor[sch.type] || 'bg-slate-500/20 text-slate-400'}`}>{sch.type}</span>
                      <span className="text-xs font-medium" style={{ color: PRIORITY[sch.priority]?.color }}>{sch.priority}</span>
                    </div>
                    {sch.subject && <p className="text-xs text-slate-400 mt-0.5">📖 {sch.subject}</p>}
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500">
                      <span>🕐 {new Date(sch.startTime).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                      <span>→</span>
                      <span>{new Date(sch.endTime).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                      <span>({Math.round((new Date(sch.endTime)-new Date(sch.startTime))/60000)}m)</span>
                    </div>
                    {sch.tags?.length > 0 && <div className="flex gap-1 mt-1">{sch.tags.map((t,i)=><span key={i} className="px-1.5 py-0.5 bg-indigo-500/10 text-indigo-400 rounded text-xs">#{t}</span>)}</div>}
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openModal(sch)} className="p-2 glass rounded-lg text-slate-400 hover:text-indigo-400 text-sm">✏️</button>
                    <button onClick={() => handleDelete(sch._id)} className="p-2 glass rounded-lg text-slate-400 hover:text-red-400 text-sm">🗑️</button>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        ))
      )}

      {/* Modal */}
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
            <motion.div initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9 }}
              className="glass rounded-3xl p-8 w-full max-w-lg border border-indigo-500/20 max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-black gradient-text">{editItem ? '✏️ Edit' : '+ New'} Schedule</h2>
                <button onClick={() => setModal(false)} className="text-slate-400 hover:text-white text-2xl">✕</button>
              </div>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div><label className="block text-sm text-slate-300 mb-1">Title *</label>
                  <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Study DBMS Chapter 4" required /></div>
                <div><label className="block text-sm text-slate-300 mb-1">Subject</label>
                  <input value={form.subject} onChange={e => setForm({...form, subject: e.target.value})} placeholder="Database Management" /></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-sm text-slate-300 mb-1">Start Time *</label>
                    <input type="datetime-local" value={form.startTime} onChange={e => setForm({...form, startTime: e.target.value})} required /></div>
                  <div><label className="block text-sm text-slate-300 mb-1">End Time *</label>
                    <input type="datetime-local" value={form.endTime} onChange={e => setForm({...form, endTime: e.target.value})} required /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="block text-sm text-slate-300 mb-1">Type</label>
                    <select value={form.type} onChange={e => setForm({...form, type: e.target.value})}>
                      {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                    </select></div>
                  <div><label className="block text-sm text-slate-300 mb-1">Priority</label>
                    <select value={form.priority} onChange={e => setForm({...form, priority: e.target.value})}>
                      {Object.entries(PRIORITY).map(([k,v]) => <option key={k} value={k}>{v.label}</option>)}
                    </select></div>
                </div>
                <div><label className="block text-sm text-slate-300 mb-1">Tags (comma-separated)</label>
                  <input value={form.tags} onChange={e => setForm({...form, tags: e.target.value})} placeholder="exam, important, revision" /></div>
                <div><label className="block text-sm text-slate-300 mb-1">Description</label>
                  <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} placeholder="Additional notes..." rows={2} /></div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setModal(false)} className="flex-1 py-3 glass rounded-xl text-slate-400">Cancel</button>
                  <button type="submit" className="flex-1 py-3 gradient-bg rounded-xl text-white font-bold">
                    {editItem ? 'Update' : 'Create'} Schedule
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
