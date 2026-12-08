import { z } from 'zod';
import { Prisma } from '../generated/prisma/client.js';

const MONEY_STRING_REGEX = /^-?\d{1,12}(\.\d{1,2})?$/;
const MIN_POSITIVE_AMOUNT = new Prisma.Decimal('0.01');

export const moneyStringSchema = z
  .string()
  .trim()
  .regex(MONEY_STRING_REGEX, 'Valor monetário inválido (máx. 2 casas decimais)')
  .refine((val) => {
    try {
      new Prisma.Decimal(val);
      return true;
    } catch {
      return false;
    }
  }, 'Valor decimal inválido');

export const positiveMoneyStringSchema = moneyStringSchema.refine(
  (val) => new Prisma.Decimal(val).gte(MIN_POSITIVE_AMOUNT),
  'O valor deve ser pelo menos 0.01',
);

export const moneyDecimalSchema = moneyStringSchema.transform((val) => new Prisma.Decimal(val));

export const positiveMoneyDecimalSchema = positiveMoneyStringSchema.transform(
  (val) => new Prisma.Decimal(val),
);

export function toDecimal(value: Prisma.Decimal | string | number): Prisma.Decimal {
  if (value instanceof Prisma.Decimal) {
    return value;
  }
  return new Prisma.Decimal(value);
}

export function formatMoney(value: Prisma.Decimal | string | number): string {
  return toDecimal(value).toFixed(2);
}
