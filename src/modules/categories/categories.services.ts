import { prisma } from '../../lib/prisma.js';
import type { CategoryType } from '../../generated/prisma/client.js';
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.schemas.js';
import { HttpError } from '../../lib/httpError.js';

export async function listCategories(
  workspaceId: string,
  includeArchived = false,
  type?: CategoryType,
) {
  const archivedFilter = includeArchived ? {} : { archivedAt: null };

  return await prisma.category.findMany({
    where: {
      workspaceId,
      parentId: null,
      ...(type ? { type } : {}),
      ...archivedFilter,
    },
    include: {
      children: {
        where: archivedFilter,
        orderBy: { position: 'asc' },
      },
    },
    orderBy: { position: 'asc' },
  });
}

export async function createCategoryRecord(
  workspaceId: string,
  parentId: string | null,
  input: CreateCategoryInput,
) {
  if (parentId !== null) {
    const parent = await prisma.category.findFirst({
      where: { id: parentId, workspaceId },
      select: { id: true, type: true, parentId: true },
    });

    if (!parent) {
      throw new HttpError(400, 'Parent category not found');
    }

    if (parent.type !== input.type) {
      throw new HttpError(400, 'Parent category type does not match.');
    }

    if (parent.parentId !== null) {
      throw new HttpError(400, 'Category hierarchy cannot exceed 2 levels.');
    }
  }

  return await prisma.category.create({
    data: {
      workspaceId,
      parentId,
      type: input.type,
      name: input.name,
      icon: input.icon,
      color: input.color,
      position: input.position,
    },
  });
}

export async function updateCategoryRecord(
  workspaceId: string,
  categoryId: string,
  input: UpdateCategoryInput,
) {
  const existing = await prisma.category.findFirst({
    where: { id: categoryId, workspaceId },
  });

  if (!existing) {
    throw new HttpError(404, 'Category not found.');
  }

  return await prisma.category.update({
    where: { id: existing.id },
    data: {
      ...(input.name !== undefined ? { name: input.name } : {}),
      ...(input.icon !== undefined ? { icon: input.icon } : {}),
      ...(input.color !== undefined ? { color: input.color } : {}),
      ...(input.position !== undefined ? { position: input.position } : {}),
      ...(input.archived !== undefined ? { archivedAt: input.archived ? new Date() : null } : {}),
    },
  });
}

export async function deleteCategoryRecord(
  workspaceId: string,
  categoryId: string,
  reassignToId?: string,
) {
  const existing = await prisma.category.findFirst({
    where: { id: categoryId, workspaceId },
    include: {
      _count: {
        select: { children: true },
      },
    },
  });

  if (!existing) {
    throw new HttpError(404, 'Category not found.');
  }

  if (existing._count.children > 0) {
    throw new HttpError(409, 'Category has child categories.');
  }

  if (reassignToId !== undefined) {
    if (reassignToId === existing.id) {
      throw new HttpError(400, 'Invalid reassign target category.');
    }

    const target = await prisma.category.findFirst({
      where: {
        id: reassignToId,
        workspaceId,
        type: existing.type,
        archivedAt: null,
      },
      select: { id: true },
    });

    if (!target) {
      throw new HttpError(400, 'Invalid reassign target category.');
    }
  }

  await prisma.category.delete({
    where: { id: existing.id },
  });

  return { status: 'deleted' };
}
