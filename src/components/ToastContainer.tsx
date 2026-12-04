import React from 'react';
import { CheckCircle2, AlertCircle, AlertTriangle, Info, X } from 'lucide-react';
import { useToastStore, type ToastType } from '../stores/useToastStore';

const TOAST_STYLES: Record<
  ToastType,
  { container: string; bar: string; icon: React.ReactNode; defaultTitle: string }
> = {
  success: {
    container:
      'bg-emerald-50 dark:bg-emerald-950/95 border-emerald-300 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100 shadow-emerald-900/10 dark:shadow-black/40',
    bar: 'bg-emerald-500 dark:bg-emerald-400',
    icon: <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" aria-hidden="true" />,
    defaultTitle: 'Operación Exitosa',
  },
  error: {
    container:
      'bg-rose-50 dark:bg-rose-950/95 border-rose-300 dark:border-rose-800 text-rose-900 dark:text-rose-100 shadow-rose-900/10 dark:shadow-black/40',
    bar: 'bg-rose-500 dark:bg-rose-400',
    icon: <AlertCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" aria-hidden="true" />,
    defaultTitle: 'Error',
  },
  warning: {
    container:
      'bg-amber-50 dark:bg-amber-950/95 border-amber-300 dark:border-amber-800 text-amber-900 dark:text-amber-100 shadow-amber-900/10 dark:shadow-black/40',
    bar: 'bg-amber-500 dark:bg-amber-400',
    icon: <AlertTriangle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" aria-hidden="true" />,
    defaultTitle: 'Advertencia',
  },
  info: {
    container:
      'bg-indigo-50 dark:bg-indigo-950/95 border-indigo-300 dark:border-indigo-800 text-indigo-900 dark:text-indigo-100 shadow-indigo-900/10 dark:shadow-black/40',
    bar: 'bg-indigo-500 dark:bg-indigo-400',
    icon: <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" aria-hidden="true" />,
    defaultTitle: 'Información',
  },
};

export const ToastContainer: React.FC = () => {
  const toast = useToastStore((s) => s.toast);
  const progress = useToastStore((s) => s.progress);
  const hideToast = useToastStore((s) => s.hideToast);

  if (!toast) return null;

  const style = TOAST_STYLES[toast.type] ?? TOAST_STYLES.info;

  return (
    <aside
      role="status"
      aria-live="polite"
      className="fixed top-20 left-1/2 -translate-x-1/2 z-[70] w-full max-w-lg px-4 pointer-events-none transition-opacity duration-300 animate-slide-down"
    >
      <div
        className={`pointer-events-auto rounded-2xl border p-4 shadow-xl backdrop-blur-md relative overflow-hidden transition-colors ${style.container}`}
      >
        <div className="flex items-start gap-3">
          {style.icon}
          <div className="flex-1 min-w-0 pr-2">
            <h4 className="font-bold text-xs uppercase tracking-wider">
              {toast.title || style.defaultTitle}
            </h4>
            <p className="text-sm font-medium mt-0.5 break-words">{toast.message}</p>
          </div>
          <button
            type="button"
            onClick={hideToast}
            aria-label="Cerrar notificación"
            title="Cerrar notificación"
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-black/5 dark:hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* 5-second progress bar */}
        <div className="absolute bottom-0 left-0 right-0 h-1 bg-black/5 dark:bg-white/10" aria-hidden="true">
          <div className={`h-full transition-[width] duration-75 ${style.bar}`} style={{ width: `${progress}%` }} />
        </div>
      </div>
    </aside>
  );
};
