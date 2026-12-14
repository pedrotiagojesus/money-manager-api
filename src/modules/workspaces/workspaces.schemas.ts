import { z } from 'zod';

export const createWorkspaceSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'O nome do workspace é obrigatório')
    .max(100, 'O nome não pode exceder 100 caracteres'),
});

export const workspaceIdParamSchema = z.object({
  workspaceId: z.uuid(),
});

export const workspaceResponseSchema = z
  .object({
    id: z.uuid(),
    name: z.string(),
    baseCurrency: z.string(),
    role: z.string().optional(),
  })
  .meta({ id: 'Workspace' });

export const listWorkspacesResponseSchema = z
  .object({
    workspaces: z.array(workspaceResponseSchema),
  })
  .meta({ id: 'WorkspaceListResponse' });

export type CreateWorkspaceInput = z.infer<typeof createWorkspaceSchema>;
