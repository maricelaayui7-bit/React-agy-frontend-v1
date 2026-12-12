import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { FilePlus2, RefreshCw } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { extractErrorMessage } from '../../api/client';
import type { InvoicePayload } from '../../api/invoice.api';
import { useAuthStore } from '../../stores/useAuthStore';
import { useCustomerStore } from '../../stores/useCustomerStore';
import { useInvoiceStore } from '../../stores/useInvoiceStore';
import { useToastStore } from '../../stores/useToastStore';
import type { InvoiceDto } from '../../types';
import { formatCurrency } from '../../utils/invoice';
import { AlertBanner } from '../AlertBanner';
import { ConfirmDialog } from '../ConfirmDialog';
import { SearchInput } from '../SearchInput';
import { InvoiceDetailModal } from '../invoices/InvoiceDetailModal';
import { InvoiceModal } from '../invoices/InvoiceModal';
import { InvoicesTable } from '../invoices/InvoicesTable';
import { WizardNavigation } from './WizardNavigation';

interface Step4InvoicesProps {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep4Invoices: React.FC<Step4InvoicesProps> = ({ onNext, onPrev }) => {
  const { isAuthenticated, isAdmin, user } = useAuthStore(
    useShallow((s) => ({
      isAuthenticated: s.isAuthenticated,
      isAdmin: s.isAdmin,
      user: s.user,
    }))
  );
  const showToast = useToastStore((s) => s.showToast);

  const { customers, fetchCustomers, clearCustomers } = useCustomerStore(
    useShallow((s) => ({
      customers: s.customers,
      fetchCustomers: s.fetchCustomers,
      clearCustomers: s.clearCustomers,
    }))
  );

  const {
    invoices,
    loading,
    fetchInvoices: loadInvoices,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    clearInvoices,
  } = useInvoiceStore(
    useShallow((s) => ({
      invoices: s.invoices,
      loading: s.loading,
      fetchInvoices: s.fetchInvoices,
      createInvoice: s.createInvoice,
      updateInvoice: s.updateInvoice,
      deleteInvoice: s.deleteInvoice,
      clearInvoices: s.clearInvoices,
    }))
  );

  const [searchTerm, setSearchTerm] = useState<string>('');
  const deferredSearch = useDeferredValue(searchTerm);

  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDto | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);
  const [detailInvoice, setDetailInvoice] = useState<InvoiceDto | null>(null);

  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<InvoiceDto | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchAll = useCallback(async () => {
    if (!isAuthenticated) {
      clearInvoices();
      clearCustomers();
      return;
    }
    try {
      await Promise.all([
        loadInvoices(),
        customers.length === 0 ? fetchCustomers() : Promise.resolve(),
      ]);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al cargar facturas');
    }
  }, [
    isAuthenticated,
    loadInvoices,
    fetchCustomers,
    customers.length,
    clearInvoices,
    clearCustomers,
    showToast,
  ]);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const handleSaveInvoice = async (payload: InvoicePayload) => {
    if (selectedInvoice?.id) {
      const updated = await updateInvoice(selectedInvoice.id, payload);
      showToast(
        `Factura "${updated.invoiceNumber}" actualizada correctamente.`,
        'success',
        'Factura Actualizada',
        5000
      );
    } else {
      const created = await createInvoice(payload);
      showToast(
        `Factura "${created.invoiceNumber}" emitida por ${formatCurrency(created.total)}.`,
        'success',
        'Factura Emitida',
        5000
      );
    }
  };

  const handleRequestDelete = useCallback(
    (invoice: InvoiceDto) => {
      if (!isAdmin) {
        showToast(
          'Solo usuarios con rol ROLE_ADMIN pueden eliminar facturas (HTTP 403)',
          'warning',
          'Permiso Denegado'
        );
        return;
      }
      setInvoiceToDelete(invoice);
      setConfirmOpen(true);
    },
    [isAdmin, showToast]
  );

  const handleConfirmDelete = async () => {
    if (!invoiceToDelete?.id) return;
    setDeleting(true);
    try {
      await deleteInvoice(invoiceToDelete.id);
      showToast(
        `Factura "${invoiceToDelete.invoiceNumber}" eliminada correctamente.`,
        'success',
        'Factura Eliminada',
        5000
      );
      setConfirmOpen(false);
      setInvoiceToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar factura');
    } finally {
      setDeleting(false);
    }
  };

  const filteredInvoices = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    if (!q) return invoices;
    return invoices.filter(
      (inv) =>
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.customerName?.toLowerCase().includes(q) ?? false) ||
        (inv.description?.toLowerCase().includes(q) ?? false)
    );
  }, [invoices, deferredSearch]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Paso 4 de 6
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                Módulo de Facturación (/api/invoices)
              </h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Consulta de facturas e ítems para cualquier usuario autenticado y emisión/edición para administradores.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchAll}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refrescar</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={() => {
                  setSelectedInvoice(null);
                  setFormModalOpen(true);
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4" />
                <span>Nueva Factura</span>
              </button>
            )}
          </div>
        </div>

        {!isAuthenticated ? (
          <AlertBanner variant="warning" title="Requiere Autenticación (HTTP 401)" className="mt-6">
            Los endpoints de facturación están protegidos por Spring Security. Regresa al Paso 2 e inicia sesión como Administrador o Usuario Estándar.
          </AlertBanner>
        ) : !isAdmin ? (
          <AlertBanner variant="info" compact className="mt-6">
            Conectado como <strong>{user?.name} (ROLE_USER)</strong>: Tienes permiso de consulta (`GET`), pero la creación, edición y eliminación de facturas están restringidas a `ROLE_ADMIN`.
          </AlertBanner>
        ) : null}

        <div className="mt-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Buscar factura por número, cliente o concepto..."
              className="max-w-sm"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
              {filteredInvoices.length} factura{filteredInvoices.length !== 1 ? 's' : ''} cargadas
            </span>
          </div>

          <InvoicesTable
            invoices={filteredInvoices}
            loading={loading}
            isAuthenticated={isAuthenticated}
            isAdmin={isAdmin}
            onView={(inv) => {
              setDetailInvoice(inv);
              setDetailModalOpen(true);
            }}
            onEdit={(inv) => {
              setSelectedInvoice(inv);
              setFormModalOpen(true);
            }}
            onDelete={handleRequestDelete}
            compact
            bordered
          />
        </div>

        <WizardNavigation
          onPrev={onPrev}
          onNext={onNext}
          nextLabel="Continuar al Paso 5: Módulo de Usuarios"
        />
      </div>

      <InvoiceDetailModal
        isOpen={detailModalOpen}
        onClose={() => {
          setDetailModalOpen(false);
          setDetailInvoice(null);
        }}
        invoice={detailInvoice}
        isAdmin={isAdmin}
        onEdit={(inv) => {
          setSelectedInvoice(inv);
          setFormModalOpen(true);
        }}
      />

      <InvoiceModal
        isOpen={formModalOpen}
        onClose={() => {
          setFormModalOpen(false);
          setSelectedInvoice(null);
        }}
        onSave={handleSaveInvoice}
        initialData={selectedInvoice}
        customers={customers}
      />

      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar factura del sistema?"
        message={`Esta acción eliminará permanentemente la factura "${invoiceToDelete?.invoiceNumber}".`}
        confirmLabel="Eliminar definitivamente"
        cancelLabel="Cancelar"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setInvoiceToDelete(null);
        }}
      />
    </div>
  );
};
