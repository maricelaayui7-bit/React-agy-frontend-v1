import React from 'react';
import { Edit2, Mail, Phone, Trash2 } from 'lucide-react';
import type { CustomerDto } from '../../types';

interface CustomerTableRowProps {
  customer: CustomerDto;
  isAdmin: boolean;
  onEdit?: (customer: CustomerDto) => void;
  onDelete: (customer: CustomerDto) => void;
  compact?: boolean;
}

export const CustomerTableRow: React.FC<CustomerTableRowProps> = ({
  customer,
  isAdmin,
  onEdit,
  onDelete,
  compact = false,
}) => {
  const cellPadding = compact ? 'px-4 py-3' : 'px-6 py-4';

  return (
    <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
      <td className={`${cellPadding} font-mono text-xs text-slate-400 dark:text-slate-500`}>
        #{customer.id}
      </td>
      <td className={`${cellPadding} ${compact ? 'font-medium' : 'font-semibold'} text-slate-900 dark:text-slate-100`}>
        {customer.name} {customer.lastname}
      </td>
      <td className={cellPadding}>
        {compact ? (
          <span className="text-xs text-slate-600 dark:text-slate-300">{customer.email}</span>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Mail className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span>{customer.email}</span>
          </div>
        )}
      </td>
      <td className={cellPadding}>
        {compact ? (
          <span className="text-xs text-slate-500 dark:text-slate-400">{customer.phone || '-'}</span>
        ) : customer.phone ? (
          <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
            <Phone className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
            <span>{customer.phone}</span>
          </div>
        ) : (
          <span className="text-xs text-slate-400 dark:text-slate-500 italic">No registrado</span>
        )}
      </td>
      {isAdmin && (
        <td className={`${cellPadding} text-right`}>
          <div className="flex items-center justify-end gap-1.5">
            {onEdit && (
              <button
                onClick={() => onEdit(customer)}
                title="Editar cliente"
                className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg transition-colors"
              >
                <Edit2 className="w-4 h-4" />
              </button>
            )}
            <button
              onClick={() => onDelete(customer)}
              title={compact ? 'Eliminar cliente (ROLE_ADMIN)' : 'Eliminar cliente'}
              className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>
        </td>
      )}
    </tr>
  );
};
