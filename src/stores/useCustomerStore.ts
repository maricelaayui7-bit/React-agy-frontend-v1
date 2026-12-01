import { create } from 'zustand';
import { customerApi } from '../api/customer.api';
import { extractErrorMessage } from '../api/client';
import type { CustomerDto } from '../types';

interface CustomerState {
  customers: CustomerDto[];
  loading: boolean;
  error: string | null;
  fetchCustomers: () => Promise<void>;
  createCustomer: (payload: Omit<CustomerDto, 'id'>) => Promise<CustomerDto>;
  updateCustomer: (id: number, payload: CustomerDto) => Promise<CustomerDto>;
  deleteCustomer: (id: number) => Promise<void>;
  clearCustomers: () => void;
}

export const useCustomerStore = create<CustomerState>((set) => ({
  customers: [],
  loading: false,
  error: null,

  fetchCustomers: async () => {
    set({ loading: true, error: null });
    try {
      const data = await customerApi.getAll();
      set({ customers: data, loading: false });
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  createCustomer: async (payload: Omit<CustomerDto, 'id'>) => {
    const created = await customerApi.create(payload);
    set((state) => ({ customers: [created, ...state.customers] }));
    return created;
  },

  updateCustomer: async (id: number, payload: CustomerDto) => {
    const updated = await customerApi.update(id, payload);
    set((state) => ({
      customers: state.customers.map((c) => (c.id === updated.id ? updated : c)),
    }));
    return updated;
  },

  deleteCustomer: async (id: number) => {
    await customerApi.delete(id);
    set((state) => ({
      customers: state.customers.filter((c) => c.id !== id),
    }));
  },

  clearCustomers: () => set({ customers: [], error: null }),
}));
