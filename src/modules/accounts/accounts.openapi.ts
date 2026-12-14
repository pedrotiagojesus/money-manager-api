import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { z } from 'zod';
import {
  accountResponseSchema,
  createAccountBodySchema,
  listAccountsResponseSchema,
  updateAccountBodySchema,
} from './accounts.schemas.js';
import { httpErrorResponseSchema } from '../../openapi/error.schema.js';

const workspaceAccountsPathSchema = z.object({
  workspaceId: z.uuid(),
});

const accountItemPathSchema = z.object({
  workspaceId: z.uuid(),
  accountId: z.uuid(),
});

const accountListQuerySchema = z.object({
  includeArchived: z.enum(['true', 'false']).optional(),
});

const singleAccountResponseSchema = z.object({
  data: accountResponseSchema,
});

// Ajusta o prefixo (/api/v1 ou /api/v1/auth) conforme o mount real no app.ts
export const accountsPaths: ZodOpenApiPathsObject = {
  '/api/v1/workspaces/{workspaceId}/accounts': {
    get: {
      tags: ['Contas'],
      summary: 'Listar contas',
      description: 'Lista as contas do espaço de trabalho com o saldo calculado.',
      requestParams: {
        path: workspaceAccountsPathSchema,
        query: accountListQuerySchema,
      },
      responses: {
        '200': {
          description: 'Lista de contas devolvida',
          content: { 'application/json': { schema: listAccountsResponseSchema } },
        },
        '401': {
          description: 'Não autenticado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '403': {
          description: 'Sem permissão no espaço de trabalho',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
    post: {
      tags: ['Contas'],
      summary: 'Criar conta',
      description: 'Cria uma nova conta de liquidez no espaço de trabalho.',
      requestParams: {
        path: workspaceAccountsPathSchema,
      },
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: createAccountBodySchema },
        },
      },
      responses: {
        '201': {
          description: 'Conta criada',
          content: { 'application/json': { schema: singleAccountResponseSchema } },
        },
        '400': {
          description: 'Dados de conta inválidos',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '401': {
          description: 'Não autenticado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '403': {
          description: 'Requer papel EDITOR ou OWNER',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
  '/api/v1/workspaces/{workspaceId}/accounts/{accountId}': {
    get: {
      tags: ['Contas'],
      summary: 'Obter detalhe da conta',
      description: 'Devolve os detalhes e o saldo calculado de uma conta.',
      requestParams: {
        path: accountItemPathSchema,
      },
      responses: {
        '200': {
          description: 'Detalhe da conta',
          content: { 'application/json': { schema: singleAccountResponseSchema } },
        },
        '401': {
          description: 'Não autenticado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '403': {
          description: 'Sem permissão no espaço de trabalho',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '404': {
          description: 'Conta não encontrada',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
    patch: {
      tags: ['Contas'],
      summary: 'Atualizar conta',
      description: 'Atualiza atributos da conta no espaço de trabalho.',
      requestParams: {
        path: accountItemPathSchema,
      },
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: updateAccountBodySchema },
        },
      },
      responses: {
        '200': {
          description: 'Conta atualizada',
          content: { 'application/json': { schema: singleAccountResponseSchema } },
        },
        '400': {
          description: 'Dados de atualização inválidos',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '401': {
          description: 'Não autenticado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '403': {
          description: 'Requer papel EDITOR ou OWNER',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '404': {
          description: 'Conta não encontrada',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
    delete: {
      tags: ['Contas'],
      summary: 'Arquivar conta',
      description: 'Define archivedAt na conta em vez de apagar fisicamente.',
      requestParams: {
        path: accountItemPathSchema,
      },
      responses: {
        '204': {
          description: 'Conta arquivada',
        },
        '401': {
          description: 'Não autenticado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '403': {
          description: 'Requer papel EDITOR ou OWNER',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '404': {
          description: 'Conta não encontrada',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
};
