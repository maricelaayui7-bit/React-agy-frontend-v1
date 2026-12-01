import { z } from 'zod';

const userBaseSchema = z.object({
  id: z.number().nullable().optional(),
  name: z
    .string()
    .trim()
    .min(2, 'El nombre debe tener entre 2 y 50 caracteres')
    .max(50, 'El nombre debe tener entre 2 y 50 caracteres'),
  email: z
    .string()
    .trim()
    .min(1, 'El correo electrónico es obligatorio')
    .email('Debe ingresar un correo electrónico válido'),
  roles: z.array(z.string()).min(1, 'Debes asignar al menos un rol al usuario'),
});

/**
 * Esquema Zod para creación de usuarios, sincronizado con UserDto.java.
 * Por defecto asigna el rol estándar ROLE_USER.
 */
export const createUserSchema = userBaseSchema.extend({
  password: z
    .string()
    .trim()
    .min(6, 'La contraseña es obligatoria para nuevos usuarios y debe tener mínimo 6 caracteres')
    .max(100, 'La contraseña no puede superar los 100 caracteres'),
  roles: z.array(z.string()).min(1).default(['ROLE_USER']),
});

/**
 * Esquema Zod para actualización de usuarios (contraseña opcional; si se provee, mínimo 6 caracteres).
 */
export const updateUserSchema = userBaseSchema.extend({
  password: z
    .string()
    .trim()
    .refine((val) => val === '' || (val.length >= 6 && val.length <= 100), {
      message: 'Si cambias la contraseña, debe tener entre 6 y 100 caracteres',
    })
    .optional(),
});

export const userAccountStepSchema = userBaseSchema.pick({
  name: true,
  email: true,
});

export const userPasswordStepSchema = createUserSchema.pick({
  password: true,
});

export type CreateUserFormValues = z.infer<typeof createUserSchema>;
export type UpdateUserFormValues = z.infer<typeof updateUserSchema>;
