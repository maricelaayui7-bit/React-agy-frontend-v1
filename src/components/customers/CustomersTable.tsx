import React from 'react';
import type { CustomerDto } from '../../types';
import { DataTable, type TableColumn } from '../DataTable';
import { CustomerTableRow } from './CustomerTableRow';

interface CustomersTableProps {
  customers: CustomerDto[];
  loading: boolean;
  isAuthenticated: boolean;
  isAdmin: boolean;
  onViewInvoices?: (customer: CustomerDto) => void;
  onEdit?: (customer: CustomerDto) => void;
  onDelete: (customer: CustomerDto) => void;
  compact?: boolean;
  bordered?: boolean;
}

export const CustomersTable: React.FC<CustomersTableProps> = ({
  customers,
  loading,
  isAuthenticated,
  isAdmin,
  onViewInvoices,
  onEdit,
  onDelete,
  compact = false,
  bordered = false,
}) => {
  const columns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: compact ? 'Nombre Completo' : 'Cliente' },
    { key: 'email', label: compact ? 'Email' : 'Contacto' },
    { key: 'phone', label: 'Teléfono' },
    ...(isAdmin || onViewInvoices ? [{ key: 'actions', label: 'Acciones', align: 'right' as const }] : []),
  ];

  const emptyMessage = isAuthenticated
    ? compact
      ? 'No se encontraron clientes.'
      : 'No se encontraron clientes coincidentes.'
    : compact
    ? 'Inicia sesión para visualizar clientes.'
    : 'Debes iniciar sesión para consultar los clientes.';

  return (
    <DataTable
      columns={columns}
      loading={loading}
      isEmpty={customers.length === 0}
      loadingMessage={compact ? 'Cargando clientes desde Spring Boot...' : 'Cargando clientes de Spring Boot...'}
      emptyMessage={emptyMessage}
      compact={compact}
      bordered={bordered}
    >
      {customers.map((customer) => (
        <CustomerTableRow
          key={customer.id}
          customer={customer}
          isAdmin={isAdmin}
          onViewInvoices={onViewInvoices}
          onEdit={onEdit}
          onDelete={onDelete}
          compact={compact}
        />
      ))}
    </DataTable>
  );
};
