import { z } from 'zod';

export type ValidationResult<T> =
  | { success: true; data: T; errors: Record<string, string> }
  | { success: false; data: null; errors: Record<string, string> };

/**
 * Convierte un ZodError en un mapa plano { campo: mensaje } para formularios.
 */
export function mapZodErrors(error: z.ZodError): Record<string, string> {
  const fieldErrors: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path[0] ? String(issue.path[0]) : '_form';
    if (!fieldErrors[key]) {
      fieldErrors[key] = issue.message;
    }
  }
  return fieldErrors;
}

/**
 * Valida un objeto arbitrario contra un esquema Zod y retorna datos validados o errores por campo.
 */
export function validateWithSchema<T>(schema: z.ZodType<T>, payload: unknown): ValidationResult<T> {
  const result = schema.safeParse(payload);
  if (result.success) {
    return { success: true, data: result.data, errors: {} };
  }
  return {
    success: false,
    data: null,
    errors: mapZodErrors(result.error),
  };
}
