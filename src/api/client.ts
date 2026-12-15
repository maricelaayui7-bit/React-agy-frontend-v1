import axios from 'axios';
import type { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types';

function normalizeBaseUrl(url?: string): string {
  return (url ?? '')
    .trim()
    .replace(/\/+$/, '')
    .replace(/\/api$/i, '');
}

const rawApiBaseUrl = import.meta.env.VITE_API_BASE_URL?.trim();

if (!rawApiBaseUrl) {
  throw new Error(
    'Falta configurar VITE_API_BASE_URL en el archivo .env (por ejemplo, http://localhost:8080 en local o / en producción con proxy).'
  );
}

const apiBaseOrigin = normalizeBaseUrl(rawApiBaseUrl);
const configuredBackendOrigin = normalizeBaseUrl(import.meta.env.VITE_BACKEND_URL);

export const BACKEND_BASE_URL = apiBaseOrigin || configuredBackendOrigin || 'proxy (/api)';

export const apiClient = axios.create({
  baseURL: apiBaseOrigin ? `${apiBaseOrigin}/api` : '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 60000,
});

export const actuatorClient = axios.create({
  baseURL: apiBaseOrigin ? `${apiBaseOrigin}/actuator` : '/actuator',
  timeout: 30000,
});

function formatErrorValue(errorValue: unknown): string {
  if (typeof errorValue === 'string') {
    return errorValue;
  }
  if (errorValue && typeof errorValue === 'object') {
    const record = errorValue as Record<string, unknown>;
    if (typeof record.message === 'string' && record.message.trim()) {
      return record.message;
    }
    if (typeof record.code === 'string' && record.code.trim()) {
      return record.code;
    }
  }
  return '';
}

export function extractErrorMessage(error: unknown): string {
  if (axios.isAxiosError(error)) {
    const axiosErr = error as AxiosError<ApiErrorResponse>;
    const fieldErrors = axiosErr.response?.data?.errors;
    if (fieldErrors && Object.keys(fieldErrors).length > 0) {
      return Object.entries(fieldErrors)
        .map(([field, msg]) => `${field}: ${msg}`)
        .join(' · ');
    }
    if (axiosErr.response?.data?.message) {
      return axiosErr.response.data.message;
    }
    const rawError = formatErrorValue(axiosErr.response?.data?.error);
    if (rawError) {
      return `${rawError} (${axiosErr.response?.status ?? 'error'})`;
    }
    if (axiosErr.response?.status === 504 || axiosErr.code === 'ECONNABORTED') {
      return 'El servidor tardó demasiado en responder. Si está alojado en Render, puede estar despertando; intenta nuevamente en unos segundos.';
    }
    if (axiosErr.response?.status === 404) {
      return 'No se encontró el endpoint de la API (404). Verifica la configuración del proxy o la URL del backend.';
    }
    if (axiosErr.message === 'Network Error') {
      return `No se pudo conectar con el backend de Spring Boot en ${BACKEND_BASE_URL}. Verifica que esté iniciado y con CORS/proxy configurado.`;
    }
    return axiosErr.message || 'Error en la petición al servidor';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'Ocurrió un error inesperado';
}
