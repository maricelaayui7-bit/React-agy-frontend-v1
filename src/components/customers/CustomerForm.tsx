import React, { useState } from 'react';
import { Save } from 'lucide-react';
import type { CustomerDto } from '../../types';
import { customerSchema } from '../../schemas/customer.schema';
import { validateWithSchema } from '../../schemas/validation';
import { FormField } from '../FormField';
import { AlertBanner } from '../AlertBanner';

interface CustomerFormProps {
  initialData?: CustomerDto | null;
  onSave: (customer: CustomerDto) => Promise<void>;
  onCancel: () => void;
}

export const CustomerForm: React.FC<CustomerFormProps> = ({
  initialData,
  onSave,
  onCancel,
}) => {
  const [formData, setFormData] = useState<CustomerDto>(() =>
    initialData ?? { name: '', lastname: '', email: '', phone: '' }
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = !!initialData?.id;

  const handleFieldChange = (field: keyof CustomerDto, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateWithSchema(customerSchema, formData);
    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setApiError(null);
    try {
      await onSave(validation.data);
      onCancel();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Error al guardar el cliente');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
      {apiError && (
        <AlertBanner variant="error" compact>
          {apiError}
        </AlertBanner>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <FormField
          label="Nombre *"
          name="name"
          autoComplete="given-name"
          placeholder="Ej. Juan"
          value={formData.name}
          onChange={(val) => handleFieldChange('name', val)}
          error={errors.name}
        />

        <FormField
          label="Apellido *"
          name="lastname"
          autoComplete="family-name"
          placeholder="Ej. Pérez"
          value={formData.lastname}
          onChange={(val) => handleFieldChange('lastname', val)}
          error={errors.lastname}
        />
      </div>

      <FormField
        label="Correo Electrónico *"
        name="email"
        type="email"
        autoComplete="email"
        placeholder="juan.perez@example.com"
        value={formData.email}
        onChange={(val) => handleFieldChange('email', val)}
        error={errors.email}
      />

      <FormField
        label="Teléfono (opcional)"
        name="phone"
        type="tel"
        autoComplete="tel"
        placeholder="555-0123"
        value={formData.phone || ''}
        onChange={(val) => handleFieldChange('phone', val)}
        error={errors.phone}
      />

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{submitting ? 'Guardando…' : isEditing ? 'Guardar Cambios' : 'Crear Cliente'}</span>
        </button>
      </div>
    </form>
  );
};
