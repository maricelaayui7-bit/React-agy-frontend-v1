import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import type { CustomerDto } from '../../types';
import {
  customerSchema,
  customerNameStepSchema,
  customerContactStepSchema,
} from '../../schemas/customer.schema';
import { validateWithSchema } from '../../schemas/validation';
import { FormField } from '../FormField';

interface CustomerSubWizardProps {
  onSubmitCustomer: (data: Omit<CustomerDto, 'id'>) => Promise<void>;
}

export const CustomerSubWizard: React.FC<CustomerSubWizardProps> = ({ onSubmitCustomer }) => {
  const [subStep, setSubStep] = useState<1 | 2 | 3>(1);
  const [formData, setFormData] = useState<Omit<CustomerDto, 'id'>>({
    name: '',
    lastname: '',
    email: '',
    phone: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleFieldChange = (field: keyof Omit<CustomerDto, 'id'>, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleNextStep1 = () => {
    const validation = validateWithSchema(customerNameStepSchema, formData);
    if (!validation.success) {
      setFieldErrors(validation.errors);
      return;
    }
    setFieldErrors({});
    setSubStep(2);
  };

  const handleNextStep2 = () => {
    const validation = validateWithSchema(customerContactStepSchema, formData);
    if (!validation.success) {
      setFieldErrors(validation.errors);
      return;
    }
    setFieldErrors({});
    setSubStep(3);
  };

  const handleSubmit = async () => {
    const validation = validateWithSchema(customerSchema, formData);
    if (!validation.success) {
      setFieldErrors(validation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitCustomer(validation.data);
      setSubStep(1);
      setFormData({ name: '', lastname: '', email: '', phone: '' });
      setFieldErrors({});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-indigo-50/60 dark:bg-indigo-950/40 border-2 border-indigo-200 dark:border-indigo-800 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-indigo-200/60 dark:border-indigo-800/60">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Asistente de Registro de Cliente</h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className={`px-2 py-0.5 rounded ${subStep === 1 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>1. Nombres</span>
          <span aria-hidden="true">&rarr;</span>
          <span className={`px-2 py-0.5 rounded ${subStep === 2 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>2. Contacto</span>
          <span aria-hidden="true">&rarr;</span>
          <span className={`px-2 py-0.5 rounded ${subStep === 3 ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>3. Confirmar</span>
        </div>
      </div>

      {subStep === 1 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Ingresa el nombre y apellido del cliente (validación Zod & Jakarta: mínimo 2 caracteres).
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Nombre *"
              name="name"
              autoComplete="given-name"
              placeholder="Ej. Roberto"
              value={formData.name}
              onChange={(val) => handleFieldChange('name', val)}
              error={fieldErrors.name}
            />
            <FormField
              label="Apellido *"
              name="lastname"
              autoComplete="family-name"
              placeholder="Ej. Morales"
              value={formData.lastname}
              onChange={(val) => handleFieldChange('lastname', val)}
              error={fieldErrors.lastname}
            />
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={handleNextStep1}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
            >
              Siguiente: Datos de Contacto &rarr;
            </button>
          </div>
        </div>
      )}

      {subStep === 2 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Ingresa el correo electrónico (único en la base de datos) y el teléfono opcional.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Email *"
              name="email"
              type="email"
              autoComplete="email"
              placeholder="roberto.morales@example.com"
              value={formData.email}
              onChange={(val) => handleFieldChange('email', val)}
              error={fieldErrors.email}
            />
            <FormField
              label="Teléfono (opcional)"
              name="phone"
              type="tel"
              autoComplete="tel"
              placeholder="555-0199"
              value={formData.phone || ''}
              onChange={(val) => handleFieldChange('phone', val)}
              error={fieldErrors.phone}
            />
          </div>

          <div className="flex justify-between pt-3">
            <button
              type="button"
              onClick={() => setSubStep(1)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
            >
              &larr; Volver
            </button>
            <button
              type="button"
              onClick={handleNextStep2}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
            >
              Siguiente: Revisar Payload JSON &rarr;
            </button>
          </div>
        </div>
      )}

      {subStep === 3 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Verifica el objeto JSON que será enviado a <code>POST /api/customers</code>:
          </p>
          <pre className="p-3.5 rounded-xl bg-slate-900 dark:bg-slate-950 text-indigo-300 font-mono text-xs overflow-x-auto border border-slate-800">
            {JSON.stringify(formData, null, 2)}
          </pre>

          <div className="flex justify-between items-center pt-3">
            <button
              type="button"
              onClick={() => setSubStep(2)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
            >
              &larr; Volver a editar
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{submitting ? 'Enviando a Spring Boot…' : 'Crear Cliente en Spring Boot'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
