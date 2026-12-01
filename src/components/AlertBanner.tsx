import React from 'react';
import { AlertCircle, CheckCircle2, Info, ShieldAlert } from 'lucide-react';

export type AlertVariant = 'error' | 'warning' | 'info' | 'success';

interface AlertBannerProps {
  variant?: AlertVariant;
  title?: string;
  children: React.ReactNode;
  className?: string;
  compact?: boolean;
}

const VARIANT_STYLES: Record<
  AlertVariant,
  { container: string; iconClass: string; Icon: React.ElementType }
> = {
  error: {
    container:
      'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200',
    iconClass: 'text-rose-600 dark:text-rose-400',
    Icon: AlertCircle,
  },
  warning: {
    container:
      'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200',
    iconClass: 'text-amber-600 dark:text-amber-400',
    Icon: ShieldAlert,
  },
  info: {
    container:
      'bg-blue-50 dark:bg-blue-950/40 border-blue-200 dark:border-blue-800 text-blue-900 dark:text-blue-200',
    iconClass: 'text-blue-600 dark:text-blue-400',
    Icon: Info,
  },
  success: {
    container:
      'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200',
    iconClass: 'text-emerald-600 dark:text-emerald-400',
    Icon: CheckCircle2,
  },
};

export const AlertBanner: React.FC<AlertBannerProps> = ({
  variant = 'info',
  title,
  children,
  className = '',
  compact = false,
}) => {
  const { container, iconClass, Icon } = VARIANT_STYLES[variant];

  return (
    <div
      className={`rounded-xl border flex items-start gap-3 ${
        compact ? 'p-3.5 text-xs' : 'p-4 text-sm'
      } ${container} ${className}`}
    >
      <Icon className={`${compact ? 'w-4 h-4' : 'w-5 h-5'} ${iconClass} shrink-0 mt-0.5`} />
      <div className="flex-1 min-w-0">
        {title && <p className="font-semibold">{title}</p>}
        <div className={title ? 'text-xs mt-0.5' : ''}>{children}</div>
      </div>
    </div>
  );
};
