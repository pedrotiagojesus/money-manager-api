// Factories: criam dados válidos para os testes, com valores por defeito
import { randomUUID } from 'crypto';
import type {
  Category,
  Prisma,
  User,
  Workspace,
  WorkspaceRole,
} from '../../src/generated/prisma/client.js';
import { prisma } from '../../src/lib/prisma.js';
import { seedDefaultCategories } from '../../src/modules/categories/default-categories.js';

let sequence = 0;

function nextSequence() {
  sequence += 1;
  return sequence;
}

export function createUser(overrides: Partial<Prisma.UserCreateInput> = {}) {
  const n = nextSequence();
  const suffix = randomUUID().slice(0, 8);
  return prisma.user.create({
    data: {
      email: `user${n}-${suffix}@example.test`,
      name: `Utilizador ${n}`,
      passwordHash: 'hash-fixo-de-teste',
      ...overrides,
    },
  });
}

type WorkspaceOverrides = Partial<Omit<Prisma.WorkspaceCreateInput, 'members'>> & {
  owner?: User;
  role?: WorkspaceRole;
  seedDefaults?: boolean;
};

export async function createWorkspace({
  owner,
  role = 'OWNER',
  seedDefaults = false,
  ...overrides
}: WorkspaceOverrides = {}) {
  const user = owner ?? (await createUser());
  const workspace = await prisma.$transaction(async (tx) => {
    const createdWorkspace = await tx.workspace.create({
      data: {
        name: `Espaço ${nextSequence()}`,
        ...overrides,
        members: { create: { userId: user.id, role, acceptedAt: new Date() } },
      },
    });

    if (seedDefaults) {
      await seedDefaultCategories(createdWorkspace.id, tx);
    }

    return createdWorkspace;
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

type CategoryOverrides = Partial<
  Omit<Prisma.CategoryUncheckedCreateInput, 'workspaceId' | 'parentId' | 'type'>
> & {
  workspace?: Workspace;
  type?: 'EXPENSE' | 'INCOME';
  parent?: Pick<Category, 'id'> | null;
};

export async function createCategory({
  workspace,
  type,
  parent,
  ...overrides
}: CategoryOverrides = {}) {
  const ws = workspace ?? (await createWorkspace()).workspace;
  const n = nextSequence();

  return prisma.category.create({
    data: {
      workspaceId: ws.id,
      parentId: parent?.id ?? null,
      type: type ?? 'EXPENSE',
      name: `Categoria ${n}`,
      icon: 'bi-tag',
      color: '#0d6efd',
      position: 0,
      ...overrides,
    },
  });
}
