# AGENTS.md

Guía de contexto para agentes de programación que trabajen en `4-react-app`.

## Descripción general

Frontend SPA desarrollado con **React 19**, **TypeScript**, **Vite 8** y **Tailwind CSS v4**, pensado como cliente del backend Spring Boot ubicado en `../3-spring-api`.

Implementa:
- Asistente interactivo de 6 pasos (`WizardApp` en `/`) para probar salud del backend, autenticación, clientes, facturación, usuarios y resumen.
- Vistas de administración: Clientes (`/customers`), Facturación (`/invoices`), Usuarios (`/users`), Catálogo de Endpoints (`/endpoints`) y Login (`/login`).
- Autenticación basada en cookies `HttpOnly` (`SameSite=Lax`) gestionada por el backend.

---

## Stack y herramientas

Definido en `package.json` (y fijado en `package-lock.json`):
- **UI**: `react` (`^19.3.1`, instalada `19.3.1`), `react-dom` (`^19.3.1`, instalada `19.3.1`), `react-router-dom` (`^7.18.5`), `lucide-react` (`^1.74.0`)
- **Estilos**: `tailwindcss` (`^4.3.5`) + `@tailwindcss/vite` (`^4.3.5`)
- **Estado global**: `zustand` (`^5.1.0`)
- **Validación**: `zod` (`^4.6.7`, instalada `4.6.7`) — esquemas y validación de formularios sincronizados con los DTOs del backend
- **HTTP**: `axios` (`^1.21.1`)
- **Build y calidad**: `vite` (`^8.3.6`), `@vitejs/plugin-react` (`^6.1.2`), `typescript` (`~7.0.2`), `oxlint` (`^1.90.0`)

---

## Comandos principales

```bash
npm run dev      # Servidor de desarrollo Vite en http://localhost:5173
npm run build    # Verificación de tipos (tsc -b) + build de producción (vite build)
npm run lint     # Linter estático con oxlint
npm run preview  # Previsualización local del build en dist/
```

> **Nota:** Actualmente no hay suite de tests automatizados configurada en `package.json`. Antes de dar por terminada una tarea, ejecuta `npm run lint` y `npm run build` para verificar reglas de React/TS y tipado estricto.

---

## Configuración actual

- **Vite (`vite.config.ts`) & Variables de Entorno (`.env`, `.env.example`, `.env.production`, `src/vite-env.d.ts`)**:
  - Plugins: `react()` y `tailwindcss()`.
  - Servidor en puerto `5173` con proxy opcional hacia `VITE_BACKEND_URL` / `VITE_API_BASE_URL` (`changeOrigin: true`, `secure: false`) para `/api` y `/actuator`.
  - `.env` y `.env.example` configuran `VITE_API_BASE_URL=http://localhost:8080`; `.env.production` fija `VITE_API_BASE_URL=/` (proxy Vercel `api/proxy.js`) junto con `VITE_BACKEND_URL=https://spring-agy-backend-v1-j0y8.onrender.com` y `BACKEND_URL=https://spring-agy-backend-v1-j0y8.onrender.com`.
  - Variables tipadas en `src/vite-env.d.ts`: `VITE_API_BASE_URL` y `VITE_BACKEND_URL`. `client.ts`, `vite.config.ts` y `api/proxy.js` normalizan barras finales y un posible sufijo `/api`; `client.ts` exige que `VITE_API_BASE_URL` esté definida (sin fallback de URL fija en código).
- **Despliegue y Proxy Serverless en Vercel (`vercel.json`, `api/proxy.js`)**:
  - `vercel.json` configura `maxDuration: 60` para `api/proxy.js`, rewrites de `/api/((?!proxy).*)` y `/actuator/(.*)` hacia `/api/proxy?__proxyPath=...`, y fallback SPA `/((?!api/).*)` hacia `/index.html`.
  - `api/proxy.js` reenvía peticiones al backend configurado en `BACKEND_URL` / `VITE_BACKEND_URL` / `VITE_API_BASE_URL` (por defecto el servicio en Render), preserva cabeceras clave y reescribe `Set-Cookie` eliminando `Domain` (y atributos HTTPS en entornos locales HTTP).
- **Repositorio remoto**: `React-agy-frontend-v1` (rama remota `main`).
- **TypeScript (`tsconfig.json`, `tsconfig.app.json`, `tsconfig.node.json`)**:
  - `tsconfig.app.json` (`include: ["src"]`): `target: "es2023"`, `module: "esnext"`, `moduleResolution: "bundler"`, `jsx: "react-jsx"`, `allowImportingTsExtensions: true`, `noEmit: true`.
  - `tsconfig.node.json` (`include: ["vite.config.ts"]`): `target: "es2023"`, `module: "nodenext"`, `types: ["node"]`.
  - Reglas estrictas activas en ambos: `verbatimModuleSyntax: true`, `erasableSyntaxOnly: true`, `noUnusedLocals: true`, `noUnusedParameters: true`, `noFallthroughCasesInSwitch: true`.
