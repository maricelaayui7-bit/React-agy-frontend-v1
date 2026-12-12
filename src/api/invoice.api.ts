import { apiClient } from './client';
import type { InvoiceDto, PageRequestParams, PageResponse } from '../types';

export type InvoicePayload = Omit<InvoiceDto, 'id' | 'customerName' | 'total'>;

export const invoiceApi = {
  getAll: async (): Promise<InvoiceDto[]> => {
    const res = await apiClient.get<InvoiceDto[]>('/invoices');
    return res.data;
  },

  getPage: async (params?: PageRequestParams): Promise<PageResponse<InvoiceDto>> => {
    const res = await apiClient.get<PageResponse<InvoiceDto>>('/invoices/page', {
      params: {
        page: params?.page ?? 0,
        size: params?.size ?? 10,
        sort: params?.sort ?? 'id,asc',
        ...(params?.search ? { search: params.search } : {}),
      },
    });
    return res.data;
  },

  getById: async (id: number): Promise<InvoiceDto> => {
    const res = await apiClient.get<InvoiceDto>(`/invoices/${id}`);
    return res.data;
  },

  getByInvoiceNumber: async (invoiceNumber: string): Promise<InvoiceDto> => {
    const res = await apiClient.get<InvoiceDto>(
      `/invoices/number/${encodeURIComponent(invoiceNumber)}`
    );
    return res.data;
  },

  getByCustomerId: async (customerId: number): Promise<InvoiceDto[]> => {
    const res = await apiClient.get<InvoiceDto[]>(`/customers/${customerId}/invoices`);
    return res.data;
  },

  create: async (invoice: InvoicePayload): Promise<InvoiceDto> => {
    const res = await apiClient.post<InvoiceDto>('/invoices', invoice);
    return res.data;
  },

  createForCustomer: async (
    customerId: number,
    invoice: Omit<InvoicePayload, 'customerId'>
  ): Promise<InvoiceDto> => {
    const res = await apiClient.post<InvoiceDto>(`/customers/${customerId}/invoices`, invoice);
    return res.data;
  },

  update: async (id: number, invoice: InvoicePayload): Promise<InvoiceDto> => {
    const res = await apiClient.put<InvoiceDto>(`/invoices/${id}`, invoice);
    return res.data;
  },

  updateForCustomer: async (
    customerId: number,
    invoiceId: number,
    invoice: InvoicePayload
  ): Promise<InvoiceDto> => {
    const res = await apiClient.put<InvoiceDto>(
      `/customers/${customerId}/invoices/${invoiceId}`,
      invoice
    );
    return res.data;
  },

  delete: async (id: number): Promise<InvoiceDto> => {
    const res = await apiClient.delete<InvoiceDto>(`/invoices/${id}`);
    return res.data;
  },

  deleteForCustomer: async (customerId: number, invoiceId: number): Promise<InvoiceDto> => {
    const res = await apiClient.delete<InvoiceDto>(
      `/customers/${customerId}/invoices/${invoiceId}`
    );
    return res.data;
  },
};
