import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import { useFocus } from '../context/FocusContext';

const navItems = [
  { path: '/dashboard', icon: '🏠', label: 'Dashboard' },
  { path: '/focus', icon: '🎯', label: 'Focus Mode' },
  { path: '/exam', icon: '📚', label: 'Exam Mode' },
  { path: '/placement', icon: '💼', label: 'Placement' },
  { path: '/scheduler', icon: '📅', label: 'Scheduler' },
  { path: '/analytics', icon: '📊', label: 'Analytics' },
];

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { isFocusMode, focusScore, tabSwitches, showWarning } = useFocus();

  const handleLogout = () => { logout(); navigate('/'); };

  return (
    <div className="flex min-h-screen bg-[#0f0f1a]">
      {/* Sidebar */}
      <motion.aside
        initial={{ x: -280 }}
        animate={{ x: sidebarOpen ? 0 : -240 }}
        className="fixed left-0 top-0 h-full z-40 w-64 glass-dark border-r border-indigo-500/20 flex flex-col"
      >
        {/* Logo */}
        <div className="p-6 border-b border-indigo-500/20">
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="w-10 h-10 gradient-bg rounded-xl flex items-center justify-center text-xl pulse-glow">🎯</div>
            <div>
              <p className="font-bold gradient-text text-sm">Smart Focus</p>
              <p className="text-xs text-slate-400">Optimizer</p>
            </div>
          </Link>
        </div>

        {/* User info */}
        {user && (
          <div className="p-4 mx-4 mt-4 rounded-xl glass">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 gradient-bg rounded-full flex items-center justify-center font-bold text-white text-sm">
                {user.name?.charAt(0).toUpperCase()}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-white truncate">{user.name}</p>
                <p className="text-xs text-indigo-400">🔥 {user.studyStreak || 0} day streak</p>
              </div>
            </div>
            {isFocusMode && (
              <div className="mt-3 p-2 bg-indigo-500/20 rounded-lg">
                <p className="text-xs text-indigo-300 font-semibold">🎯 Focus Mode ON</p>
                <div className="mt-1 h-1.5 bg-slate-700 rounded-full">
                  <div className="progress-bar h-1.5" style={{ width: `${focusScore}%` }}></div>
                </div>
                <p className="text-xs text-slate-400 mt-1">Score: {focusScore} | Switches: {tabSwitches}</p>
              </div>
            )}
          </div>
        )}

        {/* Navigation */}
        <nav className="flex-1 p-4 space-y-1 mt-4 overflow-y-auto">
          {navItems.map(item => (
            <Link key={item.path} to={item.path}>
              <motion.div
                whileHover={{ x: 4 }}
                className={`sidebar-item flex items-center gap-3 cursor-pointer ${
                  location.pathname === item.path ? 'active' : 'text-slate-400 hover:text-white'
                }`}
              >
                <span className="text-xl">{item.icon}</span>
                <span className="font-medium text-sm">{item.label}</span>
                {item.path === '/focus' && isFocusMode && (
                  <span className="ml-auto w-2 h-2 bg-green-400 rounded-full animate-pulse"></span>
                )}
              </motion.div>
            </Link>
          ))}
        </nav>

        {/* Logout */}
        <div className="p-4 border-t border-indigo-500/20">
          <button
            onClick={handleLogout}
            className="w-full sidebar-item text-slate-400 hover:text-red-400 flex items-center gap-3 text-sm"
          >
            <span>🚪</span><span>Logout</span>
          </button>
        </div>
      </motion.aside>

      {/* Toggle button */}
      <button
        onClick={() => setSidebarOpen(!sidebarOpen)}
        className="fixed top-4 left-64 z-50 w-6 h-6 glass rounded-full flex items-center justify-center text-xs text-indigo-400 hover:text-white"
        style={{ left: sidebarOpen ? '248px' : '8px', transition: 'left 0.3s' }}
      >
        {sidebarOpen ? '◀' : '▶'}
      </button>

      {/* Main content */}
      <main
        className="flex-1 min-h-screen transition-all duration-300"
        style={{ marginLeft: sidebarOpen ? '256px' : '0' }}
      >
        {/* Warning Banner */}
        <AnimatePresence>
          {showWarning && (
            <motion.div
              initial={{ y: -60, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -60, opacity: 0 }}
              className="fixed top-0 left-0 right-0 z-50 bg-red-600 text-white text-center py-4 font-bold text-lg warning-pulse"
            >
              ⚠️ You switched tab — Stay Focused! Tab switches: {tabSwitches}
            </motion.div>
          )}
        </AnimatePresence>

        <div className="p-6 pt-8">
          {children}
        </div>
      </main>
    </div>
  );
}
