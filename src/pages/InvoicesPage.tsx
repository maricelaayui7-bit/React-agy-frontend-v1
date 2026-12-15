import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  Eye,
  FilePlus2,
  FileText,
  FilterX,
  LogIn,
  RefreshCw,
  Search,
  X,
} from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { extractErrorMessage } from '../api/client';
import type { InvoicePayload } from '../api/invoice.api';
import { useAuthStore } from '../stores/useAuthStore';
import { useCustomerStore } from '../stores/useCustomerStore';
import { useInvoiceStore } from '../stores/useInvoiceStore';
import { useToastStore } from '../stores/useToastStore';
import type { InvoiceDto, InvoiceStatus } from '../types';
import { INVOICE_STATUS_META, formatCurrency } from '../utils/invoice';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Pagination } from '../components/Pagination';
import { InvoiceDetailModal } from '../components/invoices/InvoiceDetailModal';
import { InvoiceModal } from '../components/invoices/InvoiceModal';
import { InvoicesTable } from '../components/invoices/InvoicesTable';

type StatusFilter = 'ALL' | InvoiceStatus;

const STATUS_FILTER_PILLS: readonly { value: StatusFilter; label: string }[] = [
  { value: 'ALL', label: 'Todas' },
  { value: 'PENDING', label: 'Pendientes' },
  { value: 'PAID', label: 'Pagadas' },
  { value: 'OVERDUE', label: 'Vencidas' },
  { value: 'CANCELLED', label: 'Anuladas' },
] as const;

const DEFAULT_SORT = 'issuedAt,desc';

