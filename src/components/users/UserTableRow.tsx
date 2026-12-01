import React from 'react';
import { Edit2, Mail, Trash2 } from 'lucide-react';
import type { UserDto } from '../../types';
import { RoleBadge } from '../RoleBadge';

interface UserTableRowProps {
  user: UserDto;
  isCurrentUser: boolean;
  onEdit?: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
  compact?: boolean;
}

export const UserTableRow: React.FC<UserTableRowProps> = ({
  user,
  isCurrentUser,
  onEdit,
  onDelete,
  compact = false,
}) => {
  const cellPadding = compact ? 'px-4 py-3' : 'px-6 py-4';
  const isUserAdmin = user.roles?.includes('ROLE_ADMIN');

  return (
    <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
      <td className={`${cellPadding} font-mono text-xs text-slate-400 dark:text-slate-500`}>
        #{user.id}
      </td>
      <td className={cellPadding}>
        <div className="flex items-center gap-2">
          <span className={`${compact ? 'font-medium' : 'font-semibold'} text-slate-900 dark:text-slate-100`}>
            {user.name}
          </span>
          {!compact && isCurrentUser && (
            <span className="text-[10px] px-2 py-0.5 bg-emerald-100 dark:bg-emerald-950 text-emerald-800 dark:text-emerald-300 rounded-full font-bold border border-emerald-200 dark:border-emerald-800">
              Tu Sesión
            </span>
          )}
        </div>
      </td>
      <td className={cellPadding}>
        {compact ? (
          <span className="text-xs text-slate-600 dark:text-slate-300">{user.email}</span>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span>{user.email}</span>
          </div>
        )}
      </td>
      <td className={cellPadding}>
        <div className="flex items-center gap-1.5 flex-wrap">
          {compact ? (
            user.roles?.map((r) => <RoleBadge key={r} role={r} />)
          ) : isUserAdmin ? (
            <RoleBadge role="ROLE_ADMIN" label="ADMINISTRADOR" showIcon pill />
          ) : (
            <RoleBadge role="ROLE_USER" label="USUARIO COMÚN" showIcon pill />
          )}
        </div>
      </td>
      <td className={`${cellPadding} text-right`}>
        <div className="flex items-center justify-end gap-1.5">
          {onEdit && (
            <button
              onClick={() => onEdit(user)}
              title="Modificar usuario y roles"
              className="p-1.5 text-slate-500 hover:text-amber-700 dark:text-slate-400 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded-lg transition-colors"
            >
              <Edit2 className="w-4 h-4" />
            </button>
          )}
          <button
            onClick={() => onDelete(user)}
            disabled={isCurrentUser}
            title={isCurrentUser ? 'No puedes eliminarte a ti mismo' : 'Eliminar usuario'}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors disabled:opacity-20 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </td>
    </tr>
  );
};
