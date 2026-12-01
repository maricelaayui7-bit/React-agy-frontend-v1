import { z } from 'zod';

/**
 * Esquema Zod sincronizado con CustomerDto.java:
 * - name: @NotBlank @Size(min = 2, max = 50)
 * - lastname: @NotBlank @Size(min = 2, max = 50)
 * - email: @NotBlank @Email
 * - phone: @Size(max = 20)
 */
export const customerSchema = z.object({
  id: z.number().nullable().optional(),
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener entre 2 y 50 caracteres')
    .max(50, 'El nombre debe tener entre 2 y 50 caracteres'),
  lastname: z
    .string()
    .trim()
    .min(2, 'El apellido debe tener entre 2 y 50 caracteres')
    .max(50, 'El apellido debe tener entre 2 y 50 caracteres'),
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email('Debe ingresar un email válido'),
  phone: z
    .string()
    .trim()
    .max(20, 'El teléfono no puede superar los 20 caracteres')
    .nullable()
    .optional(),
});

export const customerNameStepSchema = customerSchema.pick({
  name: true,
  lastname: true,
});

export const customerContactStepSchema = customerSchema.pick({
  email: true,
  phone: true,
});

export type CustomerFormValues = z.infer<typeof customerSchema>;
