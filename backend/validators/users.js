import { z } from 'zod';

export const createUserSchema = z.object({
  name: z.string().trim().min(1, 'El nombre es obligatorio').max(120),
  email: z.string().trim().toLowerCase().email('Email inválido').max(160),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres'),
  role: z.enum(['admin', 'editor', 'viewer']).optional()
});

export const updateUserSchema = z.object({
  name: z.string().trim().min(1).max(120).optional(),
  email: z.string().trim().toLowerCase().email('Email inválido').max(160).optional(),
  password: z.string().min(8, 'La contraseña debe tener al menos 8 caracteres').optional(),
  role: z.enum(['admin', 'editor', 'viewer']).optional(),
  status: z.boolean().optional()
});
