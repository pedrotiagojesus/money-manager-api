import { Prisma } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';
import { toDecimal } from '../../lib/money.js';

export async function getBalances(
  workspaceId: string,
  accountIds: string[],
): Promise<Map<string, Prisma.Decimal>> {
  const balances = new Map<string, Prisma.Decimal>();

  if (accountIds.length === 0) {
    return balances;
  }

  const accounts = await prisma.account.findMany({
    where: {
      workspaceId,
      id: { in: accountIds },
    },
    select: {
      id: true,
      initialBalance: true,
    },
  });

  for (const account of accounts) {
    balances.set(account.id, toDecimal(account.initialBalance));
  }

  return balances;
}
