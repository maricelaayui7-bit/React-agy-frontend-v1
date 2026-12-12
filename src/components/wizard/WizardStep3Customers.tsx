import React, { useState, useEffect, useCallback, useMemo, useDeferredValue } from 'react';
import { UserPlus, RefreshCw } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { extractErrorMessage } from '../../api/client';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import { useCustomerStore } from '../../stores/useCustomerStore';
import type { CustomerDto } from '../../types';
import { AlertBanner } from '../AlertBanner';
import { SearchInput } from '../SearchInput';
import { ConfirmDialog } from '../ConfirmDialog';
import { CustomersTable } from '../customers/CustomersTable';
import { CustomerSubWizard } from '../customers/CustomerSubWizard';
import { WizardNavigation } from './WizardNavigation';

interface Step3Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep3Customers: React.FC<Step3Props> = ({ onNext, onPrev }) => {
  const { isAuthenticated, isAdmin, user } = useAuthStore(
    useShallow((s) => ({
      isAuthenticated: s.isAuthenticated,
      isAdmin: s.isAdmin,
      user: s.user,
    }))
  );
  const showToast = useToastStore((s) => s.showToast);
  const {
    customers,
    loading,
    fetchCustomers: loadCustomers,
    createCustomer,
    deleteCustomer,
    clearCustomers,
  } = useCustomerStore(
    useShallow((s) => ({
      customers: s.customers,
      loading: s.loading,
      fetchCustomers: s.fetchCustomers,
      createCustomer: s.createCustomer,
      deleteCustomer: s.deleteCustomer,
      clearCustomers: s.clearCustomers,
    }))
  );

  const [searchTerm, setSearchTerm] = useState<string>('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [showSubWizard, setShowSubWizard] = useState<boolean>(false);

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

  const handleRequestDelete = useCallback(
    (customer: CustomerDto) => {
      if (!isAdmin) {
        showToast('Solo usuarios con rol ROLE_ADMIN pueden eliminar clientes (HTTP 403)', 'warning', 'Permiso Denegado');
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
        `Cliente "${customerToDelete.name} ${customerToDelete.lastname}" eliminado correctamente.`,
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

  const handleSubWizardSubmit = async (data: Omit<CustomerDto, 'id'>) => {
    if (!isAdmin) {
      showToast('Operación restringida: Solo usuarios con rol ROLE_ADMIN pueden crear clientes.', 'error', 'Acción Denegada');
      return;
    }
    try {
      const created = await createCustomer(data);
      showToast(
        `¡Cliente "${created.name} ${created.lastname}" creado exitosamente con ID #${created.id}!`,
        'success',
        'Cliente Registrado',
        5000
      );
      setShowSubWizard(false);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al crear cliente');
      throw err;
    }
  };

  const filteredCustomers = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    if (!q) return customers;
    return customers.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.lastname.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q)
    );
  }, [customers, deferredSearch]);

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                Paso 3 de 6
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Módulo de Clientes (/api/customers)</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Consulta de datos para cualquier usuario autenticado y creación/edición asistida para administradores.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchCustomers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              <span>Refrescar</span>
            </button>

            {isAdmin && (
              <button
                onClick={() => setShowSubWizard(!showSubWizard)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 dark:bg-indigo-500 dark:hover:bg-indigo-600 rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{showSubWizard ? 'Cerrar Asistente' : 'Nuevo Cliente (Paso a Paso)'}</span>
              </button>
            )}
          </div>
        </div>

        {!isAuthenticated ? (
          <AlertBanner variant="warning" title="Requiere Autenticación (HTTP 401)" className="mt-6">
            Los endpoints de clientes están protegidos por Spring Security. Regresa al Paso 2 e inicia sesión como Administrador o Usuario Estándar.
          </AlertBanner>
        ) : !isAdmin ? (
          <AlertBanner variant="info" compact className="mt-6">
            Conectado como <strong>{user?.name} (ROLE_USER)</strong>: Tienes permiso de consulta (`GET`), pero los botones de creación y eliminación están restringidos a `ROLE_ADMIN`.
          </AlertBanner>
        ) : null}

        {showSubWizard && isAdmin && <CustomerSubWizard onSubmitCustomer={handleSubWizardSubmit} />}

        <div className="mt-6">
          <div className="flex items-center justify-between gap-4 mb-4">
            <SearchInput
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Buscar cliente por nombre o email..."
              className="max-w-sm"
            />
            <span className="text-xs text-slate-500 dark:text-slate-400 font-medium">
              {filteredCustomers.length} cliente{filteredCustomers.length !== 1 ? 's' : ''} cargados
            </span>
          </div>

          <CustomersTable
            customers={filteredCustomers}
            loading={loading}
            isAuthenticated={isAuthenticated}
            isAdmin={isAdmin}
            onDelete={handleRequestDelete}
            compact
            bordered
          />
        </div>

        <WizardNavigation onPrev={onPrev} onNext={onNext} nextLabel="Continuar al Paso 4: Módulo de Facturación" />
      </div>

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
