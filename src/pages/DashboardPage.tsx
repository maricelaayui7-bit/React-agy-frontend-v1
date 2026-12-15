import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  ChevronRight,
  FileText,
  Server,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { useAuthStore } from '../stores/useAuthStore';
import { customerApi } from '../api/customer.api';
import { invoiceApi } from '../api/invoice.api';
import { userApi } from '../api/user.api';
import { authApi } from '../api/auth.api';

interface DashboardMetrics {
  customersTotal: number | null;
  invoicesTotal: number | null;
  usersTotal: number | null;
  backendHealthy: boolean;
}

export const DashboardPage: React.FC = () => {
  const { user, isAdmin } = useAuthStore(
    useShallow((s) => ({
      user: s.user,
      isAdmin: s.isAdmin,
    }))
  );

  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<DashboardMetrics>({
    customersTotal: null,
    invoicesTotal: null,
    usersTotal: null,
    backendHealthy: true,
  });

  useEffect(() => {
    let active = true;

    const loadMetrics = async () => {
      setLoading(true);
      const [customersRes, invoicesRes, usersRes, healthRes] = await Promise.allSettled([
        customerApi.getPage({ page: 0, size: 1 }),
        invoiceApi.getPage({ page: 0, size: 1 }),
        isAdmin ? userApi.getAll() : Promise.resolve(null),
        authApi.checkHealth(),
      ]);

      if (!active) return;

      const customersTotal =
        customersRes.status === 'fulfilled' ? customersRes.value.totalElements : null;
      const invoicesTotal =
        invoicesRes.status === 'fulfilled' ? invoicesRes.value.totalElements : null;
      const usersTotal =
        usersRes.status === 'fulfilled' && Array.isArray(usersRes.value)
          ? usersRes.value.length
          : null;
      const backendHealthy =
        healthRes.status === 'fulfilled' ? healthRes.value.status === 'UP' : true;

      setMetrics({
        customersTotal,
        invoicesTotal,
        usersTotal,
        backendHealthy,
      });
      setLoading(false);
    };

    loadMetrics();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const displayName = user?.email
    ? user.email.split('@')[0]
    : user?.name?.trim() || 'usuario';

  const formatMetric = (value: number | null) => {
    if (loading) {
      return (
        <span
          aria-label="Cargando"
          className="inline-block h-8 w-14 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse align-middle"
        />
      );
    }
    return value !== null ? value.toLocaleString('es-ES') : '—';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 animate-fadeIn">
      {/* Hero Banner - Dashboard de Seguridad */}
      <section className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-indigo-500/20 bg-white dark:bg-gradient-to-br dark:from-[#12162b] dark:via-[#0f1324] dark:to-[#0c0f1d] p-6 sm:p-8 shadow-sm dark:shadow-2xl dark:shadow-black/40">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -right-24 h-64 w-64 rounded-full bg-indigo-500/10 dark:bg-indigo-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-fuchsia-500/10 dark:bg-fuchsia-500/10 blur-3xl"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-indigo-600 dark:text-indigo-400">
              <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Dashboard de Seguridad</span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              ¡Bienvenido de nuevo,{' '}
              <span className="bg-gradient-to-r from-indigo-500 via-violet-400 to-fuchsia-400 bg-clip-text text-transparent">
                {displayName}
              </span>
              !
            </h1>

            <p className="max-w-2xl text-sm sm:text-[15px] leading-relaxed text-slate-600 dark:text-slate-400">
              Has iniciado sesión de manera segura. A continuación tienes un resumen del
              estado del sistema y los controles de acceso.
            </p>
          </div>

          {/* Nivel de Acceso Badge */}
          <div className="inline-flex items-center gap-3.5 self-start lg:self-center shrink-0 rounded-xl border border-slate-200 dark:border-slate-700/60 bg-slate-50/90 dark:bg-[#171b31]/90 px-4 py-3.5 shadow-xs">
            <div
              className="w-10 h-10 rounded-lg bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0"
              aria-hidden="true"
            >
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                Nivel de Acceso
              </p>
              <p className="text-sm font-bold text-slate-900 dark:text-white">
                {isAdmin ? 'Administrador Core' : 'Usuario Estándar'}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Fila de 4 Tarjetas de Métricas */}
      <section
        aria-label="Métricas del sistema"
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5"
      >
        {/* Clientes Totales */}
        <article className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0f1322] p-5 sm:p-6 flex items-start gap-4 shadow-xs dark:shadow-lg dark:shadow-black/25 transition-colors hover:border-indigo-400/50 dark:hover:border-indigo-500/35">
          <div
            className="w-11 h-11 rounded-xl bg-indigo-500/12 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0"
            aria-hidden="true"
          >
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Clientes Totales
            </p>
            <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {formatMetric(metrics.customersTotal)}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              Sincronizado con Supabase
            </p>
          </div>
        </article>

        {/* Facturas Emitidas */}
        <article className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0f1322] p-5 sm:p-6 flex items-start gap-4 shadow-xs dark:shadow-lg dark:shadow-black/25 transition-colors hover:border-emerald-400/50 dark:hover:border-emerald-500/35">
          <div
            className="w-11 h-11 rounded-xl bg-emerald-500/12 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0"
            aria-hidden="true"
          >
            <FileText className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Facturas Emitidas
            </p>
            <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {formatMetric(metrics.invoicesTotal)}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
              {isAdmin ? 'Gestión completa habilitada' : 'Consulta habilitada'}
            </p>
          </div>
        </article>

        {/* Usuarios Registrados */}
        <article className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0f1322] p-5 sm:p-6 flex items-start gap-4 shadow-xs dark:shadow-lg dark:shadow-black/25 transition-colors hover:border-purple-400/50 dark:hover:border-purple-500/35">
          <div
            className="w-11 h-11 rounded-xl bg-purple-500/12 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0"
            aria-hidden="true"
          >
            <Users className="w-5 h-5" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Usuarios Registrados
            </p>
            <p className="mt-1.5 text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white tabular-nums">
              {isAdmin ? (
                formatMetric(metrics.usersTotal)
              ) : (
                <span className="text-lg font-bold text-slate-500 dark:text-slate-400">
                  Solo Admin
                </span>
              )}
            </p>
            <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400 leading-snug">
              {isAdmin ? 'Usuarios con accesos asignados' : 'Acceso restringido a ROLE_ADMIN'}
            </p>
          </div>
        </article>

        {/* Estado de Sesión */}
        <article className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0f1322] p-5 sm:p-6 flex items-start gap-4 shadow-xs dark:shadow-lg dark:shadow-black/25 transition-colors hover:border-amber-400/50 dark:hover:border-amber-500/35">
          <div
            className="w-11 h-11 rounded-xl bg-amber-500/12 border border-amber-500/20 flex items-center justify-center text-amber-600 dark:text-amber-400 shrink-0"
            aria-hidden="true"
          >
            {metrics.backendHealthy ? (
              <ShieldAlert className="w-5 h-5" />
            ) : (
              <ShieldCheck className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Estado de Sesión
            </p>
            <div className="mt-2 flex items-center gap-2">
              <span
                className={`inline-block w-2.5 h-2.5 rounded-full shrink-0 ${
                  metrics.backendHealthy ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
                aria-hidden="true"
              />
              <span
                className={`text-base sm:text-lg font-bold truncate ${
                  metrics.backendHealthy
                    ? 'text-emerald-600 dark:text-emerald-400'
                    : 'text-amber-600 dark:text-amber-400'
                }`}
              >
                {metrics.backendHealthy ? 'Conexión Activa' : 'Verificando...'}
              </span>
            </div>
            <p
              className="mt-1.5 font-mono text-[11px] text-slate-500 dark:text-slate-400 truncate"
              title="JWT Cookie: HttpOnly (Lax)"
            >
              JWT Cookie: HttpOnly (Lax)
            </p>
          </div>
        </article>
      </section>

      {/* Acciones Rápidas */}
      <section className="rounded-2xl border border-slate-200/90 dark:border-slate-800/90 bg-white dark:bg-[#0f1322] p-6 shadow-xs dark:shadow-lg dark:shadow-black/25">
        <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white mb-4">
          Acciones Rápidas
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Gestionar Clientes */}
          <Link
            to="/customers"
            className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#0b0e1a]/90 p-4 transition-all hover:border-indigo-500/50 dark:hover:border-indigo-500/40 hover:bg-white dark:hover:bg-[#13172b] focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            <div
              className="w-10 h-10 rounded-xl bg-indigo-500/12 border border-indigo-500/20 flex items-center justify-center text-indigo-600 dark:text-indigo-400 shrink-0"
              aria-hidden="true"
            >
              <Users className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                Gestionar Clientes
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                Listado, filtrado y acceso a facturas
              </p>
            </div>
            <ChevronRight
              className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-indigo-500 dark:group-hover:text-indigo-400 group-hover:translate-x-0.5 transition-all shrink-0"
              aria-hidden="true"
            />
          </Link>

          {/* Administrar Facturas */}
          <Link
            to="/invoices"
            className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#0b0e1a]/90 p-4 transition-all hover:border-emerald-500/50 dark:hover:border-emerald-500/40 hover:bg-white dark:hover:bg-[#13172b] focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <div
              className="w-10 h-10 rounded-xl bg-emerald-500/12 border border-emerald-500/20 flex items-center justify-center text-emerald-600 dark:text-emerald-400 shrink-0"
              aria-hidden="true"
            >
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                Administrar Facturas
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                {isAdmin
                  ? 'Crear, editar, eliminar y ver detalle'
                  : 'Consultar facturas y ver detalle'}
              </p>
            </div>
            <ChevronRight
              className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-emerald-500 dark:group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all shrink-0"
              aria-hidden="true"
            />
          </Link>

          {/* Administrar Usuarios (Admin) o Endpoints (User) */}
          {isAdmin ? (
            <Link
              to="/users"
              className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#0b0e1a]/90 p-4 transition-all hover:border-purple-500/50 dark:hover:border-purple-500/40 hover:bg-white dark:hover:bg-[#13172b] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              <div
                className="w-10 h-10 rounded-xl bg-purple-500/12 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0"
                aria-hidden="true"
              >
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  Administrar Usuarios
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Visualizar lista completa de usuarios del sistema
                </p>
              </div>
              <ChevronRight
                className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-purple-500 dark:group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all shrink-0"
                aria-hidden="true"
              />
            </Link>
          ) : (
            <Link
              to="/endpoints"
              className="group flex items-center gap-3.5 rounded-xl border border-slate-200/80 dark:border-slate-800/90 bg-slate-50/70 dark:bg-[#0b0e1a]/90 p-4 transition-all hover:border-purple-500/50 dark:hover:border-purple-500/40 hover:bg-white dark:hover:bg-[#13172b] focus:outline-none focus-visible:ring-2 focus-visible:ring-purple-500"
            >
              <div
                className="w-10 h-10 rounded-xl bg-purple-500/12 border border-purple-500/20 flex items-center justify-center text-purple-600 dark:text-purple-400 shrink-0"
                aria-hidden="true"
              >
                <Server className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  Explorar Endpoints
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
                  Consultar catálogo REST y permisos activos
                </p>
              </div>
              <ChevronRight
                className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-purple-500 dark:group-hover:text-purple-400 group-hover:translate-x-0.5 transition-all shrink-0"
                aria-hidden="true"
              />
            </Link>
          )}
        </div>
      </section>
    </div>
  );
};
