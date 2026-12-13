import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import { extractErrorMessage } from '../api/client';
import type { LoginRequest, UserDto } from '../types';

interface AuthState {
  user: UserDto | null;
  loading: boolean;
  checkingSession: boolean;
  error: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  isUser: boolean;
  login: (credentials: LoginRequest) => Promise<UserDto>;
  logout: () => Promise<void>;
  checkSession: () => Promise<UserDto | null>;
  clearError: () => void;
}

function deriveRoleFlags(user: UserDto | null) {
  const roles = user?.roles ?? [];
  return {
    isAuthenticated: !!user,
    isAdmin: roles.includes('ROLE_ADMIN'),
    isUser: roles.includes('ROLE_USER'),
  };
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  checkingSession: true,
  error: null,
  isAuthenticated: false,
  isAdmin: false,
  isUser: false,

  checkSession: async () => {
    set({ checkingSession: true });
    try {
      const currentUser = await authApi.getMe();
      set({
        user: currentUser,
        error: null,
        checkingSession: false,
        ...deriveRoleFlags(currentUser),
      });
      return currentUser;
    } catch {
      set({
        user: null,
        checkingSession: false,
        ...deriveRoleFlags(null),
      });
      return null;
    }
  },

  login: async (credentials: LoginRequest) => {
    set({ loading: true, error: null });
    try {
      const response = await authApi.login(credentials);
      set({
        user: response.user,
        loading: false,
        error: null,
        ...deriveRoleFlags(response.user),
      });
      return response.user;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  logout: async () => {
    set({ loading: true });
    try {
      await authApi.logout();
    } catch {
      // Even if logout fails, clear local state
    } finally {
      set({
        user: null,
        error: null,
        loading: false,
        ...deriveRoleFlags(null),
      });
    }
  },

  clearError: () => set({ error: null }),
}));
