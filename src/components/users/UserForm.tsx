import React, { useState } from 'react';
import { Save } from 'lucide-react';
import type { UserDto } from '../../types';
import { createUserSchema, updateUserSchema } from '../../schemas/user.schema';
import { validateWithSchema } from '../../schemas/validation';
import { FormField } from '../FormField';
import { AlertBanner } from '../AlertBanner';
import { RoleSelector, type RolePreset } from './RoleSelector';

interface UserFormProps {
  initialData?: UserDto | null;
  onSave: (user: UserDto) => Promise<void>;
  onCancel: () => void;
}

function resolveInitialPreset(roles: string[]): RolePreset {
  if (roles.includes('ROLE_ADMIN') && roles.includes('ROLE_USER')) {
    return 'admin';
  }
  if (roles.length === 1 && roles[0] === 'ROLE_USER') {
    return 'standard';
  }
  return 'custom';
}

export const UserForm: React.FC<UserFormProps> = ({
  initialData,
  onSave,
  onCancel,
}) => {
  const initialRoles = initialData?.roles?.length ? initialData.roles : ['ROLE_USER'];

  const [name, setName] = useState(initialData?.name || '');
  const [email, setEmail] = useState(initialData?.email || '');
  const [password, setPassword] = useState('');
  const [roles, setRoles] = useState<string[]>(initialRoles);
  const [preset, setPreset] = useState<RolePreset>(() => resolveInitialPreset(initialRoles));

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const isEditing = !!initialData?.id;

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handlePresetChange = (selected: RolePreset) => {
    setPreset(selected);
    if (selected === 'standard') {
      setRoles(['ROLE_USER']);
    } else if (selected === 'admin') {
      setRoles(['ROLE_ADMIN', 'ROLE_USER']);
    }
    clearFieldError('roles');
  };

  const handleToggleRole = (role: string) => {
    setPreset('custom');
    if (roles.includes(role)) {
      if (roles.length === 1) return;
      setRoles(roles.filter((r) => r !== role));
    } else {
      setRoles([...roles, role]);
    }
    clearFieldError('roles');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const schema = isEditing ? updateUserSchema : createUserSchema;
    const validation = validateWithSchema(schema, {
      ...(initialData?.id ? { id: initialData.id } : {}),
      name,
      email,
      password,
      roles: isEditing ? roles : ['ROLE_USER'],
    });

    if (!validation.success) {
      setErrors(validation.errors);
      return;
    }

    setErrors({});
    setSubmitting(true);
    setApiError(null);

    const payload: UserDto = {
      ...(initialData?.id ? { id: initialData.id } : {}),
      name: validation.data.name,
      email: validation.data.email,
      roles: isEditing ? validation.data.roles : ['ROLE_USER'],
      ...(validation.data.password ? { password: validation.data.password } : {}),
    };

    try {
      await onSave(payload);
      onCancel();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Error al guardar usuario');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4 overflow-y-auto">
      {apiError && (
        <AlertBanner variant="error" compact>
          {apiError}
        </AlertBanner>
      )}

      <FormField
        label="Nombre Completo *"
        name="name"
        autoComplete="off"
        placeholder="Ej. Roberto Guzmán"
        value={name}
        onChange={(val) => {
          setName(val);
          clearFieldError('name');
        }}
        error={errors.name}
        accent="amber"
      />

      <FormField
        label="Correo Electrónico *"
        name="email"
        type="email"
        autoComplete="off"
        placeholder="roberto.guzman@example.com"
        value={email}
        onChange={(val) => {
          setEmail(val);
          clearFieldError('email');
        }}
        error={errors.email}
        accent="amber"
      />

      <FormField
        label={isEditing ? 'Nueva Contraseña (opcional)' : 'Contraseña de Acceso *'}
        name="password"
        type="password"
        autoComplete="new-password"
        placeholder={isEditing ? 'Dejar en blanco para conservar actual' : 'Mínimo 6 caracteres'}
        value={password}
        onChange={(val) => {
          setPassword(val);
          clearFieldError('password');
        }}
        error={errors.password}
        helperText={
          isEditing
            ? 'Déjalo vacío si no deseas modificar la contraseña existente.'
            : 'El backend de Spring Boot la cifrará con BCrypt antes de almacenarla.'
        }
        accent="amber"
      />

      {isEditing && (
        <RoleSelector
          roles={roles}
          preset={preset}
          onSelectPreset={handlePresetChange}
          onToggleRole={handleToggleRole}
          error={errors.roles}
        />
      )}

      <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 dark:border-slate-800">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{submitting ? 'Guardando…' : isEditing ? 'Guardar Cambios' : 'Crear Usuario'}</span>
        </button>
      </div>
    </form>
  );
};
