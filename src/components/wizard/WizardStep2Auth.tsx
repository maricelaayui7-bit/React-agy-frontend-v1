import React from 'react';
import { ShieldAlert, CheckCircle2, LogOut, RefreshCw } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import type { LoginFormValues } from '../../schemas/auth.schema';
import { AlertBanner } from '../AlertBanner';
import { RoleBadge } from '../RoleBadge';
import { QuickLoginCards } from '../auth/QuickLoginCards';
import { LoginForm } from '../auth/LoginForm';
import { WizardNavigation } from './WizardNavigation';

interface Step2Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep2Auth: React.FC<Step2Props> = ({ onNext, onPrev }) => {
  const { user, isAuthenticated, login, logout, checkSession, loading, error, clearError } =
    useAuthStore(
      useShallow((s) => ({
        user: s.user,
        isAuthenticated: s.isAuthenticated,
        login: s.login,
        logout: s.logout,
        checkSession: s.checkSession,
        loading: s.loading,
        error: s.error,
        clearError: s.clearError,
      }))
    );
  const showToast = useToastStore((s) => s.showToast);

  const handleQuickLogin = async (quickEmail: string, quickPass: string) => {
    clearError();
    try {
      await login({ email: quickEmail, password: quickPass });
      showToast(`¡Sesión iniciada correctamente como ${quickEmail}!`, 'success', 'Autenticación Exitosa', 5000);
    } catch {
      // Error handled by store
    }
  };

  const handleCustomLogin = async (credentials: LoginFormValues) => {
    clearError();
    await login(credentials);
    showToast(`¡Bienvenido! Sesión iniciada con ${credentials.email}.`, 'success', 'Autenticación Exitosa', 5000);
  };

  const handleLogout = async () => {
    await logout();
    showToast('Sesión cerrada y cookie HttpOnly invalidada.', 'info', 'Sesión Finalizada', 5000);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Paso 2 de 6
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Autenticación y Control de Roles (RBAC)</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Prueba la autenticación mediante cookies HttpOnly y evalúa los permisos de cada rol.
            </p>
          </div>

          {isAuthenticated && (
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 px-3.5 py-2 text-sm font-medium text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/50 hover:bg-rose-100 dark:hover:bg-rose-900/60 rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-500 cursor-pointer shrink-0"
            >
              <LogOut className="w-4 h-4" aria-hidden="true" />
              <span>Cerrar Sesión</span>
            </button>
          )}
        </div>

        {error && (
          <AlertBanner variant="error" title="Error de autenticación" className="mt-6">
            {error}
          </AlertBanner>
        )}

        {isAuthenticated && user ? (
          <div className="mt-6 p-6 rounded-2xl bg-gradient-to-br from-indigo-50/70 to-slate-50 dark:from-indigo-950/40 dark:to-slate-900 border border-indigo-100 dark:border-indigo-900/70">
            <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300 font-semibold text-sm mb-4">
              <CheckCircle2 className="w-5 h-5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
              <span>Sesión Activa Detectada (/api/auth/me)</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-400 dark:text-slate-500 block">Nombre</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 break-words">{user.name}</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-400 dark:text-slate-500 block">Email</span>
                <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 break-all">{user.email}</span>
              </div>
              <div className="bg-white dark:bg-slate-800 p-3.5 rounded-xl border border-slate-200 dark:border-slate-700">
                <span className="text-xs text-slate-400 dark:text-slate-500 block">Roles Asignados</span>
                <div className="flex flex-wrap items-center gap-1.5 mt-1">
                  {user.roles?.map((r) => (
                    <RoleBadge key={r} role={r} size="sm" />
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 pt-4 border-t border-indigo-100/60 dark:border-indigo-900/40 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" aria-hidden="true" />
                <span>Cookie <code>token</code> validada por Spring Security en cada petición</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  checkSession();
                  showToast('Sesión verificada contra /api/auth/me', 'info', 'Estado Actualizado', 3000);
                }}
                className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" /> Re-verificar /api/auth/me
              </button>
            </div>
          </div>
        ) : (
          <div className="mt-6 space-y-6">
            <QuickLoginCards onQuickLogin={handleQuickLogin} loading={loading} variant="detailed" />

            <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-800/50">
              <h4 className="font-semibold text-slate-800 dark:text-slate-200 text-sm mb-3">
                O ingresa con otras credenciales
              </h4>
              <LoginForm
                onSubmitCredentials={handleCustomLogin}
                loading={loading}
                layout="inline"
                resetOnSuccess
              />
            </div>
          </div>
        )}

        <div className="mt-6 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs text-slate-600 dark:text-slate-400 flex items-start gap-3">
          <ShieldAlert className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <p>
            <strong>Arquitectura Segura:</strong> Las credenciales viajan cifradas hacia <code>/api/auth/login</code> y el servidor Spring Boot responde con una cabecera <code>Set-Cookie: token=...; HttpOnly; SameSite=Lax</code>. El token JWT jamás se expone en JavaScript ni en <code>localStorage</code>, protegiendo al usuario contra ataques XSS.
          </p>
        </div>

        <WizardNavigation onPrev={onPrev} onNext={onNext} nextLabel="Continuar al Paso 3: Módulo de Clientes" />
      </div>
    </div>
  );
};
