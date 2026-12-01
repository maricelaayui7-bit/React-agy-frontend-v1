import React from 'react';
import type { LucideIcon } from 'lucide-react';
import { EndpointCard, type EndpointItem } from './EndpointCard';

interface EndpointSectionProps {
  icon: LucideIcon;
  iconColorClass?: string;
  title: string;
  endpoints: EndpointItem[];
}

export const EndpointSection: React.FC<EndpointSectionProps> = ({
  icon: Icon,
  iconColorClass = 'text-indigo-600 dark:text-indigo-400',
  title,
  endpoints,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 flex items-center gap-2">
        <Icon className={`w-4 h-4 ${iconColorClass}`} />
        <h2 className="font-bold text-slate-900 dark:text-white text-sm">{title}</h2>
      </div>

      <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
        {endpoints.map((ep) => (
          <EndpointCard key={`${ep.method}-${ep.path}`} {...ep} />
        ))}
      </div>
    </div>
  );
};
