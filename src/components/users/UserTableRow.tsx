import React, { memo } from 'react';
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

export const UserTableRow: React.FC<UserTableRowProps> = memo(({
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
      <td className={`${cellPadding} font-mono tabular-nums text-xs text-slate-400 dark:text-slate-500`}>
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
            <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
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
              type="button"
              onClick={() => onEdit(user)}
              aria-label={`Editar usuario ${user.name}`}
              title="Modificar usuario y roles"
              className="p-1.5 text-slate-500 hover:text-amber-700 dark:text-slate-400 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/50 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors cursor-pointer"
            >
              <Edit2 className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
          <button
            type="button"
            onClick={() => onDelete(user)}
            disabled={isCurrentUser}
            aria-label={
              isCurrentUser ? 'No puedes eliminarte a ti mismo' : `Eliminar usuario ${user.name}`
            }
            title={isCurrentUser ? 'No puedes eliminarte a ti mismo' : 'Eliminar usuario'}
            className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
          >
            <Trash2 className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </td>
    </tr>
  );
});
