import { apiClient, actuatorClient } from './client';
import type { AuthResponse, BackendHealth, LoginRequest, UserDto } from '../types';

interface RawUser {
  id?: number | null;
  name?: string | null;
  email?: string | null;
  roles?: string[] | string | null;
}

interface RawAuthResponse extends RawUser {
  message?: string;
  user?: RawUser;
}

function normalizeRoles(roles?: string[] | string | null): string[] {
  if (Array.isArray(roles)) {
    return roles.map((r) => String(r).trim()).filter(Boolean);
  }
  if (typeof roles === 'string') {
    return roles
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);
  }
  return [];
}

function normalizeUser(raw: RawUser): UserDto {
  const email = raw.email ?? '';
  const fallbackName = email ? email.split('@')[0] : 'Usuario';
  return {
    id: raw.id ?? null,
    name: raw.name?.trim() || fallbackName,
    email,
    roles: normalizeRoles(raw.roles),
  };
}

export const authApi = {
  login: async (credentials: LoginRequest): Promise<AuthResponse> => {
    const res = await apiClient.post<RawAuthResponse>('/auth/login', credentials);
    const rawUser = res.data.user ?? res.data;
    return {
      message: res.data.message ?? 'Inicio de sesión exitoso',
      user: normalizeUser(rawUser),
    };
  },

  logout: async (): Promise<{ message: string }> => {
    const res = await apiClient.post<{ message: string }>('/auth/logout');
    return res.data;
  },

  getMe: async (): Promise<UserDto> => {
    const res = await apiClient.get<RawUser>('/auth/me');
    return normalizeUser(res.data);
  },

  checkHealth: async (): Promise<BackendHealth> => {
    try {
      const res = await actuatorClient.get<BackendHealth>('/health');
      return res.data;
    } catch {
      return { status: 'DOWN' };
    }
  },
};
