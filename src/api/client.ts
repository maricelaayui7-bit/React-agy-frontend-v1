import axios from 'axios';
import type { AxiosError } from 'axios';
import type { ApiErrorResponse } from '../types';

function normalizeBaseUrl(url?: string): string {
  return (url ?? '').trim().replace(/\/+$/, '');
}

const apiBaseOrigin = normalizeBaseUrl(import.meta.env.VITE_API_BASE_URL);
export const BACKEND_BASE_URL =
  apiBaseOrigin || normalizeBaseUrl(import.meta.env.VITE_BACKEND_URL) || 'http://localhost:8080';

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
    if (axiosErr.response?.data?.error) {
      return `${axiosErr.response.data.error} (${axiosErr.response.status})`;
    }
    if (axiosErr.code === 'ECONNABORTED') {
      return 'El servidor tardó demasiado en responder. Si está alojado en Render, puede estar despertando; intenta nuevamente en unos segundos.';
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
