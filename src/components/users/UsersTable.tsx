import React from 'react';
import type { UserDto } from '../../types';
import { DataTable, type TableColumn } from '../DataTable';
import { UserTableRow } from './UserTableRow';

interface UsersTableProps {
  users: UserDto[];
  currentUserId?: number | null;
  loading: boolean;
  onEdit?: (user: UserDto) => void;
  onDelete: (user: UserDto) => void;
  compact?: boolean;
  bordered?: boolean;
}

export const UsersTable: React.FC<UsersTableProps> = ({
  users,
  currentUserId,
  loading,
  onEdit,
  onDelete,
  compact = false,
  bordered = false,
}) => {
  const columns: TableColumn[] = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: compact ? 'Nombre' : 'Usuario' },
    { key: 'email', label: compact ? 'Email' : 'Correo' },
    { key: 'roles', label: compact ? 'Roles' : 'Rol y Permisos' },
    { key: 'actions', label: 'Acciones', align: 'right' },
  ];

  return (
    <DataTable
      columns={columns}
      loading={loading}
      isEmpty={users.length === 0}
      loadingMessage="Cargando usuarios desde Spring Boot..."
      emptyMessage={compact ? 'No se encontraron usuarios registrados.' : 'No se encontraron usuarios coincidentes.'}
      spinnerColorClass="text-amber-600 dark:text-amber-400"
      compact={compact}
      bordered={bordered}
    >
      {users.map((u) => (
        <UserTableRow
          key={u.id}
          user={u}
          isCurrentUser={currentUserId === u.id}
          onEdit={onEdit}
          onDelete={onDelete}
          compact={compact}
        />
      ))}
    </DataTable>
  );
};
