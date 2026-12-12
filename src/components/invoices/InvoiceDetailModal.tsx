import React from 'react';
import { Calendar, Edit2, FileText, Hash, Receipt, User } from 'lucide-react';
import type { InvoiceDto } from '../../types';
import {
  computeInvoiceTotal,
  computeItemLineTotal,
  formatCurrency,
  formatInvoiceDate,
} from '../../utils/invoice';
import { ModalShell } from '../ModalShell';
import { InvoiceStatusBadge } from './InvoiceStatusBadge';

interface InvoiceDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  invoice: InvoiceDto | null;
  isAdmin?: boolean;
  onEdit?: (invoice: InvoiceDto) => void;
}

export const InvoiceDetailModal: React.FC<InvoiceDetailModalProps> = ({
  isOpen,
  onClose,
  invoice,
  isAdmin = false,
  onEdit,
}) => {
  if (!invoice) return null;

  const items = invoice.items ?? [];
  const calculatedTotal =
    typeof invoice.total === 'number' ? invoice.total : computeInvoiceTotal(items);

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={`Factura ${invoice.invoiceNumber}`}
      subtitle={`Registro #${invoice.id ?? '-'} · Detalle de facturación`}
      icon={<Receipt className="w-4 h-4" />}
      iconBgClass="bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400"
      maxWidthClass="max-w-2xl"
      scrollable
    >
      <div className="p-6 space-y-5 overflow-y-auto">
        {/* Top Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200/80 dark:border-slate-800">
          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <User className="w-3.5 h-3.5" aria-hidden="true" />
              Cliente
            </span>
            <p className="text-sm font-bold text-slate-900 dark:text-white">
              {invoice.customerName || `Cliente #${invoice.customerId}`}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono">
              ID Cliente: #{invoice.customerId}
            </p>
          </div>

          <div className="space-y-1 sm:text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 inline-flex items-center gap-1">
              <Hash className="w-3.5 h-3.5" aria-hidden="true" />
              Estado Actual
            </span>
            <div>
              <InvoiceStatusBadge status={invoice.status} size="sm" />
            </div>
          </div>

          <div className="space-y-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Fecha de Emisión
            </span>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {formatInvoiceDate(invoice.issuedAt)}
            </p>
          </div>

          <div className="space-y-1 sm:text-right">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 inline-flex items-center gap-1">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              Fecha de Vencimiento
            </span>
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              {invoice.dueAt ? formatInvoiceDate(invoice.dueAt) : 'Sin fecha límite'}
            </p>
          </div>
        </div>

        {/* Description */}
        {invoice.description && (
          <div className="p-3.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500 mb-1">
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Concepto / Descripción</span>
            </div>
            <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {invoice.description}
            </p>
          </div>
        )}

        {/* Line Items Table */}
        <div>
          <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2.5">
            Detalle de Ítems ({items.length})
          </h4>
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-600 dark:text-slate-300 text-[11px] uppercase tracking-wider font-semibold border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th scope="col" className="px-4 py-2.5">
                    Descripción
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Cant.
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Precio Unit.
                  </th>
                  <th scope="col" className="px-4 py-2.5 text-right">
                    Subtotal
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {items.length === 0 ? (
                  <tr>
                    <td
                      colSpan={4}
                      className="px-4 py-6 text-center text-xs text-slate-400 dark:text-slate-500"
                    >
                      Esta factura no tiene ítems registrados.
                    </td>
                  </tr>
                ) : (
                  items.map((item, idx) => {
                    const lineTotal =
                      typeof item.lineTotal === 'number'
                        ? item.lineTotal
                        : computeItemLineTotal(item);
                    return (
                      <tr
                        key={item.id ?? `item-${idx}`}
                        className="text-slate-700 dark:text-slate-300"
                      >
                        <td className="px-4 py-2.5 font-medium text-slate-900 dark:text-slate-100">
                          {item.description}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          {item.quantity}
                        </td>
                        <td className="px-4 py-2.5 text-right font-mono tabular-nums">
                          {formatCurrency(item.unitPrice)}
                        </td>
                        <td className="px-4 py-2.5 text-right font-semibold font-mono tabular-nums text-slate-900 dark:text-white">
                          {formatCurrency(lineTotal)}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
              <tfoot className="bg-slate-50/80 dark:bg-slate-800/40 border-t border-slate-200 dark:border-slate-800">
                <tr>
                  <td
                    colSpan={3}
                    className="px-4 py-3 text-right text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300"
                  >
                    Total General
                  </td>
                  <td className="px-4 py-3 text-right text-base font-extrabold font-mono tabular-nums text-indigo-600 dark:text-indigo-400">
                    {formatCurrency(calculatedTotal)}
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>
      </div>

      {/* Footer Actions */}
      <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-end gap-3 shrink-0">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
        >
          Cerrar
        </button>

        {isAdmin && onEdit && (
          <button
            type="button"
            onClick={() => {
              onClose();
              onEdit(invoice);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
          >
            <Edit2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Editar Factura</span>
          </button>
        )}
      </div>
    </ModalShell>
  );
};
