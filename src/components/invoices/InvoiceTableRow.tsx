import React, { memo } from 'react';
import { Calendar, Edit2, Eye, Trash2, User } from 'lucide-react';
import type { InvoiceDto } from '../../types';
import { formatCurrency, formatInvoiceDate } from '../../utils/invoice';
import { InvoiceStatusBadge } from './InvoiceStatusBadge';

interface InvoiceTableRowProps {
  invoice: InvoiceDto;
  isAdmin: boolean;
  onView: (invoice: InvoiceDto) => void;
  onEdit?: (invoice: InvoiceDto) => void;
  onDelete: (invoice: InvoiceDto) => void;
  compact?: boolean;
}

export const InvoiceTableRow: React.FC<InvoiceTableRowProps> = memo(
  ({ invoice, isAdmin, onView, onEdit, onDelete, compact = false }) => {
    const cellPadding = compact ? 'px-4 py-3' : 'px-6 py-4';
    const itemCount = invoice.items?.length ?? 0;

    return (
      <tr className="hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-colors">
        <td className={`${cellPadding} whitespace-nowrap`}>
          <button
            type="button"
            onClick={() => onView(invoice)}
            className="text-left group focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 rounded-lg cursor-pointer"
          >
            <div className="font-mono font-semibold text-xs sm:text-sm text-indigo-600 dark:text-indigo-400 group-hover:underline">
              {invoice.invoiceNumber}
            </div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500 tabular-nums">
              #{invoice.id} &middot; {itemCount} {itemCount === 1 ? 'ítem' : 'ítems'}
            </div>
          </button>
        </td>

        <td className={cellPadding}>
          <div className="flex items-center gap-1.5 text-slate-900 dark:text-slate-100 font-medium text-xs sm:text-sm">
            <User className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-[180px]">
              {invoice.customerName || `Cliente #${invoice.customerId}`}
            </span>
          </div>
          {!compact && invoice.description && (
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate max-w-[240px] mt-0.5">
              {invoice.description}
            </p>
          )}
        </td>

        <td className={`${cellPadding} whitespace-nowrap`}>
          <InvoiceStatusBadge status={invoice.status} />
        </td>

        {!compact && (
          <td className={`${cellPadding} whitespace-nowrap`}>
            <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
              <Calendar className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" aria-hidden="true" />
              <span>{formatInvoiceDate(invoice.issuedAt)}</span>
            </div>
            {invoice.dueAt && (
              <div className="text-[11px] text-slate-400 dark:text-slate-500 mt-0.5">
                Vence: {formatInvoiceDate(invoice.dueAt)}
              </div>
            )}
          </td>
        )}

        <td className={`${cellPadding} whitespace-nowrap text-right font-semibold font-mono tabular-nums text-slate-900 dark:text-white`}>
          {formatCurrency(invoice.total)}
        </td>

        <td className={`${cellPadding} text-right whitespace-nowrap`}>
          <div className="flex items-center justify-end gap-1.5">
            <button
              type="button"
              onClick={() => onView(invoice)}
              aria-label={`Ver detalle de factura ${invoice.invoiceNumber}`}
              title="Ver detalle"
              className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
            >
              <Eye className="w-4 h-4" aria-hidden="true" />
            </button>

            {isAdmin && onEdit && (
              <button
                type="button"
                onClick={() => onEdit(invoice)}
                aria-label={`Editar factura ${invoice.invoiceNumber}`}
                title="Editar factura"
                className="p-1.5 text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
              >
                <Edit2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}

            {isAdmin && (
              <button
                type="button"
                onClick={() => onDelete(invoice)}
                aria-label={`Eliminar factura ${invoice.invoiceNumber}`}
                title={compact ? 'Eliminar factura (ROLE_ADMIN)' : 'Eliminar factura'}
                className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </td>
      </tr>
    );
  }
);
