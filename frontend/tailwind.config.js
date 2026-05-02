/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: '#6366f1', light: '#818cf8', dark: '#4f46e5' },
        secondary: { DEFAULT: '#8b5cf6', light: '#a78bfa', dark: '#7c3aed' },
        accent: { DEFAULT: '#3b82f6', light: '#60a5fa', dark: '#2563eb' },
        success: { DEFAULT: '#10b981', light: '#34d399', dark: '#059669' },
        dark: { DEFAULT: '#0f0f1a', card: '#1e1e2e', border: '#2d2d3f' }
      },
      fontFamily: { sans: ['Inter', 'system-ui', 'sans-serif'] },
      animation: {
        'pulse-slow': 'pulse 3s ease-in-out infinite',
        'spin-slow': 'spin 3s linear infinite',
        'float': 'float 3s ease-in-out infinite',
        'shimmer': 'shimmer 2s infinite',
      },
      backdropBlur: { xs: '2px' },
      borderWidth: { '3': '3px' },
    },
  },
  plugins: [],
};
