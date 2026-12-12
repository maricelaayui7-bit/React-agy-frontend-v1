import React, { useId, useState } from 'react';
import { Plus, Save, Sparkles, Trash2 } from 'lucide-react';
import type { CustomerDto, InvoiceDto, InvoiceStatus } from '../../types';
import type { InvoicePayload } from '../../api/invoice.api';
import {
  validateInvoicePayload,
  type InvoiceItemFieldErrors,
} from '../../schemas/invoice.schema';
import {
  INVOICE_STATUS_META,
  INVOICE_STATUS_OPTIONS,
  computeInvoiceTotal,
  computeItemLineTotal,
  dateInputToIso,
  formatCurrency,
  generateInvoiceNumber,
  isoToDateInput,
} from '../../utils/invoice';
import { AlertBanner } from '../AlertBanner';
import { FormField } from '../FormField';

interface InvoiceItemDraft {
  key: string;
  id?: number | null;
  description: string;
  quantity: string;
  unitPrice: string;
}

interface InvoiceFormProps {
  initialData?: InvoiceDto | null;
  customers: CustomerDto[];
  defaultCustomerId?: number | null;
  onSave: (payload: InvoicePayload) => Promise<void>;
  onCancel: () => void;
}

function createEmptyItemDraft(index: number): InvoiceItemDraft {
  return {
    key: `new-item-${Date.now()}-${index}`,
    description: '',
    quantity: '1',
    unitPrice: '0.00',
  };
}

