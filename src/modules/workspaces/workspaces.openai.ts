// workspaces.openapi.ts
import type { ZodOpenApiPathsObject } from 'zod-openapi';
import {
  createWorkspaceSchema,
  listWorkspacesResponseSchema,
  workspaceIdParamSchema,
  workspaceResponseSchema,
} from './workspaces.schemas.js';
import { httpErrorResponseSchema } from '../../openapi/error.schema.js';

export const workspacesPaths: ZodOpenApiPathsObject = {
  '/api/v1/workspaces': {
    get: {
      tags: ['Workspaces'],
      summary: 'Listar espaços de trabalho',
      description: 'Retorna os espaços de trabalho associados ao utilizador autenticado.',
      responses: {
        '200': {
          description: 'Lista de espaços de trabalho',
          content: {
            'application/json': { schema: listWorkspacesResponseSchema },
          },
        },
        '401': {
          description: 'Não autenticado.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
    post: {
      tags: ['Workspaces'],
      summary: 'Criar espaço de trabalho',
      description: 'Cria um novo espaço de trabalho com o utilizador como OWNER.',
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: createWorkspaceSchema },
        },
      },
      responses: {
        '201': {
          description: 'Espaço de trabalho criado',
          content: {
            'application/json': { schema: workspaceResponseSchema },
          },
        },
        '400': {
          description: 'Dados inválidos.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '401': {
          description: 'Não autenticado.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
  '/api/v1/workspaces/{workspaceId}': {
    get: {
      tags: ['Workspaces'],
      summary: 'Detalhes do espaço de trabalho',
      description: 'Retorna o identificador e o papel do utilizador no espaço.',
      requestParams: {
        path: workspaceIdParamSchema,
      },
      responses: {
        '200': {
          description: 'Detalhes do espaço',
          content: { 'application/json': { schema: workspaceResponseSchema } },
        },
        '404': {
          description: 'Espaço não encontrado ou sem acesso.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
    patch: {
      tags: ['Workspaces'],
      summary: 'Atualizar espaço de trabalho',
      description: 'Atualiza o espaço de trabalho (requer permissão EDITOR ou superior).',
      requestParams: {
        path: workspaceIdParamSchema,
      },
      responses: {
        '200': {
          description: 'Espaço atualizado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '404': {
          description: 'Espaço não encontrado ou sem permissão.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
    delete: {
      tags: ['Workspaces'],
      summary: 'Apagar espaço de trabalho',
      description: 'Remove o espaço de trabalho (requer permissão OWNER).',
      requestParams: {
        path: workspaceIdParamSchema,
      },
      responses: {
        '204': {
          description: 'Espaço apagado com sucesso',
        },
        '404': {
          description: 'Espaço não encontrado ou sem permissão.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
};
