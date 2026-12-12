import { Router } from 'express';
import { CategoryType } from '../../generated/prisma/client.js';
import { requireAuth } from '../../middleware/auth.js';
import { workspaceAccess } from '../../middleware/workspaceAccess.js';
import {
  createCategoryRecord,
  deleteCategoryRecord,
  listCategories,
  updateCategoryRecord,
} from './categories.services.js';
import { createCategoryBodySchema, updateCategoryBodySchema } from './categories.schemas.js';

export function categoriesRouter() {
  const router = Router({ mergeParams: true });

  router.get(
    '/workspaces/:workspaceId/categories',
    requireAuth,
    workspaceAccess('VIEWER'),
    async (req, res) => {
      const { workspaceId } = req.params as { workspaceId: string };
      const includeArchived = req.query.includeArchived === 'true';
      const items = await listCategories(
        workspaceId,
        includeArchived,
        req.query.type as CategoryType,
      );
      res.json({ data: items });
    },
  );

  router.post(
    '/workspaces/:workspaceId/categories',
    requireAuth,
    workspaceAccess('EDITOR'),
    async (req, res) => {
      const { workspaceId } = req.params as { workspaceId: string };
      const parsed = createCategoryBodySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Dados de categoria inválidos', details: parsed.error });
        return;
      }

      const created = await createCategoryRecord(
        workspaceId,
        parsed.data.parentId ?? null,
        parsed.data,
      );
      res.status(201).json({ data: created });
    },
  );

  router.patch(
    '/workspaces/:workspaceId/categories/:categoryId',
    requireAuth,
    workspaceAccess('EDITOR'),
    async (req, res) => {
      const { workspaceId, categoryId } = req.params as {
        workspaceId: string;
        categoryId: string;
      };
      const parsed = updateCategoryBodySchema.safeParse(req.body);
      if (!parsed.success) {
        res.status(400).json({ error: 'Dados de atualização inválidos', details: parsed.error });
        return;
      }

      const updated = await updateCategoryRecord(workspaceId, categoryId, parsed.data);

      res.json({ data: updated });
    },
  );

  router.delete(
    '/workspaces/:workspaceId/categories/:categoryId',
    requireAuth,
    workspaceAccess('EDITOR'),
    async (req, res) => {
      const { workspaceId, categoryId } = req.params as {
        workspaceId: string;
        categoryId: string;
      };
      await deleteCategoryRecord(
        workspaceId,
        categoryId,
        req.query.reassignToId as string | undefined,
      );
      res.status(204).send();
    },
  );

  return router;
}
