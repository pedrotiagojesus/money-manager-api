import type { ZodOpenApiPathsObject } from 'zod-openapi';
import {
  categoryResponseSchema,
  createCategoryBodySchema,
  categoryItemPathSchema,
  updateCategoryBodySchema,
  workspaceCategoriesPathSchema,
  listCategoriesQuerySchema,
} from './categories.schemas.js';
import { httpErrorResponseSchema } from '../../openapi/error.schema.js';

export const categoriesPaths: ZodOpenApiPathsObject = {
  '/api/v1/auth/workspaces/{workspaceId}/categories': {
    get: {
      tags: ['Categorias'],
      summary: 'Listar categorias',
      description: 'Retorna a lista de categorias dentro do espaço de trabalho.',
      requestParams: {
        path: workspaceCategoriesPathSchema,
        query: listCategoriesQuerySchema,
      },
      responses: {
        '200': {
          description: 'Lista de categorias',
          content: { 'application/json': { schema: categoryResponseSchema } },
        },
      },
    },
    post: {
      tags: ['Categorias'],
      summary: 'Criar categoria',
      description: 'Cria uma nova categoria dentro do espaço de trabalho.',
      requestParams: {
        path: workspaceCategoriesPathSchema,
      },
      requestBody: {
        required: true,
        content: { 'application/json': { schema: createCategoryBodySchema } },
      },
      responses: {
        '201': {
          description: 'Categoria criada',
          content: { 'application/json': { schema: categoryResponseSchema } },
        },
        '400': {
          description:
            'Erro de validação ou regra de hierarquia: categoria pai inexistente, tipo incompatível ou limite de 2 níveis excedido.',
          content: {
            'application/json': {
              schema: httpErrorResponseSchema,
              examples: {
                parentNotFound: {
                  summary: 'Categoria pai não encontrada',
                  value: {
                    message: 'Parent category not found',
                  },
                },
                parentTypeMismatch: {
                  summary: 'Tipo da categoria pai não coincide',
                  value: {
                    message: 'Parent category type does not match.',
                  },
                },
                maxDepthExceeded: {
                  summary: 'Hierarquia excede 2 níveis',
                  value: {
                    message: 'Category hierarchy cannot exceed 2 levels.',
                  },
                },
              },
            },
          },
        },
      },
    },
    patch: {
      tags: ['Categorias'],
      summary: 'Atualizar categoria',
      description: 'Atualiza os dados ou o estado de arquivo de uma categoria.',
      requestParams: {
        path: categoryItemPathSchema,
      },
      requestBody: {
        required: true,
        content: { 'application/json': { schema: updateCategoryBodySchema } },
      },
      responses: {
        '200': {
          description: 'Categoria atualizada',
          content: { 'application/json': { schema: categoryResponseSchema } },
        },
        '400': {
          description: 'Erro de validação ou regra de domínio.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '404': {
          description: 'Categoria não encontrada.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
    delete: {
      tags: ['Categorias'],
      summary: 'Apagar categoria',
      description:
        'Remove uma categoria do espaço de trabalho (ou rejeita se tiver subcategorias).',
      requestParams: {
        path: categoryItemPathSchema,
      },
      responses: {
        '204': {
          description: 'Categoria apagada com sucesso',
        },
        '400': {
          description: 'Parâmetros inválidos ou regra de reassociação violada.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '404': {
          description: 'Categoria não encontrada.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '409': {
          description: 'A categoria possui subcategorias associadas.',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
};
