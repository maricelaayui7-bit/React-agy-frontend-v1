import React from 'react';
import { Server, ShieldCheck, KeyRound, Code2, Receipt } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { EndpointSection } from '../components/endpoints/EndpointSection';
import type { EndpointItem } from '../components/endpoints/EndpointCard';

const AUTH_ENDPOINTS: EndpointItem[] = [
  {
    method: 'POST',
    path: '/api/auth/login',
    description: (
      <>
        Autentica credenciales y emite cookie{' '}
        <code className="px-1 py-0.2 rounded bg-slate-100 dark:bg-slate-800 font-mono">HttpOnly</code> con JWT (SameSite=Lax).
      </>
    ),
    codeSnippet: 'Body: { "email": "admin@example.com", "password": "..." }',
    accessLabel: 'Público',
    accessVariant: 'public',
    statusCodes: '200, 401',
  },
  {
    method: 'POST',
    path: '/api/auth/logout',
    description: 'Limpia y expira la cookie JWT en el navegador.',
    accessLabel: 'Público',
    accessVariant: 'public',
    statusCodes: '200',
  },
  {
    method: 'GET',
    path: '/api/auth/me',
    description: 'Obtiene el perfil del usuario autenticado actual desde el token de la cookie.',
    accessLabel: 'Autenticado',
    accessVariant: 'auth',
    statusCodes: '200, 401',
  },
];

const CUSTOMER_ENDPOINTS: EndpointItem[] = [
  {
    method: 'GET',
    path: '/api/customers',
    description: 'Lista completa de clientes registrados.',
    accessLabel: 'USER, ADMIN',
    accessVariant: 'auth',
    statusCodes: '200, 401, 403',
  },
  {
    method: 'GET',
    path: '/api/customers/page',
    description: (
      <>
        Lista paginada de clientes con soporte para <code>page</code>, <code>size</code>, <code>sort</code> y filtro{' '}
        <code>search</code>.
      </>
    ),
    codeSnippet: 'Params: ?page=0&size=10&sort=id,asc&search=john',
    accessLabel: 'USER, ADMIN',
    accessVariant: 'auth',
    statusCodes: '200, 401, 403',
  },
  {
    method: 'POST',
    path: '/api/customers',
    description: 'Crea un nuevo cliente con validación Jakarta (name, lastname, email, phone).',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '201, 400, 403',
  },
  {
    method: 'PUT',
    path: '/api/customers/{id}',
    description: 'Actualiza un cliente existente por su identificador.',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '200, 400, 404',
  },
  {
    method: 'DELETE',
    path: '/api/customers/{id}',
    description: 'Elimina un cliente por su identificador.',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '200, 404',
  },
];

const USER_ENDPOINTS: EndpointItem[] = [
  {
    method: 'GET',
    path: '/api/users',
    description: 'Lista todos los usuarios y sus roles.',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '200, 401, 403',
  },
  {
    method: 'POST',
    path: '/api/users',
    description: 'Registra un nuevo usuario cifrando su contraseña con BCrypt.',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '201, 400, 403',
  },
  {
    method: 'DELETE',
    path: '/api/users/{id}',
    description: 'Elimina un usuario por ID.',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '204, 403, 404',
  },
];

const INVOICE_ENDPOINTS: EndpointItem[] = [
  {
    method: 'GET',
    path: '/api/invoices',
    description: 'Lista todas las facturas con cliente e ítems asociados.',
    accessLabel: 'USER, ADMIN',
    accessVariant: 'auth',
    statusCodes: '200, 401, 403',
  },
  {
    method: 'GET',
    path: '/api/invoices/page',
    description: (
      <>
        Lista paginada de facturas con soporte para <code>page</code>, <code>size</code>, <code>sort</code> y filtro{' '}
        <code>search</code>.
      </>
    ),
    codeSnippet: 'Params: ?page=0&size=10&sort=issuedAt,desc&search=FAC',
    accessLabel: 'USER, ADMIN',
    accessVariant: 'auth',
    statusCodes: '200, 401, 403',
  },
  {
    method: 'GET',
    path: '/api/invoices/{id}',
    description: 'Obtiene el detalle completo de una factura por su ID.',
    accessLabel: 'USER, ADMIN',
    accessVariant: 'auth',
    statusCodes: '200, 404',
  },
  {
    method: 'GET',
    path: '/api/invoices/number/{invoiceNumber}',
    description: 'Busca una factura por su número único (ej. FAC-2026-0001).',
    accessLabel: 'USER, ADMIN',
    accessVariant: 'auth',
    statusCodes: '200, 404',
  },
  {
    method: 'GET',
    path: '/api/customers/{customerId}/invoices',
    description: 'Obtiene las facturas emitidas para un cliente específico.',
    accessLabel: 'USER, ADMIN',
    accessVariant: 'auth',
    statusCodes: '200, 404',
  },
  {
    method: 'POST',
    path: '/api/invoices',
    description:
      'Crea una nueva factura con sus ítems y calcula el total automáticamente en el servidor.',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '201, 400, 403, 404',
  },
  {
    method: 'PUT',
    path: '/api/invoices/{id}',
    description: 'Actualiza cabecera, estado e ítems de una factura existente.',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '200, 400, 403, 404',
  },
  {
    method: 'DELETE',
    path: '/api/invoices/{id}',
    description: 'Elimina una factura y sus ítems asociados.',
    accessLabel: 'ROLE_ADMIN',
    accessVariant: 'admin',
    statusCodes: '200, 403, 404',
  },
];

export const EndpointsPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-8">
      <PageHeader
        icon={Server}
        iconBgClass="bg-slate-900 dark:bg-slate-800 text-white dark:text-indigo-400"
        title="Catálogo de Endpoints REST"
        subtitle={
          <>
            Especificación técnica documentada en{' '}
            <code className="font-mono px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              AGENTS.md
            </code>{' '}
            de{' '}
            <code className="font-mono px-1 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200">
              3-spring-api
            </code>
            .
          </>
        }
      />

      <EndpointSection
        icon={KeyRound}
        title="Autenticación y Sesión (/api/auth)"
        endpoints={AUTH_ENDPOINTS}
      />

      <EndpointSection
        icon={Code2}
        title="Gestión de Clientes (/api/customers)"
        endpoints={CUSTOMER_ENDPOINTS}
      />

      <EndpointSection
        icon={Receipt}
        title="Sistema de Facturación (/api/invoices)"
        endpoints={INVOICE_ENDPOINTS}
      />

      <EndpointSection
        icon={ShieldCheck}
        iconColorClass="text-amber-600 dark:text-amber-400"
        title="Gestión de Usuarios (/api/users) - Exclusivo ADMIN"
        endpoints={USER_ENDPOINTS}
      />
    </div>
  );
};
