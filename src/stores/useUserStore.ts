import { create } from 'zustand';
import { userApi } from '../api/user.api';
import { extractErrorMessage } from '../api/client';
import type { UserDto } from '../types';

interface UserState {
  users: UserDto[];
  loading: boolean;
  error: string | null;
  fetchUsers: () => Promise<void>;
  createUser: (payload: UserDto) => Promise<UserDto>;
  updateUser: (id: number, payload: UserDto) => Promise<UserDto>;
  deleteUser: (id: number) => Promise<void>;
  clearUsers: () => void;
}

export const useUserStore = create<UserState>((set) => ({
  users: [],
  loading: false,
  error: null,

  fetchUsers: async () => {
    set({ loading: true, error: null });
    try {
      const data = await userApi.getAll();
      set({ users: data, loading: false });
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  createUser: async (payload: UserDto) => {
    const created = await userApi.create(payload);
    set((state) => ({ users: [created, ...state.users] }));
    return created;
  },

  updateUser: async (id: number, payload: UserDto) => {
    const updated = await userApi.update(id, payload);
    set((state) => ({
      users: state.users.map((u) => (u.id === updated.id ? updated : u)),
    }));
    return updated;
  },

  deleteUser: async (id: number) => {
    await userApi.delete(id);
    set((state) => ({
      users: state.users.filter((u) => u.id !== id),
    }));
  },

  clearUsers: () => set({ users: [], error: null }),
}));
