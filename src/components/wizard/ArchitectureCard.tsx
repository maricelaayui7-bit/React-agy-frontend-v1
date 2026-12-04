import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface ArchitectureCardProps {
  icon: LucideIcon;
  iconBgClass: string;
  title: string;
  description: string;
  dotColorClass: string;
  badgeText: string;
}

export const ArchitectureCard: React.FC<ArchitectureCardProps> = ({
  icon: Icon,
  iconBgClass,
  title,
  description,
  dotColorClass,
  badgeText,
}) => {
  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 transition-colors">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-3 ${iconBgClass}`} aria-hidden="true">
        <Icon className="w-4 h-4" />
      </div>
      <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm">{title}</h4>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">{description}</p>
      <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-600 dark:text-slate-300 font-mono bg-white dark:bg-slate-800 px-2.5 py-1 rounded-md border border-slate-200 dark:border-slate-700">
        <span className={`w-2 h-2 rounded-full shrink-0 ${dotColorClass}`} aria-hidden="true" />
        <span className="truncate">{badgeText}</span>
      </div>
    </div>
  );
};
