import React, { useState, useEffect, useCallback, useMemo, useDeferredValue } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Users, UserPlus, RefreshCw, LogIn } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { extractErrorMessage } from '../api/client';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useCustomerStore } from '../stores/useCustomerStore';
import type { CustomerDto } from '../types';
import { PageHeader } from '../components/PageHeader';
import { AlertBanner } from '../components/AlertBanner';
import { SearchInput } from '../components/SearchInput';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { CustomerModal } from '../components/customers/CustomerModal';
import { CustomersTable } from '../components/customers/CustomersTable';

export const CustomersPage: React.FC = () => {
  const navigate = useNavigate();
  const { isAuthenticated, isAdmin } = useAuthStore(
    useShallow((s) => ({
      isAuthenticated: s.isAuthenticated,
      isAdmin: s.isAdmin,
    }))
  );
  const showToast = useToastStore((s) => s.showToast);
  const {
    customers,
    loading,
    fetchCustomers: loadCustomers,
    createCustomer,
    updateCustomer,
    deleteCustomer,
    clearCustomers,
  } = useCustomerStore(
    useShallow((s) => ({
      customers: s.customers,
      loading: s.loading,
      fetchCustomers: s.fetchCustomers,
      createCustomer: s.createCustomer,
      updateCustomer: s.updateCustomer,
      deleteCustomer: s.deleteCustomer,
      clearCustomers: s.clearCustomers,
    }))
  );

  const [searchTerm, setSearchTerm] = useState<string>('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [selectedCustomer, setSelectedCustomer] = useState<CustomerDto | null>(null);

  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [customerToDelete, setCustomerToDelete] = useState<CustomerDto | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchCustomers = useCallback(async () => {
    if (!isAuthenticated) {
      clearCustomers();
      return;
    }
    try {
      await loadCustomers();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al cargar clientes');
    }
  }, [isAuthenticated, loadCustomers, clearCustomers, showToast]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleOpenCreate = useCallback(() => {
    setSelectedCustomer(null);
    setModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((customer: CustomerDto) => {
    setSelectedCustomer(customer);
    setModalOpen(true);
  }, []);

  const handleViewInvoices = useCallback(
    (customer: CustomerDto) => {
      if (customer.id) {
        navigate(`/invoices?customerId=${customer.id}`);
      }
    },
    [navigate]
  );

  const handleSaveCustomer = async (data: CustomerDto) => {
    if (selectedCustomer?.id) {
      const updated = await updateCustomer(selectedCustomer.id, data);
      showToast(
        `Cliente "${updated.name} ${updated.lastname}" modificado exitosamente.`,
        'success',
        'Cliente Modificado',
        5000
      );
    } else {
      const created = await createCustomer(data);
      showToast(
        `Cliente "${created.name} ${created.lastname}" creado con ID #${created.id}.`,
        'success',
        'Cliente Creado',
        5000
      );
    }
  };

  const handleRequestDelete = useCallback(
    (customer: CustomerDto) => {
      if (!isAdmin) {
        showToast(
          'Solo los administradores (ROLE_ADMIN) tienen permisos para eliminar clientes.',
          'warning',
          'Permiso Denegado',
          5000
        );
        return;
      }
      setCustomerToDelete(customer);
      setConfirmOpen(true);
    },
    [isAdmin, showToast]
  );

  const handleConfirmDelete = async () => {
    if (!customerToDelete?.id) return;

    setDeleting(true);
    try {
      await deleteCustomer(customerToDelete.id);
      showToast(
        `El cliente "${customerToDelete.name} ${customerToDelete.lastname}" ha sido eliminado.`,
        'success',
        'Cliente Eliminado',
        5000
      );
      setConfirmOpen(false);
      setCustomerToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar cliente');
    } finally {
      setDeleting(false);
    }
  };

  const filteredCustomers = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.lastname.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        (c.phone && c.phone.toLowerCase().includes(q))
    );
  }, [customers, deferredSearch]);

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        icon={Users}
        title="Gestión de Clientes"
        subtitle="Consulta y administración de clientes sincronizada con Spring Data JPA."
        actions={
          <>
            <button
              type="button"
              onClick={fetchCustomers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                aria-hidden="true"
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-indigo-600 dark:text-indigo-400' : ''}`}
              />
              <span>Actualizar</span>
            </button>

            {isAdmin && (
              <button
                type="button"
                onClick={handleOpenCreate}
                className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500 cursor-pointer"
              >
                <UserPlus className="w-4 h-4" aria-hidden="true" />
                <span>Nuevo Cliente</span>
              </button>
            )}
          </>
        }
      />

      {!isAuthenticated ? (
        <AlertBanner variant="warning" title="Sesión Requerida" className="rounded-2xl">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <span>
              Inicia sesión desde el Asistente Wizard o la pantalla de Login para consultar los clientes protegidos por Spring Security.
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
          Conectado con rol <strong>ROLE_USER</strong>: Permiso de solo lectura. Edición y creación requieren <strong>ROLE_ADMIN</strong>.
        </AlertBanner>
      ) : null}

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Buscar por nombre, apellido, correo o teléfono..."
          />
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
            Mostrando {filteredCustomers.length} de {customers.length} clientes
          </div>
        </div>

        <CustomersTable
          customers={filteredCustomers}
          loading={loading}
          isAuthenticated={isAuthenticated}
          isAdmin={isAdmin}
          onViewInvoices={handleViewInvoices}
          onEdit={handleOpenEdit}
          onDelete={handleRequestDelete}
        />
      </div>

      <CustomerModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveCustomer}
        initialData={selectedCustomer}
      />

      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar cliente del sistema?"
        message={`Esta acción eliminará de forma irreversible el registro de "${customerToDelete?.name} ${customerToDelete?.lastname}" (${customerToDelete?.email}).`}
        confirmLabel="Eliminar definitivamente"
        cancelLabel="Cancelar"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setCustomerToDelete(null);
        }}
      />
    </div>
  );
};
