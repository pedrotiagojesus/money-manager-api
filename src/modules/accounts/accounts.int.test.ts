import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from '../../app.js';
import { signAccessToken } from '../../lib/jwt.js';
import { createWorkspace } from '../../../test/factories/index.js';
import { accountResponseSchema, listAccountsResponseSchema } from './accounts.schemas.js';

const app = createApp();

describe('POST /api/v1/workspaces/:workspaceId/accounts', () => {
  it('cria uma conta com saldo inicial formatado', async () => {
    const { workspace, owner } = await createWorkspace();
    const ownerToken = await signAccessToken(owner.id);

    const createRes = await request(app)
      .post(`/api/v1/workspaces/${workspace.id}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        kind: 'CASH',
        subtype: 'CHECKING',
        name: 'Conta Principal',
        currency: 'EUR',
        initialBalance: '1250.50',
        icon: 'bi-bank',
        color: '#198754',
        minBalance: '100.00',
      });

    expect(createRes.status).toBe(201);
    const body = createRes.body as { data?: unknown };
    const account = accountResponseSchema.parse(body.data);

    expect(account.initialBalance).toBe('1250.50');
    expect(account.balance).toBe('1250.50');
    expect(account.minBalance).toBe('100.00');
  });

  it('lê uma conta', async () => {
    const { workspace, owner } = await createWorkspace();
    const ownerToken = await signAccessToken(owner.id);
    const workspaceId = workspace.id;

    const createRes = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        kind: 'CASH',
        subtype: 'CHECKING',
        name: 'Conta Principal',
        currency: 'EUR',
        initialBalance: '1250.50',
        icon: 'bi-bank',
        color: '#198754',
        minBalance: '100.00',
      });

    expect(createRes.status).toBe(201);
    const createdBody = createRes.body as { data?: unknown };
    const created = accountResponseSchema.parse(createdBody.data);
    const createdId = created.id;

    const listRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(listRes.status).toBe(200);

    const listed = listAccountsResponseSchema.parse(listRes.body).data;
    expect(listed.some((a: { id: string }) => a.id === createdId)).toBe(true);

    const detailRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts/${createdId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(detailRes.status).toBe(200);
    const detailBody = detailRes.body as { data?: unknown };
    const detail = accountResponseSchema.parse(detailBody.data);
    expect(detail.balance).toBe('1250.50');
  });

  it('atualiza uma conta', async () => {
    const { workspace, owner } = await createWorkspace();
    const ownerToken = await signAccessToken(owner.id);
    const workspaceId = workspace.id;

    const createRes = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        kind: 'CASH',
        subtype: 'CHECKING',
        name: 'Conta Principal',
        currency: 'EUR',
        initialBalance: '1250.50',
        icon: 'bi-bank',
        color: '#198754',
        minBalance: '100.00',
      });

    expect(createRes.status).toBe(201);
    const createdBody = createRes.body as { data?: unknown };
    const created = accountResponseSchema.parse(createdBody.data);
    const createdId = created.id;

    const listRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(listRes.status).toBe(200);

    const listed = listAccountsResponseSchema.parse(listRes.body).data;
    expect(listed.some((a: { id: string }) => a.id === createdId)).toBe(true);

    const detailRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts/${createdId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(detailRes.status).toBe(200);

    const patchRes = await request(app)
      .patch(`/api/v1/workspaces/${workspaceId}/accounts/${createdId}`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({ name: 'Conta Ordenado', color: '#0d6efd' });
    expect(patchRes.status).toBe(200);
    const patchBody = patchRes.body as { data?: unknown };
    const patch = accountResponseSchema.parse(patchBody.data);
    expect(patch.name).toBe('Conta Ordenado');
    expect(patch.color).toBe('#0d6efd');
  });

  it('arquiva uma conta', async () => {
    const { workspace, owner } = await createWorkspace();
    const ownerToken = await signAccessToken(owner.id);
    const workspaceId = workspace.id;

    const createRes = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        kind: 'CASH',
        subtype: 'CHECKING',
        name: 'Conta Principal',
        currency: 'EUR',
        initialBalance: '1250.50',
        icon: 'bi-bank',
        color: '#198754',
        minBalance: '100.00',
      });

    expect(createRes.status).toBe(201);
    const createdBody = createRes.body as { data?: unknown };
    const created = accountResponseSchema.parse(createdBody.data);
    const createdId = created.id;

    const listRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(listRes.status).toBe(200);

    const listed = listAccountsResponseSchema.parse(listRes.body).data;
    expect(listed.some((a: { id: string }) => a.id === createdId)).toBe(true);

    const detailRes = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts/${createdId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(detailRes.status).toBe(200);

    const deleteRes = await request(app)
      .delete(`/api/v1/workspaces/${workspaceId}/accounts/${createdId}`)
      .set('Authorization', `Bearer ${ownerToken}`);
    expect(deleteRes.status).toBe(204);

    const listAfterArchive = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`);
    const listedAfterArchive = listAccountsResponseSchema.parse(listAfterArchive.body).data;
    expect(listedAfterArchive.some((a: { id: string }) => a.id === createdId)).toBe(false);

    const listWithArchived = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts?includeArchived=true`)
      .set('Authorization', `Bearer ${ownerToken}`);
    const listedWithArchived = listAccountsResponseSchema.parse(listWithArchived.body).data;
    expect(listedWithArchived.some((a: { id: string }) => a.id === createdId)).toBe(true);
  });

  it('devolve 400 quando os dados de criação ou atualização são inválidos', async () => {
    const { workspace, owner } = await createWorkspace();
    const ownerToken = await signAccessToken(owner.id);
    const workspaceId = workspace.id;

    const res = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        kind: 'CASH',
        subtype: 'CHECKING',
        name: 'Conta Inválida',
        currency: 'EURO',
        initialBalance: '12.345',
        icon: 'bi-bank',
        color: 'azul',
      });

    expect(res.status).toBe(400);
  });

  it('bloqueia VIEWER com 403 em operações de escrita', async () => {
    const { workspace, owner: viewer } = await createWorkspace({ role: 'VIEWER' });
    const viewerToken = await signAccessToken(viewer.id);
    const workspaceId = workspace.id;

    const postRes = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${viewerToken}`)
      .send({
        kind: 'CASH',
        subtype: 'WALLET',
        name: 'Carteira Viewer',
        currency: 'EUR',
        initialBalance: '20.00',
        icon: 'bi-wallet2',
        color: '#6c757d',
      });

    expect(postRes.status).toBe(403);
  });

  it('garante isolamento entre espaços de trabalho devolvendo 404 para conta de outro espaço', async () => {
    const { workspace, owner } = await createWorkspace();
    const ownerToken = await signAccessToken(owner.id);
    const workspaceId = workspace.id;

    const createRes = await request(app)
      .post(`/api/v1/workspaces/${workspaceId}/accounts`)
      .set('Authorization', `Bearer ${ownerToken}`)
      .send({
        kind: 'CASH',
        subtype: 'CHECKING',
        name: 'Conta Principal',
        currency: 'EUR',
        initialBalance: '1250.50',
        icon: 'bi-bank',
        color: '#198754',
        minBalance: '100.00',
      });

    expect(createRes.status).toBe(201);

    const { workspace: workspace2, owner: owner2 } = await createWorkspace();
    const ownerToken2 = await signAccessToken(owner2.id);
    const workspaceId2 = workspace2.id;

    const createRes2 = await request(app)
      .post(`/api/v1/workspaces/${workspaceId2}/accounts`)
      .set('Authorization', `Bearer ${ownerToken2}`)
      .send({
        kind: 'CASH',
        subtype: 'CHECKING',
        name: 'Conta Principal',
        currency: 'EUR',
        initialBalance: '1250.50',
        icon: 'bi-bank',
        color: '#198754',
        minBalance: '100.00',
      });

    expect(createRes2.status).toBe(201);
    const createdBody2 = createRes2.body as { data?: unknown };
    const created2 = accountResponseSchema.parse(createdBody2.data);
    const createdId2 = created2.id;

    const res = await request(app)
      .get(`/api/v1/workspaces/${workspaceId}/accounts/${createdId2}`)
      .set('Authorization', `Bearer ${ownerToken}`);

    expect(res.status).toBe(404);
  });
});
