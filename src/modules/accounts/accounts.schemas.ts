import { z } from 'zod';
import { moneyStringSchema } from '../../lib/money.js';

const HEX_COLOR_REGEX = /^#[0-9A-Fa-f]{6}$/;

export const kindSchema = z.enum(['CASH', 'INVESTMENT', 'PROPERTY', 'LIABILITY']);
export const liquiditySubtypeSchema = z.enum(['CHECKING', 'SAVINGS', 'WALLET', 'PREPAID', 'OTHER']);

export const createAccountBodySchema = z.object({
  kind: kindSchema.default('CASH'),
  subtype: liquiditySubtypeSchema.default('CHECKING'),
  name: z.string().trim().min(1).max(100),
  currency: z
    .string()
    .trim()
    .length(3)
    .transform((v) => v.toUpperCase())
    .default('EUR'),
  initialBalance: moneyStringSchema.default('0.00'),
  icon: z.string().trim().min(1).max(50),
  color: z.string().trim().regex(HEX_COLOR_REGEX, 'Cor deve estar no formato #RRGGBB'),
  minBalance: moneyStringSchema.optional(),
});

export const updateAccountBodySchema = z.object({
  name: z.string().trim().min(1).max(100).optional(),
  subtype: liquiditySubtypeSchema.optional(),
  icon: z.string().trim().min(1).max(50).optional(),
  color: z.string().trim().regex(HEX_COLOR_REGEX, 'Cor deve estar no formato #RRGGBB').optional(),
  minBalance: moneyStringSchema.nullable().optional(),
  initialBalance: moneyStringSchema.optional(),
});

export const accountResponseSchema = z
  .object({
    id: z.uuid(),
    workspaceId: z.uuid(),
    kind: kindSchema,
    subtype: liquiditySubtypeSchema,
    name: z.string(),
    currency: z.string(),
    icon: z.string(),
    color: z.string(),
    initialBalance: moneyStringSchema,
    minBalance: moneyStringSchema.nullable(),
    balance: moneyStringSchema,
  })
  .meta({ id: 'Account' });

export const listAccountsResponseSchema = z.object({
  data: z.array(accountResponseSchema),
});

export type CreateAccountInput = z.infer<typeof createAccountBodySchema>;
export type UpdateAccountInput = z.infer<typeof updateAccountBodySchema>;
export type AccountResponse = z.infer<typeof accountResponseSchema>;
