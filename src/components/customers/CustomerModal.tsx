import React from 'react';
import { Save, UserPlus } from 'lucide-react';
import type { CustomerDto } from '../../types';
import { ModalShell } from '../ModalShell';
import { CustomerForm } from './CustomerForm';

interface CustomerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (customer: CustomerDto) => Promise<void>;
  initialData?: CustomerDto | null;
}

export const CustomerModal: React.FC<CustomerModalProps> = ({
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
      title={isEditing ? 'Editar Cliente' : 'Nuevo Cliente'}
      subtitle={isEditing ? `Modificando ID #${initialData?.id}` : 'Registro validado con Zod & Spring Validation'}
      icon={isEditing ? <Save className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
      iconBgClass="bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400"
    >
      <CustomerForm
        key={initialData?.id ?? 'new'}
        initialData={initialData}
        onSave={onSave}
        onCancel={onClose}
      />
    </ModalShell>
  );
};
