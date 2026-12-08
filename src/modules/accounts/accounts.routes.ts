import { Router } from 'express';
import { workspaceAccess } from '../../middleware/workspaceAccess.js';
import {
  archiveAccountRecord,
  createAccountRecord,
  getAccountById,
  listAccounts,
  updateAccountRecord,
} from './accounts.service.js';
import { createAccountBodySchema, updateAccountBodySchema } from './accounts.schemas.js';
import { requireAuth } from '../../middleware/auth.js';

export function accountsRouter() {
  const router = Router({ mergeParams: true });

  router.get(
    '/workspaces/:workspaceId/accounts',
    requireAuth,
    workspaceAccess('VIEWER'),
    async (req, res, next) => {
      try {
        const { workspaceId } = req.params as { workspaceId: string };
        const includeArchived = req.query.includeArchived === 'true';
        const items = await listAccounts(workspaceId, includeArchived);
        res.json({ data: items });
      } catch (err) {
        next(err);
      }
    },
  );

  router.post(
    '/workspaces/:workspaceId/accounts',
    requireAuth,
    workspaceAccess('EDITOR'),
    async (req, res, next) => {
      try {
        const { workspaceId } = req.params as { workspaceId: string };
        const parsed = createAccountBodySchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Dados de conta inválidos', details: parsed.error });
          return;
        }

        const created = await createAccountRecord(workspaceId, parsed.data);
        res.status(201).json({ data: created });
      } catch (err) {
        next(err);
      }
    },
  );

  router.get(
    '/workspaces/:workspaceId/accounts/:accountId',
    requireAuth,
    workspaceAccess('VIEWER'),
    async (req, res, next) => {
      try {
        const { workspaceId, accountId } = req.params as { workspaceId: string; accountId: string };
        const account = await getAccountById(workspaceId, accountId);
        if (!account) {
          res.status(404).json({ error: 'Conta não encontrada' });
          return;
        }
        res.json({ data: account });
      } catch (err) {
        next(err);
      }
    },
  );

  router.patch(
    '/workspaces/:workspaceId/accounts/:accountId',
    requireAuth,
    workspaceAccess('EDITOR'),
    async (req, res, next) => {
      try {
        const { workspaceId, accountId } = req.params as { workspaceId: string; accountId: string };
        const parsed = updateAccountBodySchema.safeParse(req.body);
        if (!parsed.success) {
          res.status(400).json({ error: 'Dados de atualização inválidos', details: parsed.error });
          return;
        }

        const updated = await updateAccountRecord(workspaceId, accountId, parsed.data);
        if (!updated) {
          res.status(404).json({ error: 'Conta não encontrada' });
          return;
        }

        res.json({ data: updated });
      } catch (err) {
        next(err);
      }
    },
  );

  router.delete(
    '/workspaces/:workspaceId/accounts/:accountId',
    requireAuth,
    workspaceAccess('EDITOR'),
    async (req, res, next) => {
      try {
        const { workspaceId, accountId } = req.params as { workspaceId: string; accountId: string };
        const result = await archiveAccountRecord(workspaceId, accountId);
        if (result.status === 'not_found') {
          res.status(404).json({ error: 'Conta não encontrada' });
          return;
        }
        res.status(204).send();
      } catch (err) {
        next(err);
      }
    },
  );

  return router;
}
