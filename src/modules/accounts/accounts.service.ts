import { prisma } from '../../lib/prisma.js';
import { formatMoney, toDecimal } from '../../lib/money.js';
import { getBalances } from './accounts.balance.js';
import type { CreateAccountInput, UpdateAccountInput } from './accounts.schemas.js';

export async function listAccounts(workspaceId: string, includeArchived = false) {
  const accounts = await prisma.account.findMany({
    where: {
      workspaceId,
      ...(includeArchived ? {} : { archivedAt: null }),
    },
    orderBy: { createdAt: 'asc' },
  });

  const balances = await getBalances(
    workspaceId,
    accounts.map((a) => a.id),
  );

  return accounts.map((account) => ({
    ...account,
    initialBalance: formatMoney(account.initialBalance),
    minBalance: account.minBalance ? formatMoney(account.minBalance) : null,
    balance: formatMoney(balances.get(account.id) ?? account.initialBalance),
  }));
}

export async function getAccountById(workspaceId: string, accountId: string) {
  const account = await prisma.account.findFirst({
    where: { id: accountId, workspaceId },
  });

  if (!account) {
    return null;
  }

  const balances = await getBalances(workspaceId, [account.id]);

  return {
    ...account,
    initialBalance: formatMoney(account.initialBalance),
    minBalance: account.minBalance ? formatMoney(account.minBalance) : null,
    balance: formatMoney(balances.get(account.id) ?? account.initialBalance),
  };
}

export async function createAccountRecord(workspaceId: string, input: CreateAccountInput) {
  const account = await prisma.account.create({
    data: {
      workspaceId,
      kind: input.kind,
      subtype: input.subtype,
      name: input.name,
      currency: input.currency,
      initialBalance: toDecimal(input.initialBalance),
      icon: input.icon,
      color: input.color,
      minBalance: input.minBalance !== undefined ? toDecimal(input.minBalance) : null,
    },
  });

  return {
    ...account,
    initialBalance: formatMoney(account.initialBalance),
    minBalance: account.minBalance ? formatMoney(account.minBalance) : null,
    balance: formatMoney(account.initialBalance),
  };
}

export async function updateAccountRecord(
  workspaceId: string,
  accountId: string,
  input: UpdateAccountInput,
) {
  const existing = await prisma.account.findFirst({
    where: { id: accountId, workspaceId },
  });

  if (!existing) {
    return null;
  }

  const updated = await prisma.account.update({
    where: { id: existing.id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.subtype !== undefined ? { subtype: input.subtype } : {}),
      ...(input.icon !== undefined ? { icon: input.icon } : {}),
      ...(input.color !== undefined ? { color: input.color } : {}),
      ...(input.minBalance !== undefined
        ? { minBalance: input.minBalance === null ? null : toDecimal(input.minBalance) }
        : {}),
      ...(input.initialBalance !== undefined
        ? { initialBalance: toDecimal(input.initialBalance) }
        : {}),
    },
  });

  const balances = await getBalances(workspaceId, [updated.id]);

  return {
    ...updated,
    initialBalance: formatMoney(updated.initialBalance),
    minBalance: updated.minBalance ? formatMoney(updated.minBalance) : null,
    balance: formatMoney(balances.get(updated.id) ?? updated.initialBalance),
  };
}

export async function archiveAccountRecord(workspaceId: string, accountId: string) {
  const existing = await prisma.account.findFirst({
    where: { id: accountId, workspaceId },
  });

  if (!existing) {
    return { status: 'not_found' as const };
  }

  // Secção 8: verificar se existem movimentos associados; se existirem, bloquear eliminação
  // e manter apenas arquivamento (archivedAt = now)

  await prisma.account.update({
    where: { id: existing.id },
    data: { archivedAt: existing.archivedAt ?? new Date() },
  });

  return { status: 'archived' as const };
}
