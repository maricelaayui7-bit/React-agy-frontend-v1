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

  if (layout === 'inline') {
    return (
      <form onSubmit={handleSubmit} noValidate className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-start">
        <div>
          <input
            type="email"
            placeholder="correo@ejemplo.com"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
            }}
            className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
              fieldErrors.email
                ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                : 'border-slate-300 dark:border-slate-700 focus:ring-indigo-500'
            } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500`}
          />
          {fieldErrors.email && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.email}</p>
          )}
        </div>

        <div>
          <input
            type="password"
            placeholder="Contraseña"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
            }}
            className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
              fieldErrors.password
                ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                : 'border-slate-300 dark:border-slate-700 focus:ring-indigo-500'
            } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500`}
          />
          {fieldErrors.password && (
            <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">{fieldErrors.password}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className="py-2 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-all cursor-pointer"
        >
          {loading ? 'Verificando...' : 'Iniciar Sesión'}
        </button>
      </form>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      <FormField
        label="Correo Electrónico"
        type="email"
        icon={Mail}
        placeholder="admin@example.com"
        value={email}
        onChange={(value) => {
          setEmail(value);
          if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
        }}
        error={fieldErrors.email}
      />

      <FormField
        label="Contraseña"
        type="password"
        icon={KeyRound}
        placeholder="admin123"
        value={password}
        onChange={(value) => {
          setPassword(value);
          if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
        }}
        error={fieldErrors.password}
      />

      <button
        type="submit"
        disabled={loading}
        className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 dark:bg-indigo-600 dark:hover:bg-indigo-500 text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center justify-center gap-2 cursor-pointer"
      >
        <span>{loading ? 'Autenticando...' : 'Iniciar Sesión'}</span>
        <ArrowRight className="w-3.5 h-3.5" />
      </button>
    </form>
  );
};
