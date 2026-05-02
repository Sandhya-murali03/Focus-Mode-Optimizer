import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPwd, setShowPwd] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      toast.success(data.message);
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0f0f1a] flex items-center justify-center p-4 relative overflow-hidden">
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl -top-20 -left-20 float"></div>
        <div className="absolute w-72 h-72 bg-purple-600/20 rounded-full blur-3xl -bottom-10 -right-10 float" style={{ animationDelay: '1.5s' }}></div>
      </div>
      <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="w-full max-w-md relative z-10">
        <div className="glass rounded-3xl p-10 border border-indigo-500/20 shadow-2xl shadow-indigo-500/10">
          {/* Logo */}
          <div className="text-center mb-8">
            <div className="w-16 h-16 gradient-bg rounded-2xl flex items-center justify-center text-3xl mx-auto mb-4 pulse-glow">🎯</div>
            <h1 className="text-3xl font-black gradient-text">Welcome Back!</h1>
            <p className="text-slate-400 mt-2">Sign in to continue your focus journey</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">📧 Email Address</label>
              <input type="email" name="email" value={form.email} onChange={handleChange}
                placeholder="your@email.com" required />
            </div>
            <div className="relative">
              <label className="block text-sm font-medium text-slate-300 mb-2">🔒 Password</label>
              <input type={showPwd ? 'text' : 'password'} name="password" value={form.password}
                onChange={handleChange} placeholder="Enter password" required />
              <button type="button" onClick={() => setShowPwd(!showPwd)}
                className="absolute right-3 top-10 text-slate-400 hover:text-white text-sm">
                {showPwd ? '🙈' : '👁️'}
              </button>
            </div>

            <motion.button whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} type="submit"
              disabled={loading}
              className="w-full py-4 gradient-bg rounded-xl font-bold text-white text-lg disabled:opacity-50 pulse-glow mt-2">
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  Signing in...
                </span>
              ) : '🚀 Sign In'}
            </motion.button>
          </form>

          <div className="mt-6 p-4 glass rounded-xl border border-indigo-500/20">
            <p className="text-xs text-slate-400 text-center mb-2">Demo Account</p>
            <p className="text-xs text-center text-indigo-300">demo@focus.com / demo123</p>
          </div>

          <p className="text-center text-slate-400 mt-6 text-sm">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-semibold">
              Register here →
            </Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
