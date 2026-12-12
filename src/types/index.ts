export interface UserDto {
  id?: number | null;
  name: string;
  email: string;
  password?: string;
  roles?: string[];
}

export interface CustomerDto {
  id?: number | null;
  name: string;
  lastname: string;
  email: string;
  phone?: string | null;
}

export type InvoiceStatus = 'DRAFT' | 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface InvoiceItemDto {
  id?: number | null;
  description: string;
  quantity: number;
  unitPrice: number;
  lineTotal?: number;
}

export interface InvoiceDto {
  id?: number | null;
  customerId: number;
  customerName?: string | null;
  invoiceNumber: string;
  description?: string | null;
  total?: number;
  status?: InvoiceStatus;
  issuedAt?: string | null;
  dueAt?: string | null;
  items: InvoiceItemDto[];
}

export interface PageResponse<T> {
  content: T[];
  totalElements: number;
  totalPages: number;
  size: number;
  number: number;
  first: boolean;
  last: boolean;
  numberOfElements: number;
  empty: boolean;
}

export interface PageRequestParams {
  page?: number;
  size?: number;
  sort?: string;
  search?: string;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  message: string;
  user: UserDto;
}

export interface ApiErrorResponse {
  timestamp?: string;
  status?: number;
  error?: string;
  message?: string;
  path?: string;
  errors?: Record<string, string>;
}

export interface BackendHealth {
  status: 'UP' | 'DOWN' | 'UNKNOWN';
  components?: Record<string, { status: string; details?: unknown }>;
}

export type WizardStepId = 'health' | 'auth' | 'customers' | 'invoices' | 'users' | 'summary';

export interface WizardStep {
  id: WizardStepId;
  title: string;
  subtitle: string;
  iconName: string;
}