export const InvoicesPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawCustomerParam = searchParams.get('customerId');
  const selectedCustomerId = useMemo(() => {
    if (!rawCustomerParam) return null;
    const parsed = Number(rawCustomerParam);
    return Number.isInteger(parsed) && parsed > 0 ? parsed : null;
  }, [rawCustomerParam]);

  const { isAuthenticated, isAdmin } = useAuthStore(
    useShallow((s) => ({
      isAuthenticated: s.isAuthenticated,
      isAdmin: s.isAdmin,
    }))
  );
  const showToast = useToastStore((s) => s.showToast);

  const {
    customers,
    fetchCustomers,
    clearCustomers,
  } = useCustomerStore(
    useShallow((s) => ({
      customers: s.customers,
      fetchCustomers: s.fetchCustomers,
      clearCustomers: s.clearCustomers,
    }))
  );

  const {
    invoices,
    totalElements,
    totalPages,
    loading,
    fetchInvoices,
    fetchInvoicesPage,
    fetchInvoicesByCustomer,
    createInvoice,
    updateInvoice,
    deleteInvoice,
    clearInvoices,
  } = useInvoiceStore(
    useShallow((s) => ({
      invoices: s.invoices,
      totalElements: s.totalElements,
      totalPages: s.totalPages,
      loading: s.loading,
      fetchInvoices: s.fetchInvoices,
      fetchInvoicesPage: s.fetchInvoicesPage,
      fetchInvoicesByCustomer: s.fetchInvoicesByCustomer,
      createInvoice: s.createInvoice,
      updateInvoice: s.updateInvoice,
      deleteInvoice: s.deleteInvoice,
      clearInvoices: s.clearInvoices,
    }))
  );

  const [searchTerm, setSearchTerm] = useState<string>('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('ALL');
  const [page, setPage] = useState<number>(0);
  const [pageSize, setPageSize] = useState<number>(10);

  const [formModalOpen, setFormModalOpen] = useState<boolean>(false);
  const [selectedInvoice, setSelectedInvoice] = useState<InvoiceDto | null>(null);

  const [detailModalOpen, setDetailModalOpen] = useState<boolean>(false);
  const [detailInvoice, setDetailInvoice] = useState<InvoiceDto | null>(null);

  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [invoiceToDelete, setInvoiceToDelete] = useState<InvoiceDto | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const isPagedMode = selectedCustomerId === null && statusFilter === 'ALL';

  const loadData = useCallback(async () => {
    if (!isAuthenticated) {
      clearInvoices();
      clearCustomers();
      return;
    }

    try {
      const invoiceLoader =
        selectedCustomerId !== null
          ? fetchInvoicesByCustomer(selectedCustomerId)
          : statusFilter !== 'ALL'
          ? fetchInvoices()
          : fetchInvoicesPage({
              page,
              size: pageSize,
              sort: DEFAULT_SORT,
              search: deferredSearch.trim() || undefined,
            });

      await Promise.all([
        invoiceLoader,
        customers.length === 0 ? fetchCustomers() : Promise.resolve(),
      ]);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al cargar facturación');
    }
  }, [
    isAuthenticated,
    selectedCustomerId,
    statusFilter,
    page,
    pageSize,
    deferredSearch,
    customers.length,
    fetchInvoices,
    fetchInvoicesPage,
    fetchInvoicesByCustomer,
    fetchCustomers,
    clearInvoices,
    clearCustomers,
    showToast,
  ]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCustomerFilterChange = (value: string) => {
    setPage(0);
    if (!value) {
      const next = new URLSearchParams(searchParams);
      next.delete('customerId');
      setSearchParams(next);
    } else {
      setSearchParams({ customerId: value });
    }
  };

  const handleClearFilters = () => {
    setSearchTerm('');
    setStatusFilter('ALL');
    setPage(0);
    if (selectedCustomerId !== null) {
      const next = new URLSearchParams(searchParams);
      next.delete('customerId');
      setSearchParams(next);
    }
  };

  const handleOpenCreate = useCallback(() => {
    setSelectedInvoice(null);
    setFormModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((invoice: InvoiceDto) => {
    setSelectedInvoice(invoice);
    setFormModalOpen(true);
  }, []);

  const handleOpenDetail = useCallback((invoice: InvoiceDto) => {
    setDetailInvoice(invoice);
    setDetailModalOpen(true);
  }, []);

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
    await loadData();
  };

  const handleRequestDelete = useCallback(
    (invoice: InvoiceDto) => {
      if (!isAdmin) {
        showToast(
          'Solo los administradores (ROLE_ADMIN) tienen permisos para eliminar facturas.',
          'warning',
          'Permiso Denegado',
          5000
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
        `La factura "${invoiceToDelete.invoiceNumber}" ha sido eliminada.`,
        'success',
        'Factura Eliminada',
        5000
      );
      setConfirmOpen(false);
      setInvoiceToDelete(null);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar factura');
    } finally {
      setDeleting(false);
    }
  };

  const displayedInvoices = useMemo(() => {
    if (isPagedMode) return invoices;

    const q = deferredSearch.trim().toLowerCase();
    const filtered = invoices.filter((inv) => {
      if (statusFilter !== 'ALL' && inv.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      const statusLabel = inv.status ? INVOICE_STATUS_META[inv.status]?.label.toLowerCase() ?? '' : '';
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.description?.toLowerCase().includes(q) ?? false) ||
        (inv.customerName?.toLowerCase().includes(q) ?? false) ||
        statusLabel.includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      const timeA = a.issuedAt ? new Date(a.issuedAt).getTime() : 0;
      const timeB = b.issuedAt ? new Date(b.issuedAt).getTime() : 0;
      return timeB - timeA;
    });
  }, [invoices, isPagedMode, deferredSearch, statusFilter]);

  const activeCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId]
  );

  const hasActiveFilters =
    searchTerm.trim() !== '' || statusFilter !== 'ALL' || selectedCustomerId !== null;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6 animate-fadeIn">
      {/* Encabezado limpio estilo Gestión de Facturas */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5">
            <FileText className="w-6 h-6 text-indigo-600 dark:text-indigo-400 shrink-0" aria-hidden="true" />
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              Gestión de Facturas
            </h1>
          </div>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {activeCustomer
              ? `Facturas asociadas a ${activeCustomer.name} ${activeCustomer.lastname} (#${activeCustomer.id}).`
              : isAdmin
              ? 'Administra las facturas emitidas, sus estados de cobro y detalle de ítems.'
              : 'Consulta las facturas emitidas y su detalle de ítems en modo solo lectura.'}
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-center">
          {isAuthenticated && !isAdmin && (
            <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-indigo-50 dark:bg-indigo-500/12 border border-indigo-200 dark:border-indigo-500/30 text-indigo-700 dark:text-indigo-300 text-xs sm:text-sm font-semibold">
              <Eye className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Solo lectura</span>
            </span>
          )}

          {isAdmin && (
            <>
              <button
                type="button"
                onClick={loadData}
                disabled={loading}
                aria-label="Actualizar facturas"
                title="Actualizar facturas"
                className="p-2.5 text-slate-600 dark:text-slate-300 bg-white dark:bg-[#111526] hover:bg-slate-50 dark:hover:bg-[#181d33] border border-slate-200 dark:border-slate-700/80 rounded-xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 cursor-pointer"
              >
                <RefreshCw
                  aria-hidden="true"
                  className={`w-4 h-4 ${
                    loading ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-400 text-white text-xs sm:text-sm font-semibold rounded-xl shadow-sm shadow-indigo-500/20 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                <span>Nueva Factura</span>
              </button>
            </>
          )}
        </div>
      </div>

      {!isAuthenticated && (
        <AlertBanner variant="warning" title="Sesión Requerida" className="rounded-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              Inicia sesión para consultar las facturas protegidas por Spring Security.
            </span>
            <NavLink
              to="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs shrink-0 self-start sm:self-auto focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 transition-colors"
            >
              <LogIn className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Ir a Login</span>
            </NavLink>
          </div>
        </AlertBanner>
      )}

      {/* Barra única: Buscador a la izquierda + Selector de clientes y píldoras a la derecha */}
      <div className="flex flex-col lg:flex-row lg:items-center gap-3">
        <div className="flex-1 min-w-0 rounded-2xl border border-slate-200 dark:border-slate-800/90 bg-white dark:bg-[#0e1220] p-2">
          <div className="relative flex items-center">
            <Search
              aria-hidden="true"
              className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3.5 pointer-events-none"
            />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setPage(0);
              }}
              placeholder="Buscar por número, cliente, descripción o estado..."
              aria-label="Buscar facturas"
              className="w-full pl-10 pr-9 py-2 text-sm rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-[#0b0e1a] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-indigo-500/70 focus:ring-2 focus:ring-indigo-500/20 transition-all"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => {
                  setSearchTerm('');
                  setPage(0);
                }}
                aria-label="Limpiar búsqueda"
                className="absolute right-2.5 p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <div className="relative">
            <select
              aria-label="Filtrar por cliente"
              value={selectedCustomerId ?? ''}
              onChange={(e) => handleCustomerFilterChange(e.target.value)}
              className="appearance-none pl-3.5 pr-8 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700/80 bg-white dark:bg-[#111526] text-slate-800 dark:text-slate-100 hover:border-indigo-400/60 dark:hover:border-indigo-500/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
            >
              <option value="">Todos los clientes</option>
              {customers.map((c) => (
                <option key={c.id} value={c.id ?? ''}>
                  {c.name} {c.lastname} (#{c.id})
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none w-3.5 h-3.5 text-slate-400 dark:text-slate-300 absolute right-2.5 top-1/2 -translate-y-1/2"
            />
          </div>

          <div
            role="group"
            aria-label="Filtrar por estado"
            className="flex flex-wrap items-center gap-1.5"
          >
            {STATUS_FILTER_PILLS.map((pill) => {
              const isActive = statusFilter === pill.value;
              return (
                <button
                  key={pill.value}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => {
                    setStatusFilter(pill.value);
                    setPage(0);
                  }}
                  className={`px-3 py-2 rounded-xl text-xs font-semibold whitespace-nowrap border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                    isActive
                      ? 'bg-indigo-600 dark:bg-indigo-500 text-white border-indigo-600 dark:border-indigo-400 shadow-sm shadow-indigo-500/25'
                      : 'bg-white dark:bg-[#14182a] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:border-indigo-400/50 dark:hover:border-slate-600 hover:bg-slate-50 dark:hover:bg-[#1a1f36]'
                  }`}
                >
                  {pill.label}
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={handleClearFilters}
              title="Limpiar filtros"
              aria-label="Limpiar filtros"
              className="p-2 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white bg-white dark:bg-[#14182a] border border-slate-200 dark:border-slate-700/80 rounded-xl transition-colors cursor-pointer"
            >
              <FilterX className="w-4 h-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      {/* Tabla de Facturas */}
      <div className="bg-white dark:bg-[#0f1322] rounded-2xl border border-slate-200 dark:border-slate-800/90 shadow-xs overflow-hidden transition-colors">
        <InvoicesTable
          invoices={displayedInvoices}
          loading={loading}
          isAuthenticated={isAuthenticated}
          isAdmin={isAdmin}
          onView={handleOpenDetail}
          onEdit={handleOpenEdit}
          onDelete={handleRequestDelete}
        />

        {isPagedMode && isAuthenticated && (
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            totalElements={totalElements}
            pageSize={pageSize}
            onPageChange={setPage}
            onPageSizeChange={(newSize) => {
              setPageSize(newSize);
              setPage(0);
            }}
            loading={loading}
          />
        )}
      </div>

      <InvoiceDetailModal
        isOpen={detailModalOpen}
        onClose={() => {
          setDetailModalOpen(false);
          setDetailInvoice(null);
        }}
        invoice={detailInvoice}
        isAdmin={isAdmin}
        onEdit={handleOpenEdit}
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
        defaultCustomerId={selectedCustomerId}
      />

      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar factura del sistema?"
        message={`Esta acción eliminará permanentemente la factura "${invoiceToDelete?.invoiceNumber}" y todos sus ítems asociados.`}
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
