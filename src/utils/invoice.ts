import type { InvoiceItemDto, InvoiceStatus } from '../types';

export interface InvoiceStatusMeta {
  label: string;
  badgeClass: string;
  dotClass: string;
}

export const INVOICE_STATUS_OPTIONS: readonly InvoiceStatus[] = [
  'DRAFT',
  'PENDING',
  'PAID',
  'OVERDUE',
  'CANCELLED',
] as const;

export const INVOICE_STATUS_META: Record<InvoiceStatus, InvoiceStatusMeta> = {
  DRAFT: {
    label: 'Borrador',
    badgeClass:
      'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700',
    dotClass: 'bg-slate-400',
  },
  PENDING: {
    label: 'Pendiente',
    badgeClass:
      'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300 border-amber-200 dark:border-amber-800',
    dotClass: 'bg-amber-500',
  },
  PAID: {
    label: 'Pagada',
    badgeClass:
      'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
    dotClass: 'bg-emerald-500',
  },
  OVERDUE: {
    label: 'Vencida',
    badgeClass:
      'bg-rose-100 dark:bg-rose-950/70 text-rose-800 dark:text-rose-300 border-rose-200 dark:border-rose-800',
    dotClass: 'bg-rose-500',
  },
  CANCELLED: {
    label: 'Anulada',
    badgeClass:
      'bg-zinc-100 dark:bg-zinc-800/80 text-zinc-600 dark:text-zinc-400 border-zinc-200 dark:border-zinc-700',
    dotClass: 'bg-zinc-400',
  },
};

const currencyFormatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const dateFormatter = new Intl.DateTimeFormat('es-ES', {
  year: 'numeric',
  month: 'short',
  day: '2-digit',
});

export function formatCurrency(amount: number | null | undefined): string {
  const numeric = typeof amount === 'number' && Number.isFinite(amount) ? amount : 0;
  return currencyFormatter.format(numeric);
}

export function formatInvoiceDate(isoString: string | null | undefined): string {
  if (!isoString) return 'No definida';
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return 'Fecha inválida';
  return dateFormatter.format(date);
}

export function isoToDateInput(isoString: string | null | undefined): string {
  if (!isoString) return '';
  if (/^\d{4}-\d{2}-\d{2}/.test(isoString)) {
    return isoString.slice(0, 10);
  }
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  return date.toISOString().slice(0, 10);
}

export function dateInputToIso(dateInput: string | null | undefined): string | null {
  const trimmed = dateInput?.trim();
  if (!trimmed) return null;
  return `${trimmed}T12:00:00Z`;
}

export function computeItemLineTotal(item: Pick<InvoiceItemDto, 'quantity' | 'unitPrice'>): number {
  const qty = Number.isFinite(item.quantity) ? item.quantity : 0;
  const price = Number.isFinite(item.unitPrice) ? item.unitPrice : 0;
  return Math.max(0, qty) * Math.max(0, price);
}

export function computeInvoiceTotal(items: readonly Pick<InvoiceItemDto, 'quantity' | 'unitPrice'>[]): number {
  return items.reduce((sum, item) => sum + computeItemLineTotal(item), 0);
}

export function generateInvoiceNumber(): string {
  const year = new Date().getFullYear();
  const suffix = String(Math.floor(1000 + Math.random() * 9000));
  return `FAC-${year}-${suffix}`;
}
