import React from 'react';
import { NavLink } from 'react-router-dom';
import { Users, Receipt, UserCheck, ShieldCheck, ExternalLink, Code2, Sparkles, Server } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '../../stores/useAuthStore';
import { SummaryStatusCard } from './SummaryStatusCard';
import { WizardNavigation } from './WizardNavigation';

interface Step5Props {
  onPrev: () => void;
  onRestart: () => void;
}

export const WizardStep5Summary: React.FC<Step5Props> = ({ onPrev, onRestart }) => {
  const { user, isAuthenticated, isAdmin } = useAuthStore(
    useShallow((s) => ({
      user: s.user,
      isAuthenticated: s.isAuthenticated,
      isAdmin: s.isAdmin,
    }))
  );

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                Paso 6 de 6
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Resumen y Conexión Completada</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              La integración del frontend React con la API Spring Boot está lista y validada.
            </p>
          </div>

          <button
            onClick={onRestart}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all"
          >
            <span>Reiniciar Asistente</span>
          </button>
        </div>

        <div className="mt-6 p-6 rounded-2xl bg-gradient-to-r from-indigo-500 via-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-100 dark:shadow-none">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <h3 className="text-lg font-bold">¡Frontend React 19 + Spring Boot 4 Operativo!</h3>
          </div>
          <p className="text-xs sm:text-sm text-indigo-100 max-w-2xl leading-relaxed">
            Has completado el recorrido asistido. El cliente React cuenta con arquitectura en capas, stores con Zustand, validación con Zod sincronizada con los DTOs de Spring Boot, seguridad por cookies HttpOnly y diseño profesional con Tailwind CSS.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
          <SummaryStatusCard
            label="Sesión Actual"
            value={isAuthenticated ? user?.name || 'Autenticado' : 'Sin Sesión'}
            subtext={isAuthenticated ? user?.email || '' : 'Inicia sesión para interactuar'}
            icon={ShieldCheck}
            iconClass="text-emerald-600 dark:text-emerald-400"
          />
          <SummaryStatusCard
            label="Nivel de Acceso (RBAC)"
            value={isAdmin ? 'ADMIN (Acceso Total)' : isAuthenticated ? 'USER (Solo Lectura)' : 'Público'}
            subtext="Control de rutas y botones activos"
            showOnlineDot
          />
          <SummaryStatusCard
            label="Transporte Seguro"
            value="Cookies HttpOnly"
            subtext="SameSite=Lax & withCredentials"
            icon={Server}
          />
        </div>

        <div className="mt-8">
          <h3 className="text-sm font-bold text-slate-800 dark:text-slate-200 uppercase tracking-wider mb-4">
            Explora las Vistas de Gestión Completas
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <NavLink
              to="/customers"
              className="p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-indigo-500 dark:hover:border-indigo-400 hover:bg-indigo-50/20 dark:hover:bg-indigo-950/20 transition-all flex flex-col justify-between group shadow-xs"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-700 dark:text-indigo-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Users className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Vista de Clientes</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Tabla responsiva completa, buscador en tiempo real y modal de creación/edición.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                <span>Abrir Clientes</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </NavLink>

            <NavLink
              to="/invoices"
              className="p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-emerald-500 dark:hover:border-emerald-400 hover:bg-emerald-50/20 dark:hover:bg-emerald-950/20 transition-all flex flex-col justify-between group shadow-xs"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Receipt className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Sistema de Facturación</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Facturas paginadas, filtros por cliente/estado, detalle de ítems y emisión.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <span>Abrir Facturación</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </NavLink>

            {isAdmin ? (
              <NavLink
                to="/users"
                className="p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-amber-500 dark:hover:border-amber-400 hover:bg-amber-50/20 dark:hover:bg-amber-950/20 transition-all flex flex-col justify-between group shadow-xs"
              >
                <div>
                  <div className="w-10 h-10 rounded-xl bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-400 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-900 dark:text-white text-sm">Vista de Usuarios</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Administración de cuentas de acceso y asignación de roles de seguridad.
                  </p>
                </div>
                <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-amber-700 dark:text-amber-400">
                  <span>Abrir Usuarios (ADMIN)</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </div>
              </NavLink>
            ) : (
              <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-800/40 flex flex-col justify-between opacity-70">
                <div>
                  <div className="w-10 h-10 rounded-xl bg-slate-200 dark:bg-slate-700 text-slate-500 dark:text-slate-400 flex items-center justify-center mb-3">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <h4 className="font-bold text-slate-700 dark:text-slate-300 text-sm">Vista de Usuarios</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                    Requiere rol ROLE_ADMIN. Inicia sesión con la cuenta de administrador para acceder.
                  </p>
                </div>
              </div>
            )}

            <NavLink
              to="/endpoints"
              className="p-5 rounded-2xl border-2 border-slate-200 dark:border-slate-800 hover:border-slate-800 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-all flex flex-col justify-between group shadow-xs"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                  <Code2 className="w-5 h-5" />
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-sm">Endpoints y DTOs</h4>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Catálogo de rutas REST de Spring Boot, payloads JSON y códigos de respuesta.
                </p>
              </div>
              <div className="mt-4 flex items-center gap-1 text-xs font-semibold text-slate-800 dark:text-slate-200">
                <span>Ver Catálogo</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </div>
            </NavLink>
          </div>
        </div>

        <WizardNavigation onPrev={onPrev} />
      </div>
    </div>
  );
};
