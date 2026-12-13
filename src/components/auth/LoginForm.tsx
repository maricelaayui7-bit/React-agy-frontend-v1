import React, { useState } from 'react';
import { Mail, Lock, ArrowRight, Eye, EyeOff, LogIn } from 'lucide-react';
import { loginSchema, type LoginFormValues } from '../../schemas/auth.schema';
import { validateWithSchema } from '../../schemas/validation';
import { FormField } from '../FormField';

interface LoginFormProps {
  onSubmitCredentials: (credentials: LoginFormValues) => Promise<void>;
  loading: boolean;
  layout?: 'stacked' | 'inline';
  variant?: 'default' | 'modern';
  resetOnSuccess?: boolean;
  email?: string;
  password?: string;
  onEmailChange?: (value: string) => void;
  onPasswordChange?: (value: string) => void;
  submitLabel?: string;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  onSubmitCredentials,
  loading,
  layout = 'stacked',
  variant = 'default',
  resetOnSuccess = false,
  email: controlledEmail,
  password: controlledPassword,
  onEmailChange,
  onPasswordChange,
  submitLabel,
}) => {
  const [internalEmail, setInternalEmail] = useState('');
  const [internalPassword, setInternalPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const email = controlledEmail !== undefined ? controlledEmail : internalEmail;
  const password = controlledPassword !== undefined ? controlledPassword : internalPassword;

  const updateEmail = (value: string) => {
    if (onEmailChange) {
      onEmailChange(value);
    } else {
      setInternalEmail(value);
    }
    if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
  };

  const updatePassword = (value: string) => {
    if (onPasswordChange) {
      onPasswordChange(value);
    } else {
      setInternalPassword(value);
    }
    if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
  };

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
        updateEmail('');
        updatePassword('');
      }
    } catch {
      // Error state is handled by caller/store
    }
  };

  const isInline = layout === 'inline';
  const isModern = variant === 'modern';

  const modernLabelClass = isModern
    ? 'uppercase tracking-wider text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-2'
    : '';
  const modernInputClass = isModern
    ? 'py-2.5 bg-slate-50 dark:bg-[#16192b] border-slate-200 dark:border-slate-800/90'
    : '';

  const buttonText =
    loading
      ? isInline
        ? 'Verificando…'
        : 'Autenticando…'
      : (submitLabel ?? 'Iniciar Sesión');

  const passwordToggle = (
    <button
      type="button"
      onClick={() => setShowPassword((prev) => !prev)}
      aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'}
      className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
    >
      {showPassword ? (
        <EyeOff className="w-4 h-4" aria-hidden="true" />
      ) : (
        <Eye className="w-4 h-4" aria-hidden="true" />
      )}
    </button>
  );

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className={
        isInline
          ? 'grid grid-cols-1 sm:grid-cols-3 gap-3 items-start'
          : isModern
            ? 'space-y-5'
            : 'space-y-4'
      }
    >
      <FormField
        label="Correo Electrónico"
        hideLabel={isInline}
        name="email"
        type="email"
        icon={isInline ? undefined : Mail}
        placeholder={isInline ? 'correo@ejemplo.com' : isModern ? 'ejemplo@correo.com' : 'admin@example.com'}
        autoComplete="email"
        value={email}
        onChange={updateEmail}
        error={fieldErrors.email}
        labelClassName={modernLabelClass}
        inputClassName={modernInputClass}
      />

      <FormField
        label="Contraseña"
        hideLabel={isInline}
        name="password"
        type={showPassword ? 'text' : 'password'}
        icon={isInline ? undefined : Lock}
        rightElement={!isInline ? passwordToggle : undefined}
        placeholder={isInline ? 'Contraseña' : isModern ? '••••••••' : 'admin123'}
        autoComplete="current-password"
        value={password}
        onChange={updatePassword}
        error={fieldErrors.password}
        labelClassName={modernLabelClass}
        inputClassName={modernInputClass}
      />

      <button
        type="submit"
        disabled={loading}
        className={
          isInline
            ? 'py-2 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer'
            : isModern
              ? 'w-full py-3 px-4 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:opacity-50 text-white text-sm font-semibold rounded-xl shadow-lg shadow-indigo-600/25 transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 flex items-center justify-center gap-2 cursor-pointer'
              : 'w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 flex items-center justify-center gap-2 cursor-pointer'
        }
      >
        {isModern && <LogIn className="w-4 h-4" aria-hidden="true" />}
        <span>{buttonText}</span>
        {!isInline && !isModern && <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />}
      </button>
    </form>
  );
};
