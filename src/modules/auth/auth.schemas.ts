import { z } from 'zod';

const passwordSchema = z
  .string()
  .min(10, 'A password deve ter pelo menos 10 caracteres')
  .max(128, 'A password não pode exceder 128 caracteres');

export const registerBodySchema = z
  .object({
    email: z.email('Email inválido').max(254),
    password: passwordSchema,
    name: z.string().trim().min(1, 'O nome é obrigatório').max(100),
  })
  .meta({ id: 'RegisterBody' });

export const userResponseSchema = z
  .object({ id: z.uuid(), email: z.email(), name: z.string() })
  .meta({ id: 'User' });

export const verifyEmailSchema = z
  .object({
    token: z.string().min(1, 'Link inválido ou expirado').max(43, 'Link inválido ou expirado'),
  })
  .meta({ id: 'VerifyEmail' });

export const loginBodySchema = z
  .object({
    email: z.email('Email inválido').max(254),
    password: passwordSchema,
  })
  .meta({ id: 'LoginBody' });

export const loginResponseSchema = z
  .object({
    accessToken: z.string(),
    tokenType: z.literal('Bearer'),
    expiresIn: z.number().int(),
  })
  .meta({ id: 'LoginResponse' });

export const forgotPasswordBodySchema = z
  .object({
    email: z.email('Email inválido').max(254),
  })
  .meta({ id: 'ForgotPasswordBody' });

export const forgotPasswordResponseSchema = z.object({ message: z.string() });

export const resetPasswordBodySchema = z.object({
  token: z.string().trim().min(1, 'Token obrigatório'),
  password: passwordSchema,
});

export type RegisterBody = z.infer<typeof registerBodySchema>;
export type UserResponse = z.infer<typeof userResponseSchema>;
export type VerifyEmailBody = z.infer<typeof verifyEmailSchema>;
export type LoginBody = z.infer<typeof loginBodySchema>;
export type LoginResponse = z.infer<typeof loginResponseSchema>;
export type ForgotPasswordBody = z.infer<typeof forgotPasswordBodySchema>;
export type ResetPasswordBody = z.infer<typeof resetPasswordBodySchema>;
