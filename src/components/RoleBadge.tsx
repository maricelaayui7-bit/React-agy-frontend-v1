import React from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';

interface RoleBadgeProps {
  role: string;
  label?: string;
  showIcon?: boolean;
  size?: 'xs' | 'sm';
  pill?: boolean;
}

export const RoleBadge: React.FC<RoleBadgeProps> = ({
  role,
  label,
  showIcon = false,
  size = 'xs',
  pill = false,
}) => {
  const isAdminRole = role === 'ROLE_ADMIN';
  const sizeClass = size === 'sm' ? 'text-xs px-2 py-0.5' : 'text-[11px] px-2 py-0.5';
  const shapeClass = pill ? 'rounded-full px-2.5' : 'rounded';
  const colorClass = isAdminRole
    ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800 font-bold'
    : 'bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 font-semibold';

  return (
    <span className={`inline-flex items-center gap-1 ${sizeClass} ${shapeClass} ${colorClass}`}>
      {showIcon &&
        (isAdminRole ? (
          <ShieldCheck className="w-3 h-3 text-amber-600 dark:text-amber-400" />
        ) : (
          <UserCheck className="w-3 h-3 text-indigo-600 dark:text-indigo-400" />
        ))}
      <span>{label ?? role}</span>
    </span>
  );
};
