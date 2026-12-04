import React, { useState } from 'react';
import { Mail, KeyRound, ArrowRight } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '../../schemas/auth.schema';
import { validateWithSchema } from '../../schemas/validation';
import { FormField } from '../FormField';

interface LoginFormProps {
  onSubmitCredentials: (credentials: LoginFormValues) => Promise<void>;
  loading: boolean;
  layout?: 'stacked' | 'inline';
  resetOnSuccess?: boolean;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmitCredentials,
  loading,
  layout = 'stacked',
  resetOnSuccess = false,
}) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateWithSchema(loginSchema, { email, password });
    if (!validation.success) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    try {
      await onSubmitCredentials(validation.data);
      if (resetOnSuccess) {
        setEmail('');
        setPassword('');
      }
    } catch {
      // Error state is handled by caller/store
    }
  };

  const isInline = layout === 'inline';

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
  };

  const handlePasswordChange = (value: string) => {
    setPassword(value);
    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={isInline ? 'grid grid-cols-1 sm:grid-cols-3 gap-3 items-start' : 'space-y-4'}
    >
      <FormField
        label="Correo Electrónico"
        hideLabel={isInline}
        name="email"
        type="email"
        icon={isInline ? undefined : Mail}
        placeholder={isInline ? 'correo@ejemplo.com' : 'admin@example.com'}
        autoComplete="email"
        value={email}
        onChange={handleEmailChange}
        error={fieldErrors.email}
      />

      <FormField
        label="Contraseña"
        hideLabel={isInline}
        name="password"
        type="password"
        icon={isInline ? undefined : KeyRound}
        placeholder={isInline ? 'Contraseña' : 'admin123'}
        autoComplete="current-password"
        value={password}
        onChange={handlePasswordChange}
        error={fieldErrors.password}
      />

      <button
        type="submit"
        disabled={loading}
        className={
          isInline
            ? 'py-2 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer'
            : 'w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 flex items-center justify-center gap-2 cursor-pointer'
        }
      >
        <span>{loading ? (isInline ? 'Verificando…' : 'Autenticando…') : 'Iniciar Sesión'}</span>
        {!isInline && <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
      </button>
    </form>
  );
};
