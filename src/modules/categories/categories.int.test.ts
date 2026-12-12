import { describe, expect, it } from 'vitest';
import request from 'supertest';
import { prisma } from '../../lib/prisma.js';
// import { resetDatabase } from '../../../test/helpers/database.js';
import { createUser, createWorkspace } from '../../../test/factories/index.js';
import { signAccessToken } from '../../lib/jwt.js';
import { createApp } from '../../app.js';
import {
  createCategoryRecord,
  deleteCategoryRecord,
  listCategories,
  updateCategoryRecord,
} from './categories.services.js';

const app = createApp();

const categoriesUrl = (workspaceId: string) => `/api/v1/workspaces/${workspaceId}/categories`;

describe('seed e regras do serviço', () => {
  it('cria categorias por defeito com hierarquia de 2 níveis e tipo herdado', async () => {
    const { workspace } = await createWorkspace({ seedDefaults: true });

    const tree = await listCategories(workspace.id);
    const habitacao = tree.find((c) => c.name === 'Habitação');

    expect(tree.length).toBeGreaterThan(0);
    expect(habitacao).toBeDefined();
    expect(habitacao?.type).toBe('EXPENSE');
    expect(habitacao?.children.length).toBeGreaterThan(0);
    expect(habitacao?.children.every((child) => child.type === 'EXPENSE')).toBe(true);
  });

  it('impede subcategoria com tipo diferente da categoria pai', async () => {
    const { workspace } = await createWorkspace();
    const parent = await createCategoryRecord(workspace.id, null, {
      name: 'Habitação',
      type: 'EXPENSE',
      icon: 'home',
      color: '#2563eb',
      position: 1,
    });

    await expect(
      createCategoryRecord(workspace.id, parent.id, {
        name: 'Renda Extra',
        type: 'INCOME',
        icon: 'wallet',
        color: '#16a34a',
        position: 1,
      }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Parent category type does not match.',
    });
  });

  it('impede hierarquia com mais de 2 níveis', async () => {
    const { workspace } = await createWorkspace();
    const level1 = await createCategoryRecord(workspace.id, null, {
      name: 'Alimentação',
      type: 'EXPENSE',
      icon: 'utensils',
      color: '#ef4444',
      position: 1,
    });
    const level2 = await createCategoryRecord(workspace.id, level1.id, {
      name: 'Supermercado',
      type: 'EXPENSE',
      icon: 'shopping-cart',
      color: '#f97316',
      position: 1,
    });

    await expect(
      createCategoryRecord(workspace.id, level2.id, {
        name: 'Fruta',
        type: 'EXPENSE',
        icon: 'apple',
        color: '#22c55e',
        position: 1,
      }),
    ).rejects.toMatchObject({
      status: 400,
      message: 'Category hierarchy cannot exceed 2 levels.',
    });
  });

  it('arquiva e desarquiva categoria e oculta arquivadas por defeito na listagem', async () => {
    const { workspace } = await createWorkspace();
    const cat = await createCategoryRecord(workspace.id, null, {
      name: 'Lazer',
      type: 'EXPENSE',
      icon: 'sparkles',
      color: '#a855f7',
      position: 1,
    });

    await updateCategoryRecord(workspace.id, cat.id, { archived: true });

    const activeOnly = await listCategories(workspace.id, false);
    expect(activeOnly.some((c) => c.id === cat.id)).toBe(false);

    const withArchived = await listCategories(workspace.id, true);
    const archivedItem = withArchived.find((c) => c.id === cat.id);
    expect(archivedItem?.archivedAt).not.toBeNull();
  });

  it('impede apagar categoria com subcategorias (409) e permite apagar sem filhos', async () => {
    const { workspace } = await createWorkspace();
    const parent = await createCategoryRecord(workspace.id, null, {
      name: 'Transportes',
      type: 'EXPENSE',
      icon: 'car',
      color: '#eab308',
      position: 1,
    });
    const child = await createCategoryRecord(workspace.id, parent.id, {
      name: 'Combustível',
      type: 'EXPENSE',
      icon: 'fuel',
      color: '#ca8a04',
      position: 1,
    });

    await expect(deleteCategoryRecord(workspace.id, parent.id)).rejects.toMatchObject({
      status: 409,
      message: 'Category has child categories.',
    });

    await deleteCategoryRecord(workspace.id, child.id);
    await deleteCategoryRecord(workspace.id, parent.id);

    const remaining = await prisma.category.findMany({ where: { workspaceId: workspace.id } });
    expect(remaining).toHaveLength(0);
  });
});

describe('endpoints HTTP', () => {
  it('isola categorias entre espaços de trabalho diferentes', async () => {
    const ana = await createUser({ name: 'Ana' });
    const anaToken = await signAccessToken(ana.id);
    const { workspace: anaWs } = await createWorkspace({ owner: ana });

    const bruno = await createUser({ name: 'Bruno' });
    const { workspace: brunoWs } = await createWorkspace({ owner: bruno });

    await createCategoryRecord(brunoWs.id, null, {
      name: 'Categoria Privada Bruno',
      type: 'EXPENSE',
      icon: 'lock',
      color: '#000000',
      position: 1,
    });
    console.log('anaWs.id', categoriesUrl(anaWs.id));
    const res = await request(app)
      .get(categoriesUrl(anaWs.id))
      .set('Authorization', `Bearer ${anaToken}`);

    expect(res.status).toBe(200);
    const bodyText = JSON.stringify(res.body);
    expect(bodyText).not.toContain('Categoria Privada Bruno');
  });

  it('rejeita criação com payload inválido com 400', async () => {
    const user = await createUser({ name: 'Bruno' });
    const token = await signAccessToken(user.id);
    const { workspace } = await createWorkspace({ owner: user });

    const res = await request(app)
      .post(categoriesUrl(workspace.id))
      .set('Authorization', `Bearer ${token}`)
      .send({ name: '' });

    expect(res.status).toBe(400);
  });
});