- **Linter (`.oxlintrc.json`)**:
  - Plugins activos: `react`, `typescript`, `oxc`.
  - Reglas explícitas: `react/rules-of-hooks` (`error`) y `react/only-export-components` (`warn`, `{ "allowConstantExport": true }`).
- **Estilos (`index.html`, `src/index.css`)**:
  - `index.html` define `lang="es"` y la fuente `Inter`.
  - `src/index.css` usa Tailwind CSS v4 (`@import "tailwindcss";`), variante oscura por clase (`@variant dark (&:where(.dark, .dark *));`) y animaciones personalizadas (`.animate-slide-down`, `.animate-scaleUp`).
- **Skills locales (`.agents/skills/` y `skills-lock.json`)**:
  - `vercel-react-best-practices`, `vercel-composition-patterns` y `web-design-guidelines`.

---

## Rutas actuales de la aplicación

### Rutas SPA (`src/App.tsx` con `BrowserRouter`)
Al iniciar `App`, se ejecuta `useAuthStore.checkSession()` y se renderiza `AppLayout`:
- **Si `!isAuthenticated`**: oculta `Navbar` y `Footer`, muestra `ThemeToggle` flotante y `ToastContainer`, renderiza `/login` (`LoginPage`) y redirige cualquier otra ruta (`*`) a `/login`.
- **Si `isAuthenticated`**: renderiza `Navbar`, `ToastContainer`, `<main>` y `Footer` con las rutas protegidas de la aplicación.

| Ruta | Componente | Acceso / Comportamiento |
|---|---|---|
| `/` y `/wizard` | `WizardApp` | Requiere sesión iniciada; asistente paso a paso (`Diagnóstico`, `Autenticación`, `Clientes`, `Facturación`, `Usuarios`, `Resumen`). |
| `/customers` | `CustomersPage` | Consulta paginada para usuarios autenticados (`ROLE_USER` / `ROLE_ADMIN`); alta, edición y eliminación para `ROLE_ADMIN`. |
| `/invoices` | `InvoicesPage` | Consulta paginada, búsqueda, filtro por cliente (`?customerId=`) y detalle de ítems para usuarios autenticados; alta, edición y eliminación para `ROLE_ADMIN`. |
| `/users` | `UsersPage` | Gestión de usuarios y roles restringida a `ROLE_ADMIN` (enlace en `Navbar` visible solo si `isAdmin`). |
| `/endpoints` | `EndpointsPage` | Catálogo interactivo de endpoints REST del backend. |
| `/login` | `LoginPage` | Inicio de sesión (formulario + accesos rápidos); si ya está autenticado redirige a `/`. |
| `*` | `NotFoundPage` | Vista 404 con enlace de retorno a `/` (o redirección a `/login` si no hay sesión). |

### Endpoints API consumidos (`src/api/`)
- **`actuatorClient`** (`baseURL`: `${VITE_API_BASE_URL}/actuator` en local o `/actuator` vía proxy en producción, `timeout: 30000`):
  - `GET /health` (`authApi.checkHealth`)
- **`apiClient`** (`baseURL`: `${VITE_API_BASE_URL}/api` en local o `/api` vía proxy en producción, `withCredentials: true`, `timeout: 60000`):
  - `authApi` (`src/api/auth.api.ts`): `POST /auth/login`, `POST /auth/logout`, `GET /auth/me` (con normalización de roles y usuario).
  - `customerApi` (`src/api/customer.api.ts`): `GET /customers`, `GET /customers/page`, `GET /customers/{id}`, `GET /customers/email/{email}`, `POST /customers`, `PUT /customers/{id}`, `DELETE /customers/{id}`.
  - `invoiceApi` (`src/api/invoice.api.ts`): `GET /invoices`, `GET /invoices/page`, `GET /invoices/{id}`, `GET /invoices/number/{invoiceNumber}`, `GET /customers/{customerId}/invoices`, `POST /invoices`, `POST /customers/{customerId}/invoices`, `PUT /invoices/{id}`, `PUT /customers/{customerId}/invoices/{invoiceId}`, `DELETE /invoices/{id}`, `DELETE /customers/{customerId}/invoices/{invoiceId}`.
  - `userApi` (`src/api/user.api.ts`): `GET /users`, `GET /users/{id}`, `POST /users`, `PUT /users/{id}`, `DELETE /users/{id}`.

