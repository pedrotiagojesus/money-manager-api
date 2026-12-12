import { z } from 'zod';
import { CategoryType } from '../../generated/prisma/client.js';
import { hexColorSchema } from '../../lib/validations.js';

export const createCategoryBodySchema = z.object({
  parentId: z.uuid().optional(),
  type: z.enum(CategoryType).default(CategoryType.INCOME),
  name: z.string().trim().min(1).max(100),
  icon: z.string().trim().min(1).max(50),
  color: hexColorSchema,
  position: z.number().int().min(0).default(0),
});

export const updateCategoryBodySchema = z.object({
  parentId: z.uuid().optional(),
  type: z.enum(CategoryType).default(CategoryType.INCOME).optional(),
  name: z.string().trim().min(1).max(100).optional(),
  icon: z.string().trim().min(1).max(50).optional(),
  color: hexColorSchema.optional(),
  position: z.number().int().min(0).default(0).optional(),
  archived: z.boolean().optional(),
});

export const workspaceCategoriesPathSchema = z.object({
  workspaceId: z.uuid(),
});

export const listCategoriesQuerySchema = z.object({
  includeArchived: z.enum(['true', 'false']).optional(),
});

export const categoryItemPathSchema = z.object({
  workspaceId: z.uuid(),
  includeArchived: z.string().optional(),
});

export const categoryResponseSchema = z
  .object({
    id: z.uuid(),
    workspaceId: z.uuid(),
    parentId: z.uuid().optional(),
    type: z.enum(CategoryType),
    name: z.string(),
    icon: z.string(),
    color: hexColorSchema,
    position: z.number().int(),
    archivedAt: z.date().nullable(),
    createdAt: z.date(),
    updatedAt: z.date(),
  })
  .meta({ id: 'Category' });

export type CreateCategoryInput = z.infer<typeof createCategoryBodySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategoryBodySchema>;
