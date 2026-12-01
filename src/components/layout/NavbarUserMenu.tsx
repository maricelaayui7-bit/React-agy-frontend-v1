import React from 'react';
import { NavLink } from 'react-router-dom';
import { LogOut, LogIn } from 'lucide-react';
import type { UserDto } from '../../types';

interface NavbarUserMenuProps {
  user: UserDto | null;
  isAuthenticated: boolean;
  onLogout: () => Promise<void>;
}

export const NavbarUserMenu: React.FC<NavbarUserMenuProps> = ({
  user,
  isAuthenticated,
  onLogout,
}) => {
  if (!isAuthenticated || !user) {
    return (
      <div className="flex items-center gap-2">
        <NavLink
          to="/login"
          className="flex items-center gap-1.5 px-3.5 py-2 text-sm font-medium bg-slate-900 dark:bg-indigo-600 hover:bg-slate-800 dark:hover:bg-indigo-500 text-white rounded-lg transition-all shadow-xs"
        >
          <LogIn className="w-4 h-4" />
          <span>Iniciar Sesión</span>
        </NavLink>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <div className="hidden sm:flex flex-col items-end">
        <span className="text-sm font-medium text-slate-800 dark:text-slate-200">{user.name}</span>
        <div className="flex items-center gap-1 mt-0.5">
          {user.roles?.map((role) => (
            <span
              key={role}
              className={`text-[10px] px-1.5 py-0.2 rounded font-medium ${
                role === 'ROLE_ADMIN'
                  ? 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700'
              }`}
            >
              {role.replace('ROLE_', '')}
            </span>
          ))}
        </div>
      </div>

      <div className="w-9 h-9 rounded-full bg-indigo-100 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 font-bold flex items-center justify-center border border-indigo-200 dark:border-indigo-800">
        {user.name.charAt(0).toUpperCase()}
      </div>

      <button
        onClick={() => onLogout()}
        title="Cerrar sesión"
        className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );
};
