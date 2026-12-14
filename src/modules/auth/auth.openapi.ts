import type { ZodOpenApiPathsObject } from 'zod-openapi';
import {
  forgotPasswordBodySchema,
  forgotPasswordResponseSchema,
  loginBodySchema,
  loginResponseSchema,
  registerBodySchema,
  resetPasswordBodySchema,
  userResponseSchema,
  verifyEmailSchema,
} from './auth.schemas.js';
import { httpErrorResponseSchema } from '../../openapi/error.schema.js';

export const authPaths: ZodOpenApiPathsObject = {
  '/api/v1/auth/register': {
    post: {
      tags: ['Autenticação'],
      summary: 'Criar conta e espaço pessoal',
      description: 'Envia um email com o link de verificação, válido durante 24 horas.',
      requestBody: {
        required: true,
        content: { 'application/json': { schema: registerBodySchema } },
      },
      responses: {
        '201': {
          description: 'Conta criada',
          content: { 'application/json': { schema: userResponseSchema } },
        },
        '400': {
          description: 'Dados inválidos',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '409': {
          description: 'Já existe uma conta com este email',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
  '/api/v1/auth/verify-email': {
    post: {
      tags: ['Autenticação'],
      summary: 'Verificar email',
      description: 'Verifica o email do utilizador com o token de verificação.',
      requestBody: {
        required: true,
        content: { 'application/json': { schema: verifyEmailSchema } },
      },
      responses: {
        '204': { description: 'Email verificado' },
        '400': {
          description: 'Token inválido ou expirado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
  '/api/v1/auth/login': {
    post: {
      tags: ['Autenticação'],
      summary: 'Iniciar sessão',
      description: 'Inicia sessão com o email e password do utilizador.',
      requestBody: {
        required: true,
        content: { 'application/json': { schema: loginBodySchema } },
      },
      responses: {
        '200': {
          description: 'Sessão iniciada',
          content: { 'application/json': { schema: loginResponseSchema } },
        },
        '401': {
          description: 'Email ou password incorretos',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
        '403': {
          description: 'Email não verificado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
  '/api/v1/auth/refresh': {
    post: {
      tags: ['Autenticação'],
      summary: 'Atualizar token de acesso',
      description: 'Atualiza o token de acesso com o token de atualização.',
      responses: {
        '200': {
          description: 'Token atualizado',
          content: { 'application/json': { schema: loginResponseSchema } },
        },
        '401': {
          description: 'Token inválido ou expirado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
  '/api/v1/auth/logout': {
    post: {
      tags: ['Autenticação'],
      summary: 'Encerrar sessão',
      description: 'Encerra a sessão do utilizador e invalida o token de atualização.',
      responses: {
        '204': { description: 'Sessão encerrada' },
      },
    },
  },
  '/api/v1/auth/forgot-password': {
    post: {
      tags: ['Autenticação'],
      summary: 'Esquecer a password',
      description: 'Envia um email com um link para definir uma nova password.',
      requestBody: {
        required: true,
        content: { 'application/json': { schema: forgotPasswordBodySchema } },
      },
      responses: {
        '202': {
          description: 'Email enviado com o link',
          content: { 'application/json': { schema: forgotPasswordResponseSchema } },
        },
      },
    },
  },
  '/api/v1/auth/reset-password': {
    post: {
      tags: ['Autenticação'],
      summary: 'Recuperar password',
      description: 'Define uma nova password.',
      requestBody: {
        required: true,
        content: { 'application/json': { schema: resetPasswordBodySchema } },
      },
      responses: {
        '204': { description: 'Nova password definida' },
        '400': {
          description: 'Link inválido ou expirado',
          content: { 'application/json': { schema: httpErrorResponseSchema } },
        },
      },
    },
  },
};