---

## Estructura del proyecto (`src/`)

- `src/main.tsx`: Punto de entrada que monta `<App />` en `<StrictMode>` e importa `src/index.css`.
- `src/App.tsx`: Enrutamiento principal con `React.lazy` + `Suspense`, layout compartido e inicialización de sesión y tema (`import './stores/useThemeStore'`).
- `src/hooks/`: Hooks reutilizables (`useEscapeKey.ts` para cierre accesible con teclado en modales/diálogos).
- `src/api/`:
  - `client.ts`: Instancias `apiClient` y `actuatorClient`, más el helper `extractErrorMessage(error)` para normalizar respuestas `ApiErrorResponse` y errores de red.
  - `auth.api.ts`, `customer.api.ts`, `invoice.api.ts`, `user.api.ts`: Clientes tipados por recurso.
- `src/stores/`: Estado global con Zustand (reemplazó a los antiguos contextos en `src/context/`):
  - `useAuthStore.ts`: Sesión actual (`user`, `isAuthenticated`, `isAdmin`, `isUser`), `login`, `logout`, `checkSession`, `clearError`.
  - `useCustomerStore.ts`: Estado y CRUD de clientes (`customers`, `fetchCustomers`, `createCustomer`, `updateCustomer`, `deleteCustomer`, `clearCustomers`).
  - `useInvoiceStore.ts`: Estado y CRUD de facturas (`invoices`, `fetchInvoices`, `fetchInvoicesPage`, `fetchInvoicesByCustomer`, `createInvoice`, `updateInvoice`, `deleteInvoice`, `clearInvoices`).
  - `useUserStore.ts`: Estado y CRUD de usuarios (`users`, `fetchUsers`, `createUser`, `updateUser`, `deleteUser`, `clearUsers`).
  - `useThemeStore.ts`: Tema `'light' | 'dark'`, alterna la clase `.dark` en `document.documentElement` y persiste en `localStorage['theme']`.
  - `useToastStore.ts`: Notificaciones toast con barra de progreso y temporizador (por defecto `5000` ms).
- `src/schemas/`: Esquemas Zod alineados con las validaciones Jakarta del backend:
  - `auth.schema.ts`: `loginSchema`.
  - `customer.schema.ts`: `customerSchema`, `customerNameStepSchema`, `customerContactStepSchema`.
  - `invoice.schema.ts`: `invoiceStatusSchema`, `invoiceItemSchema`, `invoiceSchema`, `validateInvoicePayload`.
  - `user.schema.ts`: `createUserSchema`, `updateUserSchema`, `userAccountStepSchema`, `userPasswordStepSchema`.
  - `validation.ts`: `mapZodErrors` y `validateWithSchema`.
- `src/types/index.ts`: Tipos compartidos (`UserDto`, `CustomerDto`, `InvoiceStatus`, `InvoiceItemDto`, `InvoiceDto`, `PageResponse<T>`, `PageRequestParams`, `LoginRequest`, `AuthResponse`, `ApiErrorResponse`, `BackendHealth`, `WizardStepId`, `WizardStep`).
- `src/utils/`: Utilidades de dominio (`invoice.ts`: metadatos de estados de factura, formato de moneda y fechas).
- `src/pages/`: `CustomersPage.tsx`, `InvoicesPage.tsx`, `UsersPage.tsx`, `EndpointsPage.tsx`, `LoginPage.tsx`, `NotFoundPage.tsx`.
- `src/components/`:
  - Componentes compartidos en la raíz de `src/components/` (antes ubicados en `components/common/`): `AlertBanner.tsx`, `ConfirmDialog.tsx`, `DataTable.tsx`, `FormField.tsx`, `ModalShell.tsx`, `Notification.tsx`, `PageHeader.tsx`, `Pagination.tsx`, `RoleBadge.tsx`, `SearchInput.tsx`, `ThemeToggle.tsx`, `ToastContainer.tsx`.
  - Módulos por dominio:
    - `auth/`: `LoginForm.tsx`, `QuickLoginCards.tsx`.
    - `customers/` (barrel `index.ts`): `CustomerForm.tsx`, `CustomerModal.tsx`, `CustomersTable.tsx`, `CustomerTableRow.tsx`, `CustomerSubWizard.tsx`.
    - `endpoints/`: `EndpointCard.tsx`, `EndpointSection.tsx`.
    - `invoices/`: `InvoiceDetailModal.tsx`, `InvoiceForm.tsx`, `InvoiceModal.tsx`, `InvoiceStatusBadge.tsx`, `InvoiceTableRow.tsx`, `InvoicesTable.tsx`.
    - `layout/`: `Navbar.tsx`, `NavbarUserMenu.tsx`, `Footer.tsx`.
    - `users/` (barrel `index.ts`): `RoleSelector.tsx`, `UserForm.tsx`, `UserModal.tsx`, `UsersTable.tsx`, `UserTableRow.tsx`, `UserSubWizard.tsx`.
    - `wizard/`: `WizardApp.tsx`, `WizardStepper.tsx`, `WizardNavigation.tsx`, `WizardStep1Health.tsx`, `WizardStep2Auth.tsx`, `WizardStep3Customers.tsx`, `WizardStep4Invoices.tsx`, `WizardStep4Users.tsx`, `WizardStep5Summary.tsx`, `ArchitectureCard.tsx`, `SummaryStatusCard.tsx`.

