import { z } from 'zod';

/**
 * Esquema Zod sincronizado con InvoiceDto.java, InvoiceItemDto.java e InvoiceStatus.java:
 * - customerId: obligatorio (> 0)
 * - invoiceNumber: @NotBlank
 * - items: @NotEmpty @Valid
 *   - description: @NotBlank
 *   - quantity: @NotNull @Min(1)
 *   - unitPrice: @NotNull @DecimalMin("0.00")
 */
export const invoiceStatusSchema = z.enum(['DRAFT', 'PENDING', 'PAID', 'OVERDUE', 'CANCELLED']);

export const invoiceItemSchema = z.object({
  id: z.number().nullable().optional(),
  description: z
    .string()
    .trim()
    .min(1, 'La descripción del ítem es obligatoria'),
  quantity: z
    .number({ message: 'La cantidad debe ser un número válido' })
    .int('La cantidad debe ser un número entero')
    .min(1, 'La cantidad debe ser mayor o igual a 1'),
  unitPrice: z
    .number({ message: 'El precio unitario debe ser un número válido' })
    .min(0, 'El precio unitario no puede ser negativo'),
});

export const invoiceSchema = z.object({
  id: z.number().nullable().optional(),
  customerId: z
    .number({ message: 'Debes seleccionar un cliente' })
    .int('Debes seleccionar un cliente válido')
    .min(1, 'Debes seleccionar un cliente'),
  invoiceNumber: z
    .string()
    .trim()
    .min(1, 'El número de factura es obligatorio'),
  description: z.string().trim().nullable().optional(),
  status: invoiceStatusSchema.default('PENDING'),
  issuedAt: z.string().nullable().optional(),
  dueAt: z.string().nullable().optional(),
  items: z
    .array(invoiceItemSchema)
    .min(1, 'La factura debe contener al menos un ítem'),
});

export type InvoiceFormValues = z.infer<typeof invoiceSchema>;

export type InvoiceItemFieldErrors = Partial<Record<'description' | 'quantity' | 'unitPrice', string>>;

export interface InvoiceValidationResult {
  success: boolean;
  data: InvoiceFormValues | null;
  errors: Record<string, string>;
  itemErrors: Record<number, InvoiceItemFieldErrors>;
}

export function validateInvoicePayload(payload: unknown): InvoiceValidationResult {
  const result = invoiceSchema.safeParse(payload);
  if (result.success) {
    return {
      success: true,
      data: result.data,
      errors: {},
      itemErrors: {},
    };
  }

  const errors: Record<string, string> = {};
  const itemErrors: Record<number, InvoiceItemFieldErrors> = {};

  for (const issue of result.error.issues) {
    const [first, second, third] = issue.path;
    if (first === 'items' && typeof second === 'number' && typeof third === 'string') {
      const idx = second;
      const field = third as keyof InvoiceItemFieldErrors;
      if (!itemErrors[idx]) {
        itemErrors[idx] = {};
      }
      if (!itemErrors[idx][field]) {
        itemErrors[idx][field] = issue.message;
      }
      if (!errors.items) {
        errors.items = 'Revisa los campos de los ítems marcados en rojo';
      }
    } else {
      const key = first ? String(first) : '_form';
      if (!errors[key]) {
        errors[key] = issue.message;
      }
    }
  }

  return {
    success: false,
    data: null,
    errors,
    itemErrors,
  };
}
