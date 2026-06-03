import { z } from 'zod';
import { UserRole } from '@prisma/client';

export const createUserSchema = z.object({
  name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres'),
  email: z.string().email('E-mail inválido'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
  role: z.nativeEnum(UserRole).default(UserRole.OPERATOR),
  companyId: z.string().uuid('ID da empresa inválido').optional().nullable(),
  isActive: z.boolean().optional(),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, 'O nome deve ter pelo menos 2 caracteres').optional(),
  email: z.string().email('E-mail inválido').optional(),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres').optional(),
  role: z.nativeEnum(UserRole).optional(),
  companyId: z.string().uuid('ID da empresa inválido').optional().nullable(),
  isActive: z.boolean().optional(),
  avatar: z.string().url('URL do avatar inválida').optional().nullable(),
});