---

## Convenciones y reglas clave

1. **Autenticación y llamadas HTTP**:
   - Todas las peticiones autenticadas deben pasar por `apiClient` (`withCredentials: true`). No almacenes tokens JWT en `localStorage` ni `sessionStorage`.
   - Roles soportados: `ROLE_ADMIN` y `ROLE_USER` (derivados en `useAuthStore` como `isAdmin` e `isUser`).
2. **TypeScript estricto**:
   - Usa `import type` / `export type` para importaciones y exportaciones exclusivamente de tipos (`verbatimModuleSyntax: true`).
   - No uses sintaxis con código en runtime como `enum`, namespaces con código o parameter properties (`erasableSyntaxOnly: true`); usa union types u objetos `as const`.
3. **Linting y Fast Refresh**:
   - Evita mezclar exports de componentes y utilidades no constantes en un mismo archivo para cumplir `react/only-export-components`.
   - Respeta `react/rules-of-hooks` y elimina imports/variables/parámetros sin uso.
4. **Estado, validación y errores**:
   - Usa los stores de `src/stores/` (no reintroduzcas React Context para estado global).
   - Valida formularios con `src/schemas/` y `validateWithSchema`, manteniendo sincronía con los DTOs de `../3-spring-api`.
   - Extrae errores HTTP mediante `extractErrorMessage` y muestra feedback con `useToastStore`.
5. **UI, idioma y diseño**:
   - Textos de interfaz, etiquetas, errores de validación y mensajes toast en **español**.
   - Aplica clases `dark:` de Tailwind CSS v4 de forma consistente en nuevos componentes.

---

## Skills disponibles (`.agents/skills/`)

Antes de ejecutar tareas cubiertas por estas skills, lee su archivo `SKILL.md` correspondiente (registradas también en `skills-lock.json`):

### 1. `vercel-composition-patterns` (`.agents/skills/vercel-composition-patterns/SKILL.md`)
- **Propósito**: Patrones de composición escalables en React (compound components, lifting state, render props, context providers y cambios de API en React 19) para evitar la proliferación de props booleanas.
- **Cuándo gatillarlo / casos de uso**:
  - Al refactorizar componentes con muchas props booleanas.
  - Al construir o ampliar componentes base reutilizables (`src/components/`) y diseñar APIs flexibles de componentes.
  - Al revisar la arquitectura de componentes o trabajar con compound components, render props o context providers.

### 2. `vercel-react-best-practices` (`.agents/skills/vercel-react-best-practices/SKILL.md`)
- **Propósito**: Guía de optimización de rendimiento para React/Next.js de Vercel Engineering (70 reglas en 8 categorías: `async-*`, `bundle-*`, `server-*`, `client-*`, `rerender-*`, `rendering-*`, `js-*`, `advanced-*`).
- **Cuándo gatillarlo / casos de uso**:
  - Al escribir nuevos componentes React o páginas (`src/pages/`, `src/components/`).
  - Al implementar o revisar flujos de obtención de datos (`data fetching`).
  - Al diagnosticar problemas de rendimiento, re-renders innecesarios o refactorizar código React existente.
  - Al optimizar el tamaño del bundle o tiempos de carga.

### 3. `web-design-guidelines` (`.agents/skills/web-design-guidelines/SKILL.md`)
- **Propósito**: Revisión y auditoría de interfaces UI según las Web Interface Guidelines leyendo el archivo local `.agents/skills/web-design-guidelines/references/command.md` (sin consultar reglas por red) y reportando hallazgos en formato `file:line`.
- **Cuándo gatillarlo / casos de uso**:
  - Cuando se solicite revisar la UI (*review my UI*), verificar accesibilidad (*check accessibility*), auditar el diseño (*audit design*), revisar UX (*review UX*) o validar buenas prácticas de interfaz (*check my site against best practices*).
