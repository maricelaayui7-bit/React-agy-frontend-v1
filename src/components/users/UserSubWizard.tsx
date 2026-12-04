import React, { useState } from 'react';
import { Send, Sparkles } from 'lucide-react';
import type { UserDto } from '../../types';
import {
  createUserSchema,
  userAccountStepSchema,
  userPasswordStepSchema,
} from '../../schemas/user.schema';
import { validateWithSchema } from '../../schemas/validation';
import { FormField } from '../FormField';

interface UserSubWizardProps {
  onSubmitUser: (data: UserDto) => Promise<void>;
}

export const UserSubWizard: React.FC<UserSubWizardProps> = ({ onSubmitUser }) => {
  const [subStep, setSubStep] = useState<1 | 2>(1);
  const [formData, setFormData] = useState<UserDto>({
    name: '',
    email: '',
    password: '',
    roles: ['ROLE_USER'],
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);

  const handleFieldChange = (field: 'name' | 'email' | 'password', value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (fieldErrors[field]) {
      setFieldErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleNextStep1 = () => {
    const validation = validateWithSchema(userAccountStepSchema, formData);
    if (!validation.success) {
      setFieldErrors(validation.errors);
      return;
    }
    setFieldErrors({});
    setSubStep(2);
  };

  const handleSubmit = async () => {
    const passwordValidation = validateWithSchema(userPasswordStepSchema, formData);
    if (!passwordValidation.success) {
      setFieldErrors(passwordValidation.errors);
      return;
    }

    const fullValidation = validateWithSchema(createUserSchema, {
      ...formData,
      roles: ['ROLE_USER'],
    });
    if (!fullValidation.success) {
      setFieldErrors(fullValidation.errors);
      return;
    }

    setSubmitting(true);
    try {
      await onSubmitUser({
        ...fullValidation.data,
        roles: ['ROLE_USER'],
      });
      setSubStep(1);
      setFormData({ name: '', email: '', password: '', roles: ['ROLE_USER'] });
      setFieldErrors({});
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mt-6 p-5 sm:p-6 rounded-2xl bg-amber-50/60 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 animate-fadeIn">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4 pb-3 border-b border-amber-200/60 dark:border-amber-800/60">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0" aria-hidden="true" />
          <h3 className="font-bold text-slate-900 dark:text-white text-base">Asistente de Registro de Usuario</h3>
        </div>
        <div className="flex flex-wrap items-center gap-1.5 text-xs font-semibold">
          <span className={`px-2 py-0.5 rounded ${subStep === 1 ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>1. Cuenta</span>
          <span aria-hidden="true">&rarr;</span>
          <span className={`px-2 py-0.5 rounded ${subStep === 2 ? 'bg-amber-600 text-white' : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'}`}>2. Contraseña</span>
        </div>
      </div>

      {subStep === 1 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Ingresa el nombre del usuario y su correo institucional. Se asignará el rol estándar <code>ROLE_USER</code> por defecto.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              label="Nombre Completo *"
              name="name"
              autoComplete="off"
              placeholder="Ej. Lucas Silva"
              value={formData.name}
              onChange={(val) => handleFieldChange('name', val)}
              error={fieldErrors.name}
              accent="amber"
            />
            <FormField
              label="Email *"
              name="email"
              type="email"
              autoComplete="off"
              placeholder="lucas.silva@example.com"
              value={formData.email}
              onChange={(val) => handleFieldChange('email', val)}
              error={fieldErrors.email}
              accent="amber"
            />
          </div>

          <div className="flex justify-end pt-3">
            <button
              type="button"
              onClick={handleNextStep1}
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
            >
              Siguiente: Credenciales &rarr;
            </button>
          </div>
        </div>
      )}

      {subStep === 2 && (
        <div className="space-y-4">
          <p className="text-xs text-slate-600 dark:text-slate-400">
            Establece la contraseña (mínimo 6 caracteres). El backend la cifrará con <code>BCryptPasswordEncoder</code> antes de persistirla en la base de datos H2 con el rol <code>ROLE_USER</code>.
          </p>
          <FormField
            label="Contraseña *"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="Mínimo 6 caracteres"
            value={formData.password || ''}
            onChange={(val) => handleFieldChange('password', val)}
            error={fieldErrors.password}
            accent="amber"
            className="max-w-sm"
          />

          <div className="flex justify-between items-center pt-3">
            <button
              type="button"
              onClick={() => setSubStep(1)}
              className="px-3 py-1.5 text-xs text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800 rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
            >
              &larr; Volver
            </button>
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{submitting ? 'Creando Usuario…' : 'Crear Usuario en Spring Boot'}</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
