// Factories: criam dados válidos para os testes, com valores por defeito
import type { Prisma, User, Workspace, WorkspaceRole } from '../../src/generated/prisma/client.js';
import { prisma } from '../../src/lib/prisma.js';

let sequence = 0;

function nextSequence() {
  sequence += 1;
  return sequence;
}

export function createUser(overrides: Partial<Prisma.UserCreateInput> = {}) {
  const n = nextSequence();
  return prisma.user.create({
    data: {
      email: `user${n}@example.test`,
      name: `Utilizador ${n}`,
      passwordHash: 'hash-fixo-de-teste',
      ...overrides,
    },
  });
}

type WorkspaceOverrides = Partial<Omit<Prisma.WorkspaceCreateInput, 'members'>> & {
  owner?: User;
  role?: WorkspaceRole;
};

export async function createWorkspace({
  owner,
  role = 'OWNER',
  ...overrides
}: WorkspaceOverrides = {}) {
  const user = owner ?? (await createUser());
  const workspace = await prisma.workspace.create({
    data: {
      name: `Espaço ${nextSequence()}`,
      ...overrides,
      members: { create: { userId: user.id, role, acceptedAt: new Date() } },
    },
  });
  return { workspace, owner: user };
}

type AccountOverrides = Partial<Omit<Prisma.AccountCreateInput, 'workspace'>> & {
  workspace?: Workspace;
};

export async function createAccount({ workspace, ...overrides }: AccountOverrides = {}) {
  const ws = workspace ?? (await createWorkspace()).workspace;
  const n = nextSequence();

  return prisma.account.create({
    data: {
      name: `Conta ${n}`,
      icon: 'bi-bank',
      color: '#0d6efd',
      workspaceId: ws.id,
      ...overrides,
    },
  });
}
