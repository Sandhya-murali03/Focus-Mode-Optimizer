import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import toast from 'react-hot-toast';

const FocusContext = createContext();

export const FocusProvider = ({ children }) => {
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [activeSession, setActiveSession] = useState(null);
  const [tabSwitches, setTabSwitches] = useState(0);
  const [distractions, setDistractions] = useState(0);
  const [focusScore, setFocusScore] = useState(100);
  const [elapsed, setElapsed] = useState(0);
  const [showWarning, setShowWarning] = useState(false);
  const intervalRef = useRef(null);
  const sessionIdRef = useRef(null);

  // Timer
  useEffect(() => {
    if (isFocusMode) {
      intervalRef.current = setInterval(() => setElapsed(p => p + 1), 1000);
    } else {
      clearInterval(intervalRef.current);
    }
    return () => clearInterval(intervalRef.current);
  }, [isFocusMode]);

  // Tab switch detection
  const handleVisibilityChange = useCallback(() => {
    if (!isFocusMode) return;
    if (document.hidden) {
      const newCount = tabSwitches + 1;
      setTabSwitches(newCount);
      setFocusScore(prev => Math.max(0, prev - 5));
      setShowWarning(true);
      setTimeout(() => setShowWarning(false), 4000);
      toast.error('⚠️ Tab switched! Stay focused!', {
        duration: 3000,
        style: { background: '#ef4444', color: '#fff', fontWeight: 'bold' }
      });
      // Log to backend
      if (sessionIdRef.current) {
        axios.post('/api/focus/distraction', {
          sessionId: sessionIdRef.current,
          type: 'tab_switch'
        }).catch(() => {});
      }
    }
  }, [isFocusMode, tabSwitches]);

  const handleWindowBlur = useCallback(() => {
    if (!isFocusMode) return;
    setDistractions(p => p + 1);
    setFocusScore(prev => Math.max(0, prev - 3));
  }, [isFocusMode]);

  useEffect(() => {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, [handleVisibilityChange, handleWindowBlur]);

  const startFocusMode = async (subject, sessionType, plannedDuration) => {
    try {
      const res = await axios.post('/api/focus/start', { subject, sessionType, plannedDuration });
      setActiveSession(res.data.session);
      sessionIdRef.current = res.data.session._id;
      setIsFocusMode(true);
      setTabSwitches(0);
      setDistractions(0);
      setFocusScore(100);
      setElapsed(0);
      // Block notifications
      if ('Notification' in window && Notification.permission === 'granted') {
        // Suppress further notifications during focus mode
      }
      toast.success('🎯 Focus Mode Activated!', {
        style: { background: '#6366f1', color: '#fff' }
      });
      return res.data;
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to start session');
      throw error;
    }
  };

  const stopFocusMode = async (notes = '') => {
    try {
      if (!sessionIdRef.current) { setIsFocusMode(false); return; }
      const res = await axios.post('/api/focus/end', {
        sessionId: sessionIdRef.current,
        tabSwitches, distractions, notes
      });
      setActiveSession(null);
      setIsFocusMode(false);
      sessionIdRef.current = null;
      toast.success(`✅ Session complete! Score: ${res.data.focusScore}`, {
        style: { background: '#10b981', color: '#fff' }
      });
      return res.data;
    } catch (error) {
      toast.error('Failed to end session');
      setIsFocusMode(false);
    }
  };

  return (
    <FocusContext.Provider value={{
      isFocusMode, activeSession, tabSwitches, distractions,
      focusScore, elapsed, showWarning,
      startFocusMode, stopFocusMode
    }}>
      {children}
    </FocusContext.Provider>
  );
};

export const useFocus = () => {
  const ctx = useContext(FocusContext);
  if (!ctx) throw new Error('useFocus must be within FocusProvider');
  return ctx;
};
