# 4-react-app (Spring Boot + React 19 Client)

## 📌 Descripción Resumen

Cliente SPA moderno construido con **React 19**, **Vite 8**, **TypeScript** y **Tailwind CSS v4** para consumir de forma segura la API REST de Spring Boot (`3-spring-api`) respaldada por **PostgreSQL (Supabase)**. Incluye flujo de inicio de sesión protegido, asistente interactivo de 6 pasos, administración completa de **Clientes**, **Facturación** y **Usuarios (RBAC)**, además de proxy serverless en **Vercel** (`api/proxy.js` + `vercel.json`) para despliegue en producción contra el backend en **Render**.

Repositorio remoto: [`React-agy-frontend-v1`](https://github.com/maricelaayui7-bit/React-agy-frontend-v1)

---

## 🌟 Características Principales

- 🔐 **Acceso Protegido por Autenticación (`/login`)**:
  - Al ingresar sin sesión activa, la aplicación muestra únicamente la pantalla de inicio de sesión con formulario validado y accesos rápidos de prueba (`ROLE_ADMIN` y `ROLE_USER`).
- 🧙 **Asistente Wizard Paso a Paso (6 pasos, `/` y `/wizard`)**:
  - **Paso 1: Diagnóstico de Conexión**: Comprobación en vivo del estado del backend (`/actuator/health`), tiempo de respuesta y conexión a PostgreSQL (Supabase).
  - **Paso 2: Autenticación & Roles**: Pruebas con 1 clic para perfiles predeterminados (`ROLE_ADMIN` y `ROLE_USER`) y visualización de cookies seguras.
  - **Paso 3: Módulo de Clientes**: Consulta y asistente paso a paso de registro de clientes con validación Jakarta/Zod (longitud, formato de correo y unicidad).
  - **Paso 4: Módulo de Facturación**: Creación, edición, detalle e ítems de facturas por cliente con cálculo automático de totales y estados (`DRAFT`, `PENDING`, `PAID`, `OVERDUE`, `CANCELLED`).
  - **Paso 5: Módulo de Usuarios (Solo ADMIN)**: Creación de usuarios con roles y contraseñas cifradas con BCrypt.
  - **Paso 6: Resumen & Métricas**: Vista global de la integración y accesos directos a las consolas de administración completas.
- 👥 **Gestión Completa de Clientes (`/customers`)**: Tabla paginada con búsqueda en tiempo real, modal de alta/edición, acceso a facturas del cliente y eliminación protegida por rol.
- 🧾 **Gestión Completa de Facturación (`/invoices`)**: Tabla paginada con búsqueda, filtro por cliente (`?customerId=`) y estado, ordenamiento, modal de detalle de ítems y formulario CRUD para `ROLE_ADMIN`.
- 🛡️ **Gestión de Usuarios y Roles (`/users`, RBAC)**: Vista administrativa para asignar roles `ROLE_USER` y `ROLE_ADMIN` evitando auto-eliminación accidental.
- 📑 **Catálogo Interactivo de Endpoints (`/endpoints`)**: Resumen visual de todas las rutas REST del backend, DTOs y códigos HTTP.
- 🍪 **Seguridad Robusta con HttpOnly Cookies y Proxy Vercel/Vite**:
  - El token JWT se almacena exclusivamente en cookies `HttpOnly` gestionadas por el backend.
  - El frontend utiliza Axios configurado con `withCredentials: true` y normalización de errores/respuestas (`src/api/client.ts`, `src/api/auth.api.ts`).
  - En desarrollo, el proxy de Vite (`/api` y `/actuator` &rarr; `VITE_BACKEND_URL`, por defecto `http://localhost:8080`) evita problemas de CORS.
  - En producción (Vercel), `vercel.json` redirige `/api/*` y `/actuator/*` hacia la función serverless `api/proxy.js`, que reenvía peticiones al backend en Render y adapta las cabeceras `Set-Cookie`.

---

## 🚀 Puesta en Marcha

### 1. Variables de entorno (`.env`, `.env.example`, `.env.production`)
Configura en `.env` (puedes tomar `.env.example` como plantilla) o en las variables de entorno de Vercel:
- `VITE_BACKEND_URL=http://localhost:8080` (destino del proxy de Vite en desarrollo; en `.env.production` apunta a `https://spring-agy-backend-v1-joy8.onrender.com`).
- `VITE_API_BASE_URL=` (opcional para peticiones directas desde `src/api/client.ts`; déjalo vacío para usar el proxy `/api` y `/actuator` en local y Vercel).
- `BACKEND_URL=https://spring-agy-backend-v1-joy8.onrender.com` (origen del backend usado por `api/proxy.js` en Vercel).

### 2. Iniciar el Backend Spring Boot (`3-spring-api`)
En una terminal:
```bash
cd ../3-spring-api
./mvnw spring-boot:run
```
El backend estará disponible en `http://localhost:8080`.

### 3. Iniciar el Frontend React (`4-react-app`)
En otra terminal:
```bash
npm install
npm run dev
```
La aplicación abrirá en `http://localhost:5173`.

---

## 🔑 Credenciales de Prueba Preconfiguradas

| Perfil | Email | Contraseña | Roles | Permisos |
|---|---|---|---|---|
| **Administrador** | `admin@example.com` | `admin123` | `ROLE_ADMIN`, `ROLE_USER` | Acceso total: CRUD Clientes, Facturación + Gestión Usuarios |
| **Usuario Estándar** | `user@example.com` | `user123` | `ROLE_USER` | Solo lectura de Clientes y Facturas |

---

## 🛠️ Scripts Disponibles

- `npm run dev`: Inicia el servidor de desarrollo Vite con Hot Module Replacement (HMR).
- `npm run build`: Ejecuta la verificación estricta de tipos de TypeScript (`tsc -b`) y compila los assets para producción.
- `npm run lint`: Ejecuta el linter estático (`oxlint`).
- `npm run preview`: Previsualiza localmente el empaquetado de producción.
