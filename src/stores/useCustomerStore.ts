import { create } from 'zustand';
import { customerApi } from '../api/customer.api';
import { extractErrorMessage } from '../api/client';
import type { CustomerDto, PageRequestParams, PageResponse } from '../types';

interface CustomerState {
  customers: CustomerDto[];
  pagedCustomers: CustomerDto[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
  fetchCustomers: () => Promise<void>;
  fetchCustomersPage: (params?: PageRequestParams) => Promise<PageResponse<CustomerDto>>;
  createCustomer: (payload: Omit<CustomerDto, 'id'>) => Promise<CustomerDto>;
  updateCustomer: (id: number, payload: CustomerDto) => Promise<CustomerDto>;
  deleteCustomer: (id: number) => Promise<void>;
  clearCustomers: () => void;
}

export const useCustomerStore = create<CustomerState>((set) => ({
  customers: [],
  pagedCustomers: [],
  totalElements: 0,
  totalPages: 0,
  currentPage: 0,
  pageSize: 5,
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

  fetchCustomersPage: async (params?: PageRequestParams) => {
    set({ loading: true, error: null });
    try {
      const page = await customerApi.getPage(params);
      set({
        pagedCustomers: page.content,
        totalElements: page.totalElements,
        totalPages: page.totalPages,
        currentPage: page.number,
        pageSize: page.size,
        loading: false,
      });
      return page;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  createCustomer: async (payload: Omit<CustomerDto, 'id'>) => {
    const created = await customerApi.create(payload);
    set((state) => ({
      customers: state.customers.length > 0 ? [created, ...state.customers] : state.customers,
      pagedCustomers: [created, ...state.pagedCustomers],
      totalElements: state.totalElements + 1,
    }));
    return created;
  },

  updateCustomer: async (id: number, payload: CustomerDto) => {
    const updated = await customerApi.update(id, payload);
    set((state) => ({
      customers: state.customers.map((c) => (c.id === updated.id ? updated : c)),
      pagedCustomers: state.pagedCustomers.map((c) => (c.id === updated.id ? updated : c)),
    }));
    return updated;
  },

  deleteCustomer: async (id: number) => {
    await customerApi.delete(id);
    set((state) => ({
      customers: state.customers.filter((c) => c.id !== id),
      pagedCustomers: state.pagedCustomers.filter((c) => c.id !== id),
      totalElements: Math.max(0, state.totalElements - 1),
    }));
  },

  clearCustomers: () =>
    set({
      customers: [],
      pagedCustomers: [],
      totalElements: 0,
      totalPages: 0,
      currentPage: 0,
      error: null,
    }),
}));
