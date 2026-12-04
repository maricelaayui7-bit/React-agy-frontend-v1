import React from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';

export type RolePreset = 'standard' | 'admin' | 'custom';

interface RoleSelectorProps {
  roles: string[];
  preset: RolePreset;
  onSelectPreset: (preset: RolePreset) => void;
  onToggleRole: (role: string) => void;
  error?: string;
}

export const RoleSelector: React.FC<RoleSelectorProps> = ({
  roles,
  preset,
  onSelectPreset,
  onToggleRole,
  error,
}) => {
  return (
    <div>
      <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
        Tipo de Usuario y Roles Asignados *
      </span>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 mb-3">
        <button
          type="button"
          onClick={() => onSelectPreset('standard')}
          aria-pressed={preset === 'standard'}
          className={`p-3 rounded-xl border-2 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer ${
            preset === 'standard'
              ? 'border-indigo-600 dark:border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40 text-indigo-950 dark:text-indigo-200 shadow-xs'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
          }`}
        >
          <div className="flex items-center gap-1.5 font-bold text-xs">
            <UserCheck className="w-4 h-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
            <span>Usuario Común</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Rol estándar: lectura de clientes.
          </p>
          <span className="inline-block mt-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-indigo-100 dark:bg-indigo-950 text-indigo-800 dark:text-indigo-300">
            ROLE_USER
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectPreset('admin')}
          aria-pressed={preset === 'admin'}
          className={`p-3 rounded-xl border-2 text-left transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer ${
            preset === 'admin'
              ? 'border-amber-600 dark:border-amber-500 bg-amber-50/70 dark:bg-amber-950/40 text-amber-950 dark:text-amber-200 shadow-xs'
              : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/60 hover:border-slate-300 dark:hover:border-slate-600 text-slate-700 dark:text-slate-300'
          }`}
        >
          <div className="flex items-center gap-1.5 font-bold text-xs">
            <ShieldCheck className="w-4 h-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
            <span>Administrador</span>
          </div>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
            Acceso total: clientes y usuarios.
          </p>
          <span className="inline-block mt-2 text-[10px] font-mono px-1.5 py-0.5 rounded bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300">
            ROLE_ADMIN + USER
          </span>
        </button>
      </div>

      <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 space-y-2">
        <p className="text-[11px] font-semibold text-slate-600 dark:text-slate-400">
          Configuración manual de roles:
        </p>
        <div className="grid grid-cols-2 gap-2">
          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer py-0.5">
            <input
              type="checkbox"
              checked={roles.includes('ROLE_USER')}
              onChange={() => onToggleRole('ROLE_USER')}
              className="rounded accent-indigo-600 focus:ring-indigo-500"
            />
            <span>ROLE_USER</span>
          </label>

          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 cursor-pointer py-0.5">
            <input
              type="checkbox"
              checked={roles.includes('ROLE_ADMIN')}
              onChange={() => onToggleRole('ROLE_ADMIN')}
              className="rounded accent-amber-600 focus:ring-amber-500"
            />
            <span>ROLE_ADMIN</span>
          </label>
        </div>
      </div>
      {error && <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{error}</p>}
    </div>
  );
};
