import React from 'react';
import { KeyRound, Sparkles } from 'lucide-react';

interface QuickLoginCardsProps {
  onQuickLogin: (email: string, password: string) => void;
  loading: boolean;
  variant?: 'compact' | 'detailed';
}

export const QuickLoginCards: React.FC<QuickLoginCardsProps> = ({
  onQuickLogin,
  loading,
  variant = 'compact',
}) => {
  if (variant === 'compact') {
    return (
      <div className="p-4 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/30 border border-indigo-200/80 dark:border-indigo-900/60 space-y-3">
        <div className="flex items-center gap-1.5 text-xs font-bold text-indigo-950 dark:text-indigo-200">
          <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          <span>Accesos de Prueba Rápidos (1 Clic)</span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => onQuickLogin('admin@example.com', 'admin123')}
            disabled={loading}
            className="p-3 text-left rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 hover:border-amber-400 dark:hover:border-amber-700 hover:bg-amber-50/40 dark:hover:bg-amber-950/30 disabled:opacity-60 transition-colors text-xs shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer group"
          >
            <span className="font-bold text-amber-900 dark:text-amber-300 block group-hover:text-amber-700 dark:group-hover:text-amber-200">
              Administrador
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">admin@example.com</span>
            <span className="text-[9px] font-mono bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300 px-1.5 py-0.5 rounded mt-1.5 inline-block">
              ROLE_ADMIN
            </span>
          </button>

          <button
            type="button"
            onClick={() => onQuickLogin('user@example.com', 'user123')}
            disabled={loading}
            className="p-3 text-left rounded-xl bg-white dark:bg-slate-900 border border-indigo-200 dark:border-indigo-900/60 hover:border-indigo-400 dark:hover:border-indigo-700 hover:bg-indigo-50/40 dark:hover:bg-indigo-950/30 disabled:opacity-60 transition-colors text-xs shadow-2xs focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer group"
          >
            <span className="font-bold text-indigo-950 dark:text-indigo-300 block group-hover:text-indigo-700 dark:group-hover:text-indigo-200">
              Usuario Estándar
            </span>
            <span className="text-[10px] text-slate-500 dark:text-slate-400 block truncate">user@example.com</span>
            <span className="text-[9px] font-mono bg-indigo-100 dark:bg-indigo-950/80 text-indigo-800 dark:text-indigo-300 px-1.5 py-0.5 rounded mt-1.5 inline-block">
              ROLE_USER
            </span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider">
          Acceso Rápido con Cuentas de Prueba Preconfiguradas
        </h3>
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
        Prueba con 1 clic los dos roles predeterminados en <code>import.sql</code>:
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="p-5 rounded-2xl border-2 border-amber-200/80 dark:border-amber-800/80 bg-gradient-to-br from-amber-50/40 dark:from-amber-950/30 to-white dark:to-slate-900 hover:border-amber-400 dark:hover:border-amber-600 transition-colors shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 flex items-center justify-center font-bold text-xs shrink-0">
                  AD
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">Administrador Completo</h4>
                  <span className="text-[11px] text-amber-700 dark:text-amber-400 font-medium">ROLE_ADMIN + ROLE_USER</span>
                </div>
              </div>
              <span className="text-xs font-mono bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 px-2 py-0.5 rounded border border-amber-200 dark:border-amber-800 shrink-0">
                Full Access
              </span>
            </div>

            <div className="mt-3 text-xs text-slate-600 dark:text-slate-400 space-y-1">
              <p><strong>Email:</strong> admin@example.com</p>
              <p><strong>Permisos:</strong> CRUD de Clientes y Gestión total de Usuarios.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onQuickLogin('admin@example.com', 'admin123')}
            disabled={loading}
            className="mt-4 w-full py-2 px-3 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 disabled:opacity-60 text-white text-xs font-semibold rounded-xl transition-colors shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Iniciar sesión como ADMIN</span>
          </button>
        </div>

        <div className="p-5 rounded-2xl border-2 border-indigo-200/80 dark:border-indigo-800/80 bg-gradient-to-br from-indigo-50/40 dark:from-indigo-950/30 to-white dark:to-slate-900 hover:border-indigo-400 dark:hover:border-indigo-600 transition-colors shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-400 flex items-center justify-center font-bold text-xs shrink-0">
                  US
                </div>
                <div className="min-w-0">
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">Usuario Estándar</h4>
                  <span className="text-[11px] text-indigo-700 dark:text-indigo-400 font-medium">ROLE_USER</span>
                </div>
              </div>
              <span className="text-xs font-mono bg-indigo-100 dark:bg-indigo-950 text-indigo-900 dark:text-indigo-300 px-2 py-0.5 rounded border border-indigo-200 dark:border-indigo-800 shrink-0">
                Read Only
              </span>
            </div>

            <div className="mt-3 text-xs text-slate-600 dark:text-slate-400 space-y-1">
              <p><strong>Email:</strong> user@example.com</p>
              <p><strong>Permisos:</strong> Solo lectura de Clientes. Sin acceso a Usuarios.</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onQuickLogin('user@example.com', 'user123')}
            disabled={loading}
            className="mt-4 w-full py-2 px-3 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 disabled:opacity-60 text-white text-xs font-semibold rounded-xl transition-colors shadow-xs focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Iniciar sesión como USER</span>
          </button>
        </div>
      </div>
    </div>
  );
};
