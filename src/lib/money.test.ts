import { describe, expect, it } from 'vitest';
import { Prisma } from '../generated/prisma/client.js';
import {
  formatMoney,
  moneyDecimalSchema,
  moneyStringSchema,
  positiveMoneyStringSchema,
} from './money.js';

describe('money helpers and schemas', () => {
  it('aceita formatos monetários válidos e rejeita inválidos', () => {
    expect(moneyStringSchema.safeParse('0').success).toBe(true);
    expect(moneyStringSchema.safeParse('1250.5').success).toBe(true);
    expect(moneyStringSchema.safeParse('1250.55').success).toBe(true);
    expect(moneyStringSchema.safeParse('-42.10').success).toBe(true);

    expect(moneyStringSchema.safeParse('12.345').success).toBe(false);
    expect(moneyStringSchema.safeParse('12,34').success).toBe(false);
    expect(moneyStringSchema.safeParse('abc').success).toBe(false);
    expect(moneyStringSchema.safeParse('1e5').success).toBe(false);
    expect(moneyStringSchema.safeParse('1234567890123.00').success).toBe(false);
  });

  it('valida valores positivos mínimos de 0.01', () => {
    expect(positiveMoneyStringSchema.safeParse('0.01').success).toBe(true);
    expect(positiveMoneyStringSchema.safeParse('10.00').success).toBe(true);

    expect(positiveMoneyStringSchema.safeParse('0').success).toBe(false);
    expect(positiveMoneyStringSchema.safeParse('0.00').success).toBe(false);
    expect(positiveMoneyStringSchema.safeParse('-5.00').success).toBe(false);
  });

  it('calcula somas com Prisma.Decimal sem o erro clássico de 0.1 + 0.2 em number', () => {
    expect(0.1 + 0.2).not.toBe(0.3);

    const a = moneyDecimalSchema.parse('0.10');
    const b = moneyDecimalSchema.parse('0.20');
    const total: Prisma.Decimal = a.plus(b);

    expect(total.eq(new Prisma.Decimal('0.30'))).toBe(true);
    expect(formatMoney(total)).toBe('0.30');
  });
});
