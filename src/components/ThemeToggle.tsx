import React from 'react';
import { useThemeStore } from '../stores/useThemeStore';
import { Sun, Moon } from 'lucide-react';

export const ThemeToggle: React.FC = () => {
  const { toggleTheme, isDark } = useThemeStore();

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Cambiar a modo ${isDark ? 'claro' : 'oscuro'}`}
      title={`Modo ${isDark ? 'oscuro activo. Cambiar a claro' : 'claro activo. Cambiar a oscuro'}`}
      className="relative inline-flex items-center justify-between w-16 h-8 px-1.5 rounded-full bg-slate-200 dark:bg-slate-800 border border-slate-300 dark:border-slate-700 cursor-pointer transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-inner group"
    >
      {/* Sun icon on left */}
      <Sun className={`w-3.5 h-3.5 transition-colors ${!isDark ? 'text-amber-500' : 'text-slate-500'}`} />

      {/* Moon icon on right */}
      <Moon className={`w-3.5 h-3.5 transition-colors ${isDark ? 'text-indigo-400' : 'text-slate-400'}`} />

      {/* Sliding thumb */}
      <span
        className={`absolute top-1 w-6 h-6 rounded-full bg-white dark:bg-indigo-600 shadow-md flex items-center justify-center transform transition-transform duration-200 ${
          isDark ? 'left-9' : 'left-1'
        }`}
      >
        {isDark ? (
          <Moon className="w-3.5 h-3.5 text-white" />
        ) : (
          <Sun className="w-3.5 h-3.5 text-amber-500" />
        )}
      </span>
    </button>
  );
};
