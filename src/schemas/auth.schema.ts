import { z } from 'zod';

/**
 * Esquema Zod sincronizado con LoginRequest.java (@NotBlank, @Email).
 */
export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, 'El email no puede estar vacío')
    .email('El formato de email es inválido'),
  password: z.string().min(1, 'La contraseña no puede estar vacía'),
});

export type LoginFormValues = z.infer<typeof loginSchema>;
