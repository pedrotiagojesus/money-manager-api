import type { ZodOpenApiPathsObject } from 'zod-openapi';
import { z } from 'zod';
import { createAccountBodySchema, updateAccountBodySchema } from './accounts.schemas.js';

const accountIdPathSchema = z.object({
  accountId: z.uuid(),
});

const accountListQuerySchema = z.object({
  includeArchived: z.enum(['true', 'false']).optional(),
});

export const accountsPaths: ZodOpenApiPathsObject = {
  '/api/v1/accounts': {
    get: {
      tags: ['Contas'],
      summary: 'Listar contas',
      description: 'Lista as contas do espaço de trabalho com o saldo calculado.',
      requestParams: {
        query: accountListQuerySchema,
      },
      responses: {
        '200': { description: 'Lista de contas devolvida' },
        '401': { description: 'Não autenticado' },
        '403': { description: 'Sem permissão no espaço de trabalho' },
      },
    },
    post: {
      tags: ['Contas'],
      summary: 'Criar conta',
      description: 'Cria uma nova conta de liquidez no espaço de trabalho.',
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: createAccountBodySchema },
        },
      },
      responses: {
        '201': { description: 'Conta criada' },
        '400': { description: 'Dados de conta inválidos' },
        '401': { description: 'Não autenticado' },
        '403': { description: 'Requer papel EDITOR ou OWNER' },
      },
    },
  },
  '/api/v1/accounts/{accountId}': {
    get: {
      tags: ['Contas'],
      summary: 'Obter detalhe da conta',
      description: 'Devolve os detalhes e o saldo calculado de uma conta.',
      requestParams: {
        path: accountIdPathSchema,
      },
      responses: {
        '200': { description: 'Detalhe da conta' },
        '401': { description: 'Não autenticado' },
        '403': { description: 'Sem permissão no espaço de trabalho' },
        '404': { description: 'Conta não encontrada' },
      },
    },
    patch: {
      tags: ['Contas'],
      summary: 'Atualizar conta',
      description: 'Atualiza atributos da conta no espaço de trabalho.',
      requestParams: {
        path: accountIdPathSchema,
      },
      requestBody: {
        required: true,
        content: {
          'application/json': { schema: updateAccountBodySchema },
        },
      },
      responses: {
        '200': { description: 'Conta atualizada' },
        '400': { description: 'Dados de atualização inválidos' },
        '401': { description: 'Não autenticado' },
        '403': { description: 'Requer papel EDITOR ou OWNER' },
        '404': { description: 'Conta não encontrada' },
      },
    },
    delete: {
      tags: ['Contas'],
      summary: 'Arquivar conta',
      description: 'Define archivedAt na conta em vez de apagar fisicamente.',
      requestParams: {
        path: accountIdPathSchema,
      },
      responses: {
        '204': { description: 'Conta arquivada' },
        '401': { description: 'Não autenticado' },
        '403': { description: 'Requer papel EDITOR ou OWNER' },
        '404': { description: 'Conta não encontrada' },
      },
    },
  },
};
