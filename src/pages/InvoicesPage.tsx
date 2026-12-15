import React, { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { NavLink, useSearchParams } from 'react-router-dom';
import {
  ChevronDown,
  FilePlus2,
  FilterX,
  LogIn,
  Receipt,
  RefreshCw,
} from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { extractErrorMessage } from '../api/client';
import type { InvoicePayload } from '../api/invoice.api';
import { useAuthStore } from '../stores/useAuthStore';
import { useCustomerStore } from '../stores/useCustomerStore';
import { useInvoiceStore } from '../stores/useInvoiceStore';
import { useToastStore } from '../stores/useToastStore';
import type { InvoiceDto, InvoiceStatus } from '../types';
import { formatCurrency } from '../utils/invoice';
import { AlertBanner } from '../components/AlertBanner';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { PageHeader } from '../components/PageHeader';
import { Pagination } from '../components/Pagination';
import { SearchInput } from '../components/SearchInput';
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

const SORT_OPTIONS = [
  { value: 'issuedAt,desc', label: 'Emisión (más reciente)' },
  { value: 'issuedAt,asc', label: 'Emisión (más antigua)' },
  { value: 'invoiceNumber,asc', label: 'Nº Factura (A-Z)' },
  { value: 'total,desc', label: 'Total (mayor a menor)' },
  { value: 'id,asc', label: 'ID (ascendente)' },
] as const;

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
  const [sort, setSort] = useState<string>('issuedAt,desc');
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
              sort,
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
    sort,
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
    setSort('issuedAt,desc');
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
      return (
        inv.invoiceNumber.toLowerCase().includes(q) ||
        (inv.description?.toLowerCase().includes(q) ?? false) ||
        (inv.customerName?.toLowerCase().includes(q) ?? false)
      );
    });

    const [sortField, sortDir] = sort.split(',');
    const direction = sortDir === 'asc' ? 1 : -1;

    return [...filtered].sort((a, b) => {
      if (sortField === 'total') {
        return ((a.total ?? 0) - (b.total ?? 0)) * direction;
      }
      if (sortField === 'invoiceNumber') {
        return a.invoiceNumber.localeCompare(b.invoiceNumber) * direction;
      }
      if (sortField === 'issuedAt') {
        const timeA = a.issuedAt ? new Date(a.issuedAt).getTime() : 0;
        const timeB = b.issuedAt ? new Date(b.issuedAt).getTime() : 0;
        return (timeA - timeB) * direction;
      }
      return ((a.id ?? 0) - (b.id ?? 0)) * direction;
    });
  }, [invoices, isPagedMode, deferredSearch, statusFilter, sort]);

  const summary = useMemo(() => {
    let paidTotal = 0;
    let pendingTotal = 0;
    let overdueTotal = 0;

    for (const inv of displayedInvoices) {
      const total = inv.total ?? 0;
      if (inv.status === 'PAID') {
        paidTotal += total;
      } else if (inv.status === 'OVERDUE') {
        overdueTotal += total;
      } else if (inv.status === 'PENDING' || inv.status === 'DRAFT') {
        pendingTotal += total;
      }
    }

    return {
      count: isPagedMode ? totalElements : displayedInvoices.length,
      paidTotal,
      pendingTotal,
      overdueTotal,
    };
  }, [displayedInvoices, isPagedMode, totalElements]);

  const activeCustomer = useMemo(
    () => customers.find((c) => c.id === selectedCustomerId) ?? null,
    [customers, selectedCustomerId]
  );

  const hasActiveFilters =
    searchTerm.trim() !== '' || statusFilter !== 'ALL' || selectedCustomerId !== null;

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        icon={Receipt}
        title="Sistema de Facturación"
        subtitle={
          activeCustomer
            ? `Facturas asociadas a ${activeCustomer.name} ${activeCustomer.lastname} (#${activeCustomer.id})`
            : 'Emisión, seguimiento de cobros y detalle de ítems conectado con Spring Boot.'
        }
        actions={
          <>
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                aria-hidden="true"
                className={`w-3.5 h-3.5 ${
                  loading ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''
                }`}
              />
              <span>Actualizar</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              >
                <FilePlus2 className="w-4 h-4" aria-hidden="true" />
                <span>Nueva Factura</span>
              </button>
            )}
          </>
        }
      />

      {!isAuthenticated ? (
        <AlertBanner variant="warning" title="Sesión Requerida" className="rounded-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              Inicia sesión desde el Asistente Wizard o la pantalla de Login para consultar las facturas protegidas por Spring Security.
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
      ) : !isAdmin ? (
        <AlertBanner variant="info" compact>
          Conectado con rol <strong>ROLE_USER</strong>: Permiso de consulta y visualización de detalle. Crear, editar o eliminar facturas requiere <strong>ROLE_ADMIN</strong>.
        </AlertBanner>
      ) : null}

      {isAuthenticated && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400 dark:text-slate-500">
              {isPagedMode ? 'Total Facturas' : 'Facturas Filtradas'}
            </p>
            <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1 tabular-nums">
              {summary.count}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">
              Pagadas (en vista)
            </p>
            <p className="text-2xl font-extrabold font-mono text-emerald-700 dark:text-emerald-300 mt-1 tabular-nums">
              {formatCurrency(summary.paidTotal)}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-amber-600 dark:text-amber-400">
              Por Cobrar (en vista)
            </p>
            <p className="text-2xl font-extrabold font-mono text-amber-700 dark:text-amber-300 mt-1 tabular-nums">
              {formatCurrency(summary.pendingTotal)}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-2xs">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-rose-600 dark:text-rose-400">
              Vencidas (en vista)
            </p>
            <p className="text-2xl font-extrabold font-mono text-rose-700 dark:text-rose-300 mt-1 tabular-nums">
              {formatCurrency(summary.overdueTotal)}
            </p>
          </div>
        </div>
      )}

      <div className="bg-white dark:bg-[#0f1322] rounded-2xl border border-slate-200 dark:border-slate-800/90 shadow-xs overflow-hidden transition-colors">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800/90 space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <SearchInput
              value={searchTerm}
              onChange={(val) => {
                setSearchTerm(val);
                setPage(0);
              }}
              placeholder="Buscar por Nº factura, cliente o descripción..."
              className="lg:max-w-sm"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="relative">
                <select
                  aria-label="Ordenar facturas"
                  value={sort}
                  onChange={(e) => {
                    setSort(e.target.value);
                    setPage(0);
                  }}
                  className="appearance-none pl-3.5 pr-8 py-2 text-xs font-medium rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#14182a] text-slate-700 dark:text-slate-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
                <ChevronDown
                  aria-hidden="true"
                  className="pointer-events-none w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-1/2 -translate-y-1/2"
                />
              </div>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-colors cursor-pointer"
                >
                  <FilterX className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Limpiar</span>
                </button>
              )}
            </div>
          </div>

          {/* Barra de filtro por cliente + píldoras de estado */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative">
              <select
                aria-label="Filtrar por cliente"
                value={selectedCustomerId ?? ''}
                onChange={(e) => handleCustomerFilterChange(e.target.value)}
                className="appearance-none pl-4 pr-9 py-2 text-xs sm:text-sm font-semibold rounded-xl border border-slate-200 dark:border-slate-700/80 bg-slate-50 dark:bg-[#111526] text-slate-800 dark:text-slate-100 hover:border-indigo-400/60 dark:hover:border-indigo-500/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 transition-colors cursor-pointer"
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
                className="pointer-events-none w-4 h-4 text-slate-400 dark:text-slate-300 absolute right-3 top-1/2 -translate-y-1/2"
              />
            </div>

            <div
              role="group"
              aria-label="Filtrar por estado"
              className="flex flex-wrap items-center gap-2"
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
                    className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 ${
                      isActive
                        ? 'bg-indigo-600 dark:bg-indigo-500 text-white border-indigo-600 dark:border-indigo-400 shadow-sm shadow-indigo-500/25'
                        : 'bg-slate-50 dark:bg-[#14182a] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700/80 hover:border-indigo-400/50 dark:hover:border-slate-600 hover:bg-slate-100 dark:hover:bg-[#1a1f36]'
                    }`}
                  >
                    {pill.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
            {isPagedMode
              ? `Mostrando ${displayedInvoices.length} de ${totalElements} facturas`
              : `Mostrando ${displayedInvoices.length} facturas coincidentes`}
          </div>
        </div>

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
