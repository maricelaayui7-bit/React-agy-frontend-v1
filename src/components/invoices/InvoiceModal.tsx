import React from 'react';
import { FilePlus2, Save } from 'lucide-react';
import type { CustomerDto, InvoiceDto } from '../../types';
import type { InvoicePayload } from '../../api/invoice.api';
import { ModalShell } from '../ModalShell';
import { InvoiceForm } from './InvoiceForm';

interface InvoiceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (payload: InvoicePayload) => Promise<void>;
  initialData?: InvoiceDto | null;
  customers: CustomerDto[];
  defaultCustomerId?: number | null;
}

export const InvoiceModal: React.FC<InvoiceModalProps> = ({
  isOpen,
  onClose,
  onSave,
  initialData,
  customers,
  defaultCustomerId,
}) => {
  const isEditing = !!initialData?.id;

  return (
    <ModalShell
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? `Editar Factura ${initialData?.invoiceNumber}` : 'Nueva Factura'}
      subtitle={
        isEditing
          ? `Modificando registro #${initialData?.id}`
          : 'Emisión validada con Zod & Jakarta Bean Validation'
      }
      icon={isEditing ? <Save className="w-4 h-4" /> : <FilePlus2 className="w-4 h-4" />}
      iconBgClass="bg-indigo-100 dark:bg-indigo-950/80 text-indigo-700 dark:text-indigo-400"
      maxWidthClass="max-w-3xl"
      scrollable
    >
      <InvoiceForm
        key={initialData?.id ?? `new-${defaultCustomerId ?? 'all'}`}
        initialData={initialData}
        customers={customers}
        defaultCustomerId={defaultCustomerId}
        onSave={onSave}
        onCancel={onClose}
      />
    </ModalShell>
  );
};
