import React from 'react';
import { Save, UserPlus } from 'lucide-react';
import type { UserDto } from '../../types';
import { ModalShell } from '../ModalShell';
import { UserForm } from './UserForm';

interface UserModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (user: UserDto) => Promise<void>;
  initialData?: UserDto | null;
}

export const UserModal: React.FC<UserModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
}) => {
  const isEditing = !!initialData?.id;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? 'Modificar Usuario' : 'Crear Nuevo Usuario'}
      subtitle={
        isEditing
          ? `Editando datos y roles de #${initialData?.id} (${initialData?.email})`
          : 'Registra un nuevo usuario con el rol estándar (ROLE_USER)'
      }
      icon={isEditing ? <Save className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
      iconBgClass="bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-400 font-bold"
      scrollable
    >
      <UserForm
        key={initialData?.id ?? 'new'}
        initialData={initialData}
        onSave={onSave}
        onCancel={onClose}
      />
    </ModalShell>
  );
};
