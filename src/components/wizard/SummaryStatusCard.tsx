import React from 'react';
import type { LucideIcon } from 'lucide-react';

interface SummaryStatusCardProps {
  label: string;
  value: string;
  subtext: string;
  icon?: LucideIcon;
  iconClass?: string;
  showOnlineDot?: boolean;
}

export const SummaryStatusCard: React.FC<SummaryStatusCardProps> = ({
  label,
  value,
  subtext,
  icon: Icon,
  iconClass = 'text-indigo-600 dark:text-indigo-400',
  showOnlineDot = false,
}) => {
  return (
    <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40">
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">{label}</span>
        {Icon ? (
          <Icon className={`w-4 h-4 ${iconClass}`} />
        ) : showOnlineDot ? (
          <span className="w-2 h-2 rounded-full bg-emerald-500" />
        ) : null}
      </div>
      <p className="font-bold text-slate-900 dark:text-white text-sm">{value}</p>
      <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">{subtext}</p>
    </div>
  );
};
