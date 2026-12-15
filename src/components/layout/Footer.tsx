import React from 'react';
import { Terminal } from 'lucide-react';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-slate-200 dark:border-slate-800/80 bg-white/70 dark:bg-[#0d101d]/70 py-6 mt-12 text-xs text-slate-500 dark:text-slate-400 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-center sm:text-left">
          <Terminal className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
          <span>
            <strong>Spring Boot 4.1</strong> REST API &middot; <strong>React 19</strong> Frontend Client &middot; <strong>Tailwind CSS v4</strong>
          </span>
        </div>
        <div className="flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
          <span>Desarrollado para el curso de Spring Boot y React</span>
        </div>
      </div>
    </footer>
  );
};
