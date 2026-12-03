import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  createServiceClient: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({ createServiceClient: state.createServiceClient }));

import { NextRequest } from 'next/server';
import { DELETE, PATCH } from '@/app/api/drop-points/[id]/route';

const originalToken = process.env.ADMIN_TOKEN;
const params = { params: Promise.resolve({ id: 'dp-1' }) };

function supabaseMock() {
  const updates: Array<Record<string, unknown>> = [];
  const deletes: string[] = [];
  const client = {
    from() {
      return {
        update: (row: Record<string, unknown>) => ({
          eq: async (column: string, value: string) => {
            updates.push({ ...row, [column]: value });
            return { error: null };
          },
        }),
        delete: () => ({
          eq: async (column: string, value: string) => {
            deletes.push(value);
            return { error: null };
          },
        }),
      };
    },
  };
  return { client, updates, deletes };
}

function request(method: string, body: unknown = {}, token?: string) {
  return new NextRequest('http://localhost/api/drop-points/dp-1', {
    method,
    headers: {
      'content-type': 'application/json',
      ...(token ? { 'x-admin-token': token } : {}),
    },
    body: method === 'DELETE' ? undefined : JSON.stringify(body),
  });
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.ADMIN_TOKEN = 'secret';
});

afterEach(() => {
  if (originalToken === undefined) delete process.env.ADMIN_TOKEN;
  else process.env.ADMIN_TOKEN = originalToken;
});

describe('PATCH /api/drop-points/:id', () => {
  it('rejects an unauthenticated update', async () => {
    const { client, updates } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await PATCH(request('PATCH', { name: 'Baru' }), params);

    expect(response.status).toBe(401);
    expect(updates).toHaveLength(0);
  });

  it('accepts an authenticated update', async () => {
    const { client, updates } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await PATCH(request('PATCH', { name: 'Baru' }, 'secret'), params);
    const json = await response.json();

    expect(response.status).toBe(200);
    expect(json).toEqual({ id: 'dp-1' });
    expect(updates[0]).toMatchObject({ name: 'Baru', id: 'dp-1' });
  });

  it('rejects an invalid payload', async () => {
    const { client, updates } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await PATCH(request('PATCH', { lat: 'x' }, 'secret'), params);

    expect(response.status).toBe(400);
    expect(updates).toHaveLength(0);
  });
});

describe('DELETE /api/drop-points/:id', () => {
  it('rejects an unauthenticated delete', async () => {
    const { client, deletes } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await DELETE(request('DELETE'), params);

    expect(response.status).toBe(401);
    expect(deletes).toHaveLength(0);
  });

  it('deletes with a valid token', async () => {
    const { client, deletes } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await DELETE(request('DELETE', undefined, 'secret'), params);

    expect(response.status).toBe(204);
    expect(deletes).toEqual(['dp-1']);
  });
});
