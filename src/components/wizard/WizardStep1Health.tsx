import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Server, CheckCircle2, XCircle, RefreshCw, Database, ShieldCheck } from 'lucide-react';
import { authApi } from '../../api/auth.api';
import { BACKEND_BASE_URL } from '../../api/client';
import type { BackendHealth } from '../../types';
import { ArchitectureCard } from './ArchitectureCard';
import { WizardNavigation } from './WizardNavigation';

interface Step1Props {
  onNext: () => void;
}

async function measureHealth(): Promise<{ health: BackendHealth; responseTime: number | null }> {
  const start = performance.now();
  try {
    const data = await authApi.checkHealth();
    return { health: data, responseTime: Math.round(performance.now() - start) };
  } catch {
    return { health: { status: 'DOWN' }, responseTime: null };
  }
}

export const WizardStep1Health: React.FC<Step1Props> = ({ onNext }) => {
  const [health, setHealth] = useState<BackendHealth | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const isMountedRef = useRef<boolean>(true);

  const applyHealthResult = useCallback(
    (result: { health: BackendHealth; responseTime: number | null }) => {
      if (!isMountedRef.current) return;
      setHealth(result.health);
      setResponseTime(result.responseTime);
      setLoading(false);
    },
    []
  );

  const checkBackend = useCallback(async () => {
    setLoading(true);
    const result = await measureHealth();
    applyHealthResult(result);
  }, [applyHealthResult]);

  useEffect(() => {
    isMountedRef.current = true;
    void measureHealth().then(applyHealthResult);
    return () => {
      isMountedRef.current = false;
    };
  }, [applyHealthResult]);

  const isUp = health?.status === 'UP';

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Paso 1 de 6
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Diagnóstico del Backend Spring Boot</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Verificación de conectividad con la API REST (`3-spring-api`), Actuator y base de datos H2.
            </p>
          </div>

          <button
            onClick={checkBackend}
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''}`} />
            <span>Re-verificar Conexión</span>
          </button>
        </div>

        <div className="mt-6">
          {loading ? (
            <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
              <RefreshCw className="w-5 h-5 animate-spin text-indigo-600 dark:text-indigo-400" />
              <p className="text-sm font-medium">Verificando comunicación con {BACKEND_BASE_URL}/actuator/health...</p>
            </div>
          ) : isUp ? (
            <div className="flex items-start gap-4 p-5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-200">
              <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-base">¡Backend Spring Boot Conectado y Operativo!</h3>
                <p className="text-sm text-emerald-700 dark:text-emerald-300 mt-1">
                  La API respondió exitosamente al endpoint `/actuator/health` en <strong>{responseTime} ms</strong> a través del proxy de Vite.
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-4 p-5 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-200">
              <XCircle className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-base">Backend no detectado en ejecución</h3>
                <p className="text-sm text-amber-800 dark:text-amber-300 mt-1">
                  Para probar en tiempo real con Spring Boot, abre una terminal en la carpeta <code>3-spring-api</code> y ejecuta:
                </p>
                <div className="mt-2.5 p-3 rounded-lg bg-amber-900/10 dark:bg-amber-900/30 font-mono text-xs text-amber-950 dark:text-amber-200 flex items-center justify-between">
                  <span>./mvnw spring-boot:run</span>
                  <span className="text-[11px] text-amber-700 dark:text-amber-400 font-sans font-medium">Puerto 8080</span>
                </div>
                <p className="text-xs text-amber-700 dark:text-amber-400 mt-2">
                  Nota: Puedes continuar navegando el asistente para explorar la arquitectura y la interfaz frontend.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <ArchitectureCard
            icon={Server}
            iconBgClass="bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-400"
            title="Servidor Spring Boot 4"
            description="Java 25 con Spring WebMvc, Actuator y dev proxy configurado en Vite."
            dotColorClass="bg-emerald-500"
            badgeText={BACKEND_BASE_URL.replace(/^https?:\/\//, '')}
          />
          <ArchitectureCard
            icon={ShieldCheck}
            iconBgClass="bg-purple-100 dark:bg-purple-950/80 text-purple-700 dark:text-purple-400"
            title="Seguridad & Cookies"
            description="Spring Security 7.1 + JWT emitido en HttpOnly Cookie con flag SameSite=Lax."
            dotColorClass="bg-indigo-500"
            badgeText="Cookie: token (HttpOnly)"
          />
          <ArchitectureCard
            icon={Database}
            iconBgClass="bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400"
            title="Base de Datos H2"
            description="En memoria (`testdb`) con 10 clientes de muestra precargados desde `import.sql`."
            dotColorClass="bg-emerald-500"
            badgeText="/h2-console"
          />
        </div>

        <WizardNavigation onNext={onNext} nextLabel="Continuar al Paso 2: Autenticación" />
      </div>
    </div>
  );
};
