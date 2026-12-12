import React, { useState, useEffect, useCallback } from 'react';
import { UserPlus, ShieldAlert, RefreshCw, KeyRound } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { extractErrorMessage } from '../../api/client';
import { useAuthStore } from '../../stores/useAuthStore';
import { useToastStore } from '../../stores/useToastStore';
import { useUserStore } from '../../stores/useUserStore';
import type { UserDto } from '../../types';
import { ConfirmDialog } from '../ConfirmDialog';
import { UsersTable } from '../users/UsersTable';
import { UserSubWizard } from '../users/UserSubWizard';
import { WizardNavigation } from './WizardNavigation';

interface Step4Props {
  onNext: () => void;
  onPrev: () => void;
}

export const WizardStep4Users: React.FC<Step4Props> = ({ onNext, onPrev }) => {
  const { isAdmin, currentUser, login } = useAuthStore(
    useShallow((s) => ({
      isAdmin: s.isAdmin,
      currentUser: s.user,
      login: s.login,
    }))
  );
  const showToast = useToastStore((s) => s.showToast);
  const {
    users,
    loading,
    fetchUsers: loadUsers,
    createUser,
    deleteUser,
    clearUsers,
  } = useUserStore(
    useShallow((s) => ({
      users: s.users,
      loading: s.loading,
      fetchUsers: s.fetchUsers,
      createUser: s.createUser,
      deleteUser: s.deleteUser,
      clearUsers: s.clearUsers,
    }))
  );

  const [showSubWizard, setShowSubWizard] = useState<boolean>(false);
  const [confirmOpen, setConfirmOpen] = useState<boolean>(false);
  const [userToDelete, setUserToDelete] = useState<UserDto | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const fetchUsers = useCallback(async () => {
    if (!isAdmin) {
      clearUsers();
      return;
    }
    try {
      await loadUsers();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al cargar usuarios');
    }
  }, [isAdmin, loadUsers, clearUsers, showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleRequestDelete = useCallback(
    (user: UserDto) => {
      if (currentUser?.id === user.id) {
        showToast(
          'Por seguridad, no puedes eliminar tu propio usuario activo.',
          'warning',
          'Acción Denegada',
          5000
        );
        return;
      }
      setUserToDelete(user);
      setConfirmOpen(true);
    },
    [currentUser?.id, showToast]
  );

  const handleConfirmDelete = async () => {
    if (!userToDelete?.id) return;

    setDeleting(true);
    try {
      await deleteUser(userToDelete.id);
      showToast(
        `Usuario "${userToDelete.name}" (${userToDelete.email}) eliminado correctamente.`,
        'success',
        'Usuario Eliminado',
        5000
      );
      setConfirmOpen(false);
      setUserToDelete(null);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al eliminar usuario');
    } finally {
      setDeleting(false);
    }
  };

  const handleSubWizardSubmit = async (data: UserDto) => {
    try {
      const created = await createUser(data);
      showToast(
        `¡Usuario "${created.name}" registrado con éxito con roles [${created.roles?.join(', ')}]!`,
        'success',
        'Usuario Creado',
        5000
      );
      setShowSubWizard(false);
    } catch (err) {
      showToast(extractErrorMessage(err), 'error', 'Error al crear usuario');
      throw err;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-xs transition-colors">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100 dark:border-slate-800">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 dark:bg-amber-950/70 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                Paso 5 de 6 (Solo ADMIN)
              </span>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Módulo de Usuarios y Roles (/api/users)</h2>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Gestión exclusiva para administradores. Creación y asignación de permisos del sistema.
            </p>
          </div>

          {isAdmin && (
            <div className="flex items-center gap-2">
              <button
                onClick={fetchUsers}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-sm text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 rounded-xl transition-all cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                <span>Refrescar</span>
              </button>

              <button
                onClick={() => setShowSubWizard(!showSubWizard)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-white bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 rounded-xl shadow-xs transition-all cursor-pointer"
              >
                <UserPlus className="w-4 h-4" />
                <span>{showSubWizard ? 'Cerrar Asistente' : 'Nuevo Usuario (Paso a Paso)'}</span>
              </button>
            </div>
          )}
        </div>

        {!isAdmin && (
          <div className="mt-6 p-6 rounded-2xl bg-amber-50 dark:bg-amber-950/40 border-2 border-amber-200 dark:border-amber-800 text-amber-950 dark:text-amber-200">
            <div className="flex items-start gap-3">
              <ShieldAlert className="w-6 h-6 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-base">Acceso Restringido (HTTP 403 Forbidden)</h3>
                <p className="text-xs text-amber-800 dark:text-amber-300 mt-1">
                  En <code>SecurityConfig.java</code>, la ruta <code>/api/users/**</code> requiere la autoridad <code>ROLE_ADMIN</code>.
                  {currentUser ? (
                    <> Tu usuario actual <strong>({currentUser.email})</strong> solo posee el rol <code>ROLE_USER</code>.</>
                  ) : (
                    <> No has iniciado sesión aún.</>
                  )}
                </p>
                <div className="mt-4">
                  <button
                    onClick={() => login({ email: 'admin@example.com', password: 'admin123' })}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-semibold rounded-xl transition-all shadow-xs cursor-pointer"
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                    <span>Cambiar de perfil a ADMIN (admin@example.com)</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {showSubWizard && isAdmin && <UserSubWizard onSubmitUser={handleSubWizardSubmit} />}

        {isAdmin && (
          <div className="mt-6">
            <UsersTable
              users={users}
              currentUserId={currentUser?.id}
              loading={loading}
              onDelete={handleRequestDelete}
              compact
              bordered
            />
          </div>
        )}

        <WizardNavigation onPrev={onPrev} onNext={onNext} nextLabel="Continuar al Paso 6: Resumen & Vistas" />
      </div>

      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar usuario del sistema?"
        message={`Esta acción eliminará de forma irreversible la cuenta de "${userToDelete?.name}" (${userToDelete?.email}).`}
        confirmLabel="Eliminar definitivamente"
        cancelLabel="Cancelar"
        isLoading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => {
          setConfirmOpen(false);
          setUserToDelete(null);
        }}
      />
    </div>
  );
};
