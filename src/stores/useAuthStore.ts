import { create } from 'zustand';
import { authApi } from '../api/auth.api';
import { extractErrorMessage } from '../api/client';
import type { LoginRequest, UserDto } from '../types';

const SESSION_HINT_KEY = 'agy_has_session';

function hasSessionHint(): boolean {
  try {
    return typeof window !== 'undefined' && window.localStorage.getItem(SESSION_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function setSessionHint(active: boolean) {
  try {
    if (typeof window === 'undefined') return;
    if (active) {
      window.localStorage.setItem(SESSION_HINT_KEY, '1');
    } else {
      window.localStorage.removeItem(SESSION_HINT_KEY);
    }
  } catch {
    // Ignore storage errors in restricted browsing modes
  }
}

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
  checkSession: (force?: boolean) => Promise<UserDto | null>;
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

  checkSession: async (force = false) => {
    if (!force && !hasSessionHint()) {
      set({
        user: null,
        checkingSession: false,
        ...deriveRoleFlags(null),
      });
      return null;
    }

    set({ checkingSession: true });
    try {
      const currentUser = await authApi.getMe();
      setSessionHint(true);
      set({
        user: currentUser,
        error: null,
        checkingSession: false,
        ...deriveRoleFlags(currentUser),
      });
      return currentUser;
    } catch {
      setSessionHint(false);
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
      setSessionHint(true);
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
      setSessionHint(false);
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
