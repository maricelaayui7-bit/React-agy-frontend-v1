import { create } from 'zustand';
import { invoiceApi, type InvoicePayload } from '../api/invoice.api';
import { extractErrorMessage } from '../api/client';
import type { InvoiceDto, PageRequestParams, PageResponse } from '../types';

interface InvoiceState {
  invoices: InvoiceDto[];
  totalElements: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  loading: boolean;
  error: string | null;
  fetchInvoices: () => Promise<InvoiceDto[]>;
  fetchInvoicesPage: (params?: PageRequestParams) => Promise<PageResponse<InvoiceDto>>;
  fetchInvoicesByCustomer: (customerId: number) => Promise<InvoiceDto[]>;
  createInvoice: (payload: InvoicePayload) => Promise<InvoiceDto>;
  updateInvoice: (id: number, payload: InvoicePayload) => Promise<InvoiceDto>;
  deleteInvoice: (id: number) => Promise<void>;
  clearInvoices: () => void;
}

export const useInvoiceStore = create<InvoiceState>((set) => ({
  invoices: [],
  totalElements: 0,
  totalPages: 0,
  currentPage: 0,
  pageSize: 10,
  loading: false,
  error: null,

  fetchInvoices: async () => {
    set({ loading: true, error: null });
    try {
      const data = await invoiceApi.getAll();
      set({
        invoices: data,
        totalElements: data.length,
        totalPages: data.length > 0 ? 1 : 0,
        currentPage: 0,
        loading: false,
      });
      return data;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  fetchInvoicesPage: async (params?: PageRequestParams) => {
    set({ loading: true, error: null });
    try {
      const page = await invoiceApi.getPage(params);
      set({
        invoices: page.content,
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

  fetchInvoicesByCustomer: async (customerId: number) => {
    set({ loading: true, error: null });
    try {
      const data = await invoiceApi.getByCustomerId(customerId);
      set({
        invoices: data,
        totalElements: data.length,
        totalPages: data.length > 0 ? 1 : 0,
        currentPage: 0,
        loading: false,
      });
      return data;
    } catch (err) {
      const msg = extractErrorMessage(err);
      set({ error: msg, loading: false });
      throw new Error(msg);
    }
  },

  createInvoice: async (payload: InvoicePayload) => {
    const created = await invoiceApi.create(payload);
    set((state) => ({
      invoices: [created, ...state.invoices],
      totalElements: state.totalElements + 1,
    }));
    return created;
  },

  updateInvoice: async (id: number, payload: InvoicePayload) => {
    const updated = await invoiceApi.update(id, payload);
    set((state) => ({
      invoices: state.invoices.map((inv) => (inv.id === updated.id ? updated : inv)),
    }));
    return updated;
  },

  deleteInvoice: async (id: number) => {
    await invoiceApi.delete(id);
    set((state) => ({
      invoices: state.invoices.filter((inv) => inv.id !== id),
      totalElements: Math.max(0, state.totalElements - 1),
    }));
  },

  clearInvoices: () =>
    set({
      invoices: [],
      totalElements: 0,
      totalPages: 0,
      currentPage: 0,
      error: null,
    }),
}));
