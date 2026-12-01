import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import type { LoginFormValues } from '../schemas/auth.schema';
import { AlertBanner } from '../components/AlertBanner';
import { QuickLoginCards } from '../components/auth/QuickLoginCards';
import { LoginForm } from '../components/auth/LoginForm';

export const LoginPage: React.FC = () => {
  const { login, error, clearError, loading } = useAuthStore();
  const showToast = useToastStore((s) => s.showToast);
  const navigate = useNavigate();

  const handleLogin = async (credentials: LoginFormValues) => {
    clearError();
    await login(credentials);
    showToast(`¡Sesión iniciada correctamente con ${credentials.email}!`, 'success', 'Bienvenido', 5000);
    navigate('/');
  };

  const handleQuickLogin = async (quickEmail: string, quickPass: string) => {
    clearError();
    try {
      await login({ email: quickEmail, password: quickPass });
      showToast(`¡Autenticado como ${quickEmail}!`, 'success', 'Bienvenido', 5000);
      navigate('/');
    } catch {
      // error handled by store
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4">
      <div className="max-w-md w-full space-y-6">
        <div className="text-center">
          <div className="w-12 h-12 rounded-2xl bg-indigo-600 dark:bg-indigo-500 text-white flex items-center justify-center mx-auto shadow-lg shadow-indigo-100 dark:shadow-none mb-3">
            <Lock className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white tracking-tight">Iniciar Sesión</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Autenticación con Spring Security mediante Cookies HttpOnly.
          </p>
        </div>

        {error && (
          <AlertBanner variant="error" compact>
            {error}
          </AlertBanner>
        )}

        <QuickLoginCards onQuickLogin={handleQuickLogin} loading={loading} variant="compact" />

        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <LoginForm onSubmitCredentials={handleLogin} loading={loading} layout="stacked" />
        </div>
      </div>
    </div>
  );
};