export const InvoiceForm: React.FC<InvoiceFormProps> = ({
  initialData,
  customers,
  defaultCustomerId,
  onSave,
  onCancel,
}) => {
  const isEditing = !!initialData?.id;

  const customerSelectId = useId();
  const statusSelectId = useId();
  const issuedAtId = useId();
  const dueAtId = useId();

  const [customerId, setCustomerId] = useState<string>(() => {
    if (initialData?.customerId) return String(initialData.customerId);
    if (defaultCustomerId) return String(defaultCustomerId);
    if (customers.length === 1 && customers[0].id) return String(customers[0].id);
    return '';
  });
  const [invoiceNumber, setInvoiceNumber] = useState<string>(
    () => initialData?.invoiceNumber ?? generateInvoiceNumber()
  );
  const [description, setDescription] = useState<string>(
    () => initialData?.description ?? ''
  );
  const [status, setStatus] = useState<InvoiceStatus>(
    () => initialData?.status ?? 'PENDING'
  );
  const [issuedAtDate, setIssuedAtDate] = useState<string>(() =>
    initialData?.issuedAt
      ? isoToDateInput(initialData.issuedAt)
      : new Date().toISOString().slice(0, 10)
  );
  const [dueAtDate, setDueAtDate] = useState<string>(() =>
    isoToDateInput(initialData?.dueAt)
  );
  const [items, setItems] = useState<InvoiceItemDraft[]>(() => {
    if (initialData?.items && initialData.items.length > 0) {
      return initialData.items.map((item, idx) => ({
        key: `item-${item.id ?? idx}`,
        id: item.id ?? null,
        description: item.description,
        quantity: String(item.quantity),
        unitPrice: String(item.unitPrice),
      }));
    }
    return [createEmptyItemDraft(0)];
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [itemErrors, setItemErrors] = useState<Record<number, InvoiceItemFieldErrors>>({});
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [apiError, setApiError] = useState<string | null>(null);

  const clearFieldError = (field: string) => {
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleAddItem = () => {
    setItems((prev) => [...prev, createEmptyItemDraft(prev.length)]);
    clearFieldError('items');
  };

  const handleRemoveItem = (index: number) => {
    if (items.length <= 1) return;
    setItems((prev) => prev.filter((_, i) => i !== index));
    setItemErrors({});
  };

  const handleItemChange = (
    index: number,
    field: 'description' | 'quantity' | 'unitPrice',
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: value } : item))
    );
    if (itemErrors[index]?.[field]) {
      setItemErrors((prev) => ({
        ...prev,
        [index]: {
          ...prev[index],
          [field]: undefined,
        },
      }));
    }
    clearFieldError('items');
  };

  const parsedItemsForPreview = items.map((item) => ({
    quantity: Number(item.quantity) || 0,
    unitPrice: Number(item.unitPrice) || 0,
  }));
  const liveTotal = computeInvoiceTotal(parsedItemsForPreview);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const payloadCandidate = {
      id: initialData?.id ?? null,
      customerId: customerId ? Number(customerId) : 0,
      invoiceNumber: invoiceNumber.trim(),
      description: description.trim() || null,
      status,
      issuedAt: dateInputToIso(issuedAtDate),
      dueAt: dateInputToIso(dueAtDate),
      items: items.map((item) => ({
        id: item.id ?? null,
        description: item.description.trim(),
        quantity: item.quantity.trim() === '' ? NaN : Number(item.quantity),
        unitPrice: item.unitPrice.trim() === '' ? NaN : Number(item.unitPrice),
      })),
    };

    const validation = validateInvoicePayload(payloadCandidate);
    if (!validation.success || !validation.data) {
      setErrors(validation.errors);
      setItemErrors(validation.itemErrors);
      return;
    }

    setErrors({});
    setItemErrors({});
    setSubmitting(true);
    setApiError(null);
    try {
      await onSave({
        customerId: validation.data.customerId,
        invoiceNumber: validation.data.invoiceNumber,
        description: validation.data.description ?? null,
        status: validation.data.status,
        issuedAt: validation.data.issuedAt ?? null,
        dueAt: validation.data.dueAt ?? null,
        items: validation.data.items,
      });
      onCancel();
    } catch (err: unknown) {
      setApiError(err instanceof Error ? err.message : 'Error al guardar la factura');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col overflow-hidden">
      <div className="p-6 space-y-5 overflow-y-auto">
        {apiError && (
          <AlertBanner variant="error" compact>
            {apiError}
          </AlertBanner>
        )}

        {/* Row 1: Customer & Status */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={customerSelectId}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Cliente *
            </label>
            <select
              id={customerSelectId}
              value={customerId}
              onChange={(e) => {
                setCustomerId(e.target.value);
                clearFieldError('customerId');
              }}
              aria-invalid={errors.customerId ? true : undefined}
              className={`w-full px-3.5 py-2 text-sm rounded-xl border ${
                errors.customerId
                  ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                  : 'border-slate-300 dark:border-slate-700 focus:ring-indigo-500'
              } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100`}
            >
              <option value="">Selecciona un cliente…</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id ?? ''}>
                  #{c.id} - {c.name} {c.lastname} ({c.email})
                </option>
              ))}
            </select>
            {errors.customerId && (
              <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                {errors.customerId}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor={statusSelectId}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Estado
            </label>
            <select
              id={statusSelectId}
              value={status}
              onChange={(e) => setStatus(e.target.value as InvoiceStatus)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            >
              {INVOICE_STATUS_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {INVOICE_STATUS_META[opt].label} ({opt})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Row 2: Invoice Number & Dates */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <div className="flex items-end gap-1.5">
              <FormField
                label="Número de Factura *"
                name="invoiceNumber"
                placeholder="FAC-2026-0001"
                value={invoiceNumber}
                onChange={(val) => {
                  setInvoiceNumber(val);
                  clearFieldError('invoiceNumber');
                }}
                error={errors.invoiceNumber}
                className="flex-1"
              />
              {!isEditing && (
                <button
                  type="button"
                  onClick={() => {
                    setInvoiceNumber(generateInvoiceNumber());
                    clearFieldError('invoiceNumber');
                  }}
                  title="Autogenerar número de factura"
                  className="px-2.5 py-2 mb-0.5 text-xs font-medium rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 transition-colors cursor-pointer shrink-0"
                >
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span className="sr-only">Generar número</span>
                </button>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor={issuedAtId}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Fecha de Emisión
            </label>
            <input
              id={issuedAtId}
              type="date"
              value={issuedAtDate}
              onChange={(e) => setIssuedAtDate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>

          <div>
            <label
              htmlFor={dueAtId}
              className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1"
            >
              Vencimiento (opcional)
            </label>
            <input
              id={dueAtId}
              type="date"
              value={dueAtDate}
              onChange={(e) => setDueAtDate(e.target.value)}
              className="w-full px-3.5 py-2 text-sm rounded-xl border border-slate-300 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
            />
          </div>
        </div>

        {/* Description */}
        <FormField
          label="Descripción / Concepto General (opcional)"
          name="description"
          placeholder="Ej. Servicios de desarrollo e integración API Q4"
          value={description}
          onChange={setDescription}
          error={errors.description}
        />

        {/* Line Items Section */}
        <div className="space-y-3 pt-2 border-t border-slate-100 dark:border-slate-800">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                Ítems de la Factura *
              </h4>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                El total es calculado y validado automáticamente en el servidor.
              </p>
            </div>
            <button
              type="button"
              onClick={handleAddItem}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-indigo-700 dark:text-indigo-300 bg-indigo-50 dark:bg-indigo-950/60 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 border border-indigo-200 dark:border-indigo-800 rounded-xl transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Agregar ítem</span>
            </button>
          </div>

          {errors.items && (
            <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
              {errors.items}
            </p>
          )}

          <div className="space-y-2.5">
            {items.map((item, idx) => {
              const rowErr = itemErrors[idx];
              const lineTotal = computeItemLineTotal({
                quantity: Number(item.quantity) || 0,
                unitPrice: Number(item.unitPrice) || 0,
              });

              return (
                <div
                  key={item.key}
                  className="p-3 rounded-xl bg-slate-50/80 dark:bg-slate-800/40 border border-slate-200 dark:border-slate-800 space-y-2"
                >
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-start">
                    <div className="sm:col-span-6">
                      <label
                        htmlFor={`${item.key}-desc`}
                        className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                      >
                        Descripción #{idx + 1} *
                      </label>
                      <input
                        id={`${item.key}-desc`}
                        type="text"
                        placeholder="Ej. Licencia anual / Consultoría"
                        value={item.description}
                        onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                        className={`w-full px-3 py-1.5 text-xs sm:text-sm rounded-lg border ${
                          rowErr?.description
                            ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                            : 'border-slate-300 dark:border-slate-700 focus:ring-indigo-500'
                        } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100`}
                      />
                      {rowErr?.description && (
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                          {rowErr.description}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-2">
                      <label
                        htmlFor={`${item.key}-qty`}
                        className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                      >
                        Cant. *
                      </label>
                      <input
                        id={`${item.key}-qty`}
                        type="number"
                        min={1}
                        step={1}
                        value={item.quantity}
                        onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                        className={`w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg border tabular-nums ${
                          rowErr?.quantity
                            ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                            : 'border-slate-300 dark:border-slate-700 focus:ring-indigo-500'
                        } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100`}
                      />
                      {rowErr?.quantity && (
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                          {rowErr.quantity}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-3">
                      <label
                        htmlFor={`${item.key}-price`}
                        className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1"
                      >
                        Precio Unit. *
                      </label>
                      <input
                        id={`${item.key}-price`}
                        type="number"
                        min={0}
                        step="0.01"
                        value={item.unitPrice}
                        onChange={(e) => handleItemChange(idx, 'unitPrice', e.target.value)}
                        className={`w-full px-2.5 py-1.5 text-xs sm:text-sm rounded-lg border tabular-nums ${
                          rowErr?.unitPrice
                            ? 'border-rose-300 dark:border-rose-700 focus:ring-rose-500'
                            : 'border-slate-300 dark:border-slate-700 focus:ring-indigo-500'
                        } focus:outline-none focus:ring-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100`}
                      />
                      {rowErr?.unitPrice && (
                        <p className="text-[11px] text-rose-600 dark:text-rose-400 mt-1">
                          {rowErr.unitPrice}
                        </p>
                      )}
                    </div>

                    <div className="sm:col-span-1 flex sm:flex-col items-center sm:items-end justify-between sm:pt-5 gap-2">
                      <button
                        type="button"
                        onClick={() => handleRemoveItem(idx)}
                        disabled={items.length <= 1}
                        aria-label={`Eliminar ítem ${idx + 1}`}
                        title={
                          items.length <= 1
                            ? 'La factura requiere al menos un ítem'
                            : 'Eliminar ítem'
                        }
                        className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg disabled:opacity-30 disabled:cursor-not-allowed transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    <span>
                      Subtotal línea:{' '}
                      <strong className="font-mono text-slate-800 dark:text-slate-200">
                        {formatCurrency(lineTotal)}
                      </strong>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-indigo-50/70 dark:bg-indigo-950/30 border border-indigo-100 dark:border-indigo-900/50">
            <span className="text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
              Total Estimado
            </span>
            <span className="text-lg font-extrabold font-mono tabular-nums text-indigo-700 dark:text-indigo-300">
              {formatCurrency(liveTotal)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="px-6 py-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/30 flex items-center justify-end gap-3 shrink-0">
        <button
          type="button"
          onClick={onCancel}
          className="px-4 py-2 text-xs font-medium text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-slate-400 cursor-pointer"
        >
          Cancelar
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-1.5 px-5 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" aria-hidden="true" />
          <span>
            {submitting
              ? 'Guardando…'
              : isEditing
              ? 'Guardar Cambios'
              : 'Emitir Factura'}
          </span>
        </button>
      </div>
    </form>
  );
};
