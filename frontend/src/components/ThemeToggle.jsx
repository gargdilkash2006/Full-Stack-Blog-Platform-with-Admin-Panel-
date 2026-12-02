import React from 'react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

export default function ThemeToggle({ className = '' }) {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? 'Switch to warm paper light theme' : 'Switch to obsidian dark theme'}
      title={isDark ? 'Switch to Light Theme' : 'Switch to Black Theme'}
      className={`relative p-2 rounded-xl transition-all duration-200 cursor-pointer border ${
        isDark
          ? 'bg-night-800 border-night-700 text-amber-400 hover:bg-night-750 hover:text-amber-300'
          : 'bg-white border-stone-200 text-stone-600 hover:bg-stone-50 hover:text-stone-900'
      } ${className}`}
    >
      {isDark ? (
        <Sun className="w-4 h-4 transition-transform duration-300 rotate-0 hover:rotate-45" />
      ) : (
        <Moon className="w-4 h-4 transition-transform duration-300 rotate-0 hover:-rotate-12" />
      )}
    </button>
  );
}
