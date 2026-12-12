import type { CategoryType } from '../../generated/prisma/client.js';
import { prisma } from '../../lib/prisma.js';

type PrismaTx = Parameters<Parameters<typeof prisma.$transaction>[0]>[0];

interface DefaultCategorySeed {
  name: string;
  type: CategoryType;
  icon: string;
  color: string;
  position: number;
  children?: {
    name: string;
    icon: string;
    color: string;
    position: number;
  }[];
}

const DEFAULT_CATEGORIES: DefaultCategorySeed[] = [
  {
    name: 'Salário',
    type: 'INCOME',
    icon: 'wallet',
    color: '#16a34a',
    position: 1,
  },
  {
    name: 'Outros Rendimentos',
    type: 'INCOME',
    icon: 'trending-up',
    color: '#10b981',
    position: 2,
    children: [
      {
        name: 'Reembolsos',
        icon: 'rotate-ccw',
        color: '#34d399',
        position: 1,
      },
      {
        name: 'Juros e dividendos',
        icon: 'landmark',
        color: '#059669',
        position: 2,
      },
      {
        name: 'Presentes',
        icon: 'gift',
        color: '#6ee7b7',
        position: 3,
      },
    ],
  },
  {
    name: 'Habitação',
    type: 'EXPENSE',
    icon: 'home',
    color: '#2563eb',
    position: 1,
    children: [
      {
        name: 'Renda ou prestação',
        icon: 'key-round',
        color: '#3b82f6',
        position: 1,
      },
      {
        name: 'Água',
        icon: 'droplets',
        color: '#0ea5e9',
        position: 2,
      },
      {
        name: 'Eletricidade e gás',
        icon: 'zap',
        color: '#f59e0b',
        position: 3,
      },
      {
        name: 'Internet',
        icon: 'wifi',
        color: '#6366f1',
        position: 4,
      },
      {
        name: 'Telemóvel',
        icon: 'smartphone',
        color: '#8b5cf6',
        position: 5,
      },
    ],
  },
  {
    name: 'Alimentação',
    type: 'EXPENSE',
    icon: 'utensils',
    color: '#ef4444',
    position: 2,
    children: [
      {
        name: 'Supermercado',
        icon: 'shopping-cart',
        color: '#f97316',
        position: 1,
      },
      {
        name: 'Restaurantes',
        icon: 'coffee',
        color: '#e11d48',
        position: 2,
      },
    ],
  },
  {
    name: 'Transportes',
    type: 'EXPENSE',
    icon: 'car',
    color: '#eab308',
    position: 3,
    children: [
      {
        name: 'Combustível',
        icon: 'fuel',
        color: '#ca8a04',
        position: 1,
      },
      {
        name: 'Transportes públicos',
        icon: 'train-front',
        color: '#0284c7',
        position: 2,
      },
      {
        name: 'Manutenção',
        icon: 'wrench',
        color: '#d97706',
        position: 3,
      },
    ],
  },
  {
    name: 'Saúde',
    type: 'EXPENSE',
    icon: 'heart-pulse',
    color: '#ec4899',
    position: 4,
    children: [
      {
        name: 'Farmácia',
        icon: 'pill',
        color: '#f43f5e',
        position: 1,
      },
      {
        name: 'Consultas',
        icon: 'stethoscope',
        color: '#db2777',
        position: 2,
      },
    ],
  },
  {
    name: 'Lazer',
    type: 'EXPENSE',
    icon: 'sparkles',
    color: '#a855f7',
    position: 5,
    children: [
      {
        name: 'Subscrições',
        icon: 'repeat',
        color: '#c084fc',
        position: 1,
      },
      {
        name: 'Viagens',
        icon: 'plane',
        color: '#06b6d4',
        position: 2,
      },
    ],
  },
  {
    name: 'Educação',
    type: 'EXPENSE',
    icon: 'graduation-cap',
    color: '#6366f1',
    position: 6,
  },
  {
    name: 'Outras despesas',
    type: 'EXPENSE',
    icon: 'more-horizontal',
    color: '#64748b',
    position: 7,
  },
];

export const seedDefaultCategories = async (workspaceId: string, tx: PrismaTx = prisma) => {
  for (const item of DEFAULT_CATEGORIES) {
    const createdParent = await tx.category.create({
      data: {
        workspaceId,
        parentId: null,
        type: item.type,
        name: item.name,
        icon: item.icon,
        color: item.color,
        position: item.position,
      },
      select: { id: true },
    });

    if (item.children?.length) {
      await tx.category.createMany({
        data: item.children.map((child) => ({
          workspaceId,
          parentId: createdParent.id,
          type: item.type,
          name: child.name,
          icon: child.icon,
          color: child.color,
          position: child.position,
        })),
      });
    }
  }
};
