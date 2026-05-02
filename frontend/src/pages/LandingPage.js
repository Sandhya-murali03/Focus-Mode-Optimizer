import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';

const features = [
  { icon: '🎯', title: 'Tab Switch Detection', desc: 'Instantly detects and warns you when you switch tabs, keeping you accountable.' },
  { icon: '🔔', title: 'Notification Blocking', desc: 'Silences all distracting notifications when Focus Mode is active.' },
  { icon: '📊', title: 'Focus Score Analytics', desc: 'Real-time score based on study time, distractions, and tab switches.' },
  { icon: '📚', title: 'Exam Mode', desc: 'Upload timetable, get smart study plans with countdown timers.' },
  { icon: '💼', title: 'Placement Mode', desc: 'AI-generated 12-week placement prep plan based on your skill levels.' },
  { icon: '📅', title: 'Smart Scheduler', desc: 'Plan your daily and weekly study sessions with priority management.' },
];

const stats = [
  { value: '10K+', label: 'Students' },
  { value: '95%', label: 'Focus Rate' },
  { value: '3x', label: 'Productivity' },
  { value: '500+', label: 'Colleges' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#0f0f1a] text-white overflow-hidden">
      {/* Animated background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute w-96 h-96 bg-indigo-600/20 rounded-full blur-3xl top-20 -left-20 float"></div>
        <div className="absolute w-80 h-80 bg-purple-600/20 rounded-full blur-3xl top-40 right-10 float" style={{ animationDelay: '1s' }}></div>
        <div className="absolute w-72 h-72 bg-blue-600/15 rounded-full blur-3xl bottom-20 left-1/2 float" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Navbar */}
      <nav className="relative z-10 flex items-center justify-between px-8 py-6 glass border-b border-white/10">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-xl pulse-glow">🎯</div>
          <span className="font-bold text-xl gradient-text">Smart Focus Optimizer</span>
        </div>
        <div className="flex gap-4">
          <Link to="/login">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="px-6 py-2 border border-indigo-500/50 rounded-xl text-indigo-300 hover:bg-indigo-500/20 transition-all text-sm font-medium">
              Login
            </motion.button>
          </Link>
          <Link to="/register">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="px-6 py-2 gradient-bg rounded-xl text-white font-medium text-sm pulse-glow">
              Get Started Free
            </motion.button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="relative z-10 text-center py-24 px-8">
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <span className="inline-block px-4 py-2 glass rounded-full text-indigo-300 text-sm font-medium mb-6 border border-indigo-500/30">
            🚀 The #1 Academic Focus Platform
          </span>
          <h1 className="text-6xl font-black mb-6 leading-tight">
            <span className="gradient-text">Master Your Focus.</span><br />
            <span className="text-white">Ace Every Exam.</span>
          </h1>
          <p className="text-xl text-slate-400 max-w-2xl mx-auto mb-10 leading-relaxed">
            The only platform that detects tab-switching, blocks distractions, and builds an intelligent study plan — all in one place.
          </p>
          <div className="flex justify-center gap-4 flex-wrap">
            <Link to="/register">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="px-10 py-4 gradient-bg rounded-2xl text-white font-bold text-lg pulse-glow shadow-2xl shadow-indigo-500/30">
                🎯 Start Focusing Free
              </motion.button>
            </Link>
            <Link to="/login">
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                className="px-10 py-4 glass border border-indigo-500/30 rounded-2xl text-white font-bold text-lg">
                Sign In →
              </motion.button>
            </Link>
          </div>
        </motion.div>

        {/* Hero card */}
        <motion.div
          initial={{ opacity: 0, y: 60 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.8 }}
          className="mt-16 max-w-3xl mx-auto glass rounded-3xl p-8 border border-indigo-500/20"
        >
          <div className="grid grid-cols-3 gap-6 mb-6">
            <div className="glass rounded-2xl p-4 text-center card-hover">
              <div className="text-4xl mb-2">🎯</div>
              <div className="text-2xl font-bold gradient-text">87</div>
              <div className="text-xs text-slate-400">Focus Score</div>
            </div>
            <div className="glass rounded-2xl p-4 text-center card-hover">
              <div className="text-4xl mb-2">⏱️</div>
              <div className="text-2xl font-bold text-green-400">4.5h</div>
              <div className="text-xs text-slate-400">Today's Study</div>
            </div>
            <div className="glass rounded-2xl p-4 text-center card-hover">
              <div className="text-4xl mb-2">🔥</div>
              <div className="text-2xl font-bold text-orange-400">12</div>
              <div className="text-xs text-slate-400">Day Streak</div>
            </div>
          </div>
          <div className="glass rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-medium text-indigo-300">🎯 Focus Mode Active</span>
              <span className="text-xs text-green-400 bg-green-400/20 px-3 py-1 rounded-full">LIVE</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full">
              <div className="progress-bar h-2" style={{ width: '87%' }}></div>
            </div>
            <div className="flex justify-between mt-2 text-xs text-slate-400">
              <span>Tab switches: 2</span><span>Time: 45:23</span><span>Score: 87</span>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Stats */}
      <section className="relative z-10 py-16 px-8">
        <div className="max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6">
          {stats.map((stat, i) => (
            <motion.div key={i} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              className="glass rounded-2xl p-6 text-center card-hover border border-indigo-500/10">
              <div className="text-4xl font-black gradient-text mb-2">{stat.value}</div>
              <div className="text-slate-400 text-sm">{stat.label}</div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Features */}
      <section className="relative z-10 py-20 px-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-4xl font-bold text-center mb-4">
            Everything you need to <span className="gradient-text">stay focused</span>
          </h2>
          <p className="text-center text-slate-400 mb-14">Powerful features designed for serious students</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f, i) => (
              <motion.div key={i}
                initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
                whileHover={{ y: -6 }}
                className="glass rounded-2xl p-6 border border-indigo-500/10 card-hover">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="font-bold text-lg mb-2 text-white">{f.title}</h3>
                <p className="text-slate-400 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative z-10 py-20 px-8 text-center">
        <div className="max-w-2xl mx-auto glass rounded-3xl p-12 border border-indigo-500/20">
          <h2 className="text-4xl font-black mb-4">Ready to <span className="gradient-text">Focus?</span></h2>
          <p className="text-slate-400 mb-8">Join thousands of students achieving their academic goals</p>
          <Link to="/register">
            <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
              className="px-12 py-4 gradient-bg rounded-2xl text-white font-bold text-xl pulse-glow">
              🚀 Start For Free
            </motion.button>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 text-center py-8 border-t border-white/5 text-slate-500 text-sm">
        © 2024 Smart Focus Optimizer — Built with ❤️ for students
      </footer>
    </div>
  );
}
