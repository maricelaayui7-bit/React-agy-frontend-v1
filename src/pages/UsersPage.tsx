import React, { useState, useEffect, useCallback, useMemo, useDeferredValue } from 'react';
import { UserCheck, UserPlus, RefreshCw, ShieldAlert } from 'lucide-react';
import { useShallow } from 'zustand/react/shallow';
import { extractErrorMessage } from '../api/client';
import { useAuthStore } from '../stores/useAuthStore';
import { useToastStore } from '../stores/useToastStore';
import { useUserStore } from '../stores/useUserStore';
import type { UserDto } from '../types';
import { PageHeader } from '../components/PageHeader';
import { SearchInput } from '../components/SearchInput';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { UserModal } from '../components/users/UserModal';
import { UsersTable } from '../components/users/UsersTable';

export const UsersPage: React.FC = () => {
  const { isAdmin, currentUser } = useAuthStore(
    useShallow((s) => ({
      isAdmin: s.isAdmin,
      currentUser: s.user,
    }))
  );
  const showToast = useToastStore((s) => s.showToast);
  const {
    users,
    loading,
    fetchUsers: loadUsers,
    createUser,
    updateUser,
    deleteUser,
    clearUsers,
  } = useUserStore(
    useShallow((s) => ({
      users: s.users,
      loading: s.loading,
      fetchUsers: s.fetchUsers,
      createUser: s.createUser,
      updateUser: s.updateUser,
      deleteUser: s.deleteUser,
      clearUsers: s.clearUsers,
    }))
  );

  const [searchTerm, setSearchTerm] = useState<string>('');
  const deferredSearch = useDeferredValue(searchTerm);
  const [modalOpen, setModalOpen] = useState<boolean>(false);
  const [selectedUser, setSelectedUser] = useState<UserDto | null>(null);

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

  const handleOpenCreate = useCallback(() => {
    setSelectedUser(null);
    setModalOpen(true);
  }, []);

  const handleOpenEdit = useCallback((user: UserDto) => {
    setSelectedUser(user);
    setModalOpen(true);
  }, []);

  const handleSaveUser = async (data: UserDto) => {
    if (selectedUser?.id) {
      const updated = await updateUser(selectedUser.id, data);
      showToast(
        `Usuario "${updated.name}" actualizado correctamente con sus nuevos permisos.`,
        'success',
        'Usuario Modificado',
        5000
      );
    } else {
      const created = await createUser(data);
      showToast(
        `Usuario "${created.name}" registrado exitosamente con roles [${created.roles?.join(', ')}].`,
        'success',
        'Usuario Creado',
        5000
      );
    }
  };

  const handleRequestDelete = useCallback(
    (user: UserDto) => {
      if (currentUser?.id === user.id) {
        showToast(
          'Por seguridad, no puedes eliminar tu propia cuenta de administrador activa.',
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
        `El usuario "${userToDelete.name}" (${userToDelete.email}) fue eliminado permanentemente.`,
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

  const filteredUsers = useMemo(() => {
    const q = deferredSearch.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        u.name.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q) ||
        u.roles?.some((r) => r.toLowerCase().includes(q))
    );
  }, [users, deferredSearch]);

  if (!isAdmin) {
    return (
      <div className="max-w-4xl mx-auto py-16 px-4 text-center">
        <div className="w-16 h-16 bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400 rounded-2xl flex items-center justify-center mx-auto mb-4">
          <ShieldAlert className="w-8 h-8" aria-hidden="true" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Acceso Restringido (403 Forbidden)</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2 max-w-md mx-auto">
          Esta vista está restringida exclusivamente a usuarios con rol <strong>ROLE_ADMIN</strong>.
          Inicia sesión con la cuenta de administrador para administrar usuarios y permisos.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
      <PageHeader
        icon={UserCheck}
        iconBgClass="bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-400"
        title="Administración de Usuarios"
        badge="ADMIN ONLY"
        subtitle="Crea, modifica roles (usuarios comunes o administradores) y gestiona accesos al sistema."
        actions={
          <>
            <button
              type="button"
              onClick={fetchUsers}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-xl shadow-2xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw
                aria-hidden="true"
                className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-amber-600 dark:text-amber-400' : ''}`}
              />
              <span>Actualizar</span>
            </button>

            <button
              type="button"
              onClick={handleOpenCreate}
              className="inline-flex items-center gap-2 px-4 py-2 bg-amber-600 hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600 text-white text-xs font-bold rounded-xl shadow-xs transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-amber-500 cursor-pointer"
            >
              <UserPlus className="w-4 h-4" aria-hidden="true" />
              <span>Crear Usuario</span>
            </button>
          </>
        }
      />

      <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden transition-colors">
        <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <SearchInput
            value={searchTerm}
            onChange={setSearchTerm}
            placeholder="Buscar usuario por nombre, correo o rol..."
            accent="amber"
          />
          <div className="text-xs text-slate-500 dark:text-slate-400 font-medium tabular-nums">
            {filteredUsers.length} usuario{filteredUsers.length !== 1 ? 's' : ''} registrado{filteredUsers.length !== 1 ? 's' : ''}
          </div>
        </div>

        <UsersTable
          users={filteredUsers}
          currentUserId={currentUser?.id}
          loading={loading}
          onEdit={handleOpenEdit}
          onDelete={handleRequestDelete}
        />
      </div>

      <UserModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        onSave={handleSaveUser}
        initialData={selectedUser}
      />

      <ConfirmDialog
        isOpen={confirmOpen}
        title="¿Eliminar usuario del sistema?"
        message={`Esta acción eliminará de forma irreversible la cuenta de "${userToDelete?.name}" (${userToDelete?.email}). Ya no podrá iniciar sesión en la aplicación.`}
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
