import React from 'react';
import type { InvoiceDto } from '../../types';
import { DataTable, type TableColumn } from '../DataTable';
import { InvoiceTableRow } from './InvoiceTableRow';

interface InvoicesTableProps {
  invoices: InvoiceDto[];
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  onView: (invoice: InvoiceDto) => void;
  onEdit?: (invoice: InvoiceDto) => void;
  onDelete: (invoice: InvoiceDto) => void;
  compact?: boolean;
  bordered?: boolean;
}

export const InvoicesTable: React.FC<InvoicesTableProps> = ({
  invoices,
  loading,
  isAuthenticated,
  isAdmin,
  onView,
  onEdit,
  onDelete,
  compact = false,
  bordered = false,
}) => {
  const columns: TableColumn[] = [
    { key: 'invoiceNumber', label: 'Factura' },
    { key: 'customer', label: compact ? 'Cliente' : 'Cliente y Descripción' },
    { key: 'status', label: 'Estado' },
    ...(!compact ? [{ key: 'dates', label: 'Emisión / Vencimiento' }] : []),
    { key: 'total', label: 'Total', align: 'right' },
    { key: 'actions', label: 'Acciones', align: 'right' },
  ];

  const emptyMessage = isAuthenticated
    ? compact
      ? 'No se encontraron facturas.'
      : 'No se encontraron facturas coincidentes.'
    : compact
    ? 'Inicia sesión para visualizar facturas.'
    : 'Debes iniciar sesión para consultar las facturas.';

  return (
    <DataTable
      columns={columns}
      loading={loading}
      isEmpty={invoices.length === 0}
      loadingMessage={
        compact ? 'Cargando facturas desde Spring Boot...' : 'Cargando facturas de Spring Boot...'
      }
      emptyMessage={emptyMessage}
      compact={compact}
      bordered={bordered}
    >
      {invoices.map((invoice) => (
        <InvoiceTableRow
          key={invoice.id ?? invoice.invoiceNumber}
          invoice={invoice}
          isAdmin={isAdmin}
          onView={onView}
          onEdit={onEdit}
          onDelete={onDelete}
          compact={compact}
        />
      ))}
    </DataTable>
  );
};
