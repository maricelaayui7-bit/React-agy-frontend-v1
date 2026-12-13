import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Info } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import type { LoginFormValues } from '../schemas/auth.schema';
import { AlertBanner } from '../components/AlertBanner';
import { LoginForm } from '../components/auth/LoginForm';

export const LoginPage: React.FC = () => {
  const { login, error, clearError, loading } = useAuthStore(
    useShallow((s) => ({
      login: s.login,
      error: s.error,
      clearError: s.clearError,
      loading: s.loading,
    }))
  );
  const showToast = useToastStore((s) => s.showToast);
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = async (credentials: LoginFormValues) => {
    clearError();
    await login(credentials);
    showToast(`¡Sesión iniciada correctamente con ${credentials.email}!`, 'success', 'Bienvenido', 5000);
    navigate('/');
  };

  const handleFillAccount = (quickEmail: string, quickPassword: string) => {
    clearError();
    setEmail(quickEmail);
    setPassword(quickPassword);
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 sm:p-6 relative overflow-hidden bg-slate-50 dark:bg-[#090b14] transition-colors">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.14),_transparent_58%)] dark:bg-[radial-gradient(ellipse_at_top,_rgba(99,102,241,0.2),_transparent_60%)]"
        aria-hidden="true"
      />

      <div className="w-full max-w-[440px] relative z-10 space-y-6">
        <div className="text-center">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            AGY <span className="text-indigo-600 dark:text-indigo-400">Security</span>
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            Gestiona tu equipo de forma segura
          </p>
        </div>

        <div className="bg-white/95 dark:bg-[#111322]/95 backdrop-blur-xl rounded-2xl border border-slate-200 dark:border-slate-800/90 p-6 sm:p-8 shadow-xl shadow-slate-200/70 dark:shadow-2xl dark:shadow-black/60">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6">
            Iniciar Sesión
          </h2>

          {error && (
            <AlertBanner variant="error" compact className="mb-5">
              {error}
            </AlertBanner>
          )}

          <LoginForm
            onSubmitCredentials={handleLogin}
            loading={loading}
            layout="stacked"
            variant="modern"
            submitLabel="Acceder al Sistema"
            email={email}
            password={password}
            onEmailChange={setEmail}
            onPasswordChange={setPassword}
          />

          <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-[#0c0e1a] border border-slate-200 dark:border-slate-800/80">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Cuentas de prueba</span>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => handleFillAccount('admin@example.com', 'admin123')}
                  disabled={loading}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16192b] hover:border-indigo-500/60 dark:hover:border-indigo-500/60 text-slate-700 dark:text-slate-300 disabled:opacity-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                >
                  Usar Admin
                </button>
                <button
                  type="button"
                  onClick={() => handleFillAccount('user@example.com', 'user123')}
                  disabled={loading}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-medium border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#16192b] hover:border-indigo-500/60 dark:hover:border-indigo-500/60 text-slate-700 dark:text-slate-300 disabled:opacity-50 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                >
                  Usar Usuario
                </button>
              </div>
            </div>

            <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
              <p>
                <strong className="text-slate-800 dark:text-slate-200">Admin:</strong>{' '}
                <code className="font-mono text-slate-700 dark:text-slate-300">admin@example.com / admin123</code>
              </p>
              <p>
                <strong className="text-slate-800 dark:text-slate-200">Usuario:</strong>{' '}
                <code className="font-mono text-slate-700 dark:text-slate-300">user@example.com / user123</code>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
