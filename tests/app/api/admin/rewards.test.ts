import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ createServiceClient: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({ createServiceClient: state.createServiceClient }));

import { NextRequest } from 'next/server';
import { GET, POST } from '@/app/api/admin/rewards/route';
import { PATCH } from '@/app/api/admin/rewards/[id]/route';

const originalToken = process.env.ADMIN_TOKEN;

function request(method: string, body?: unknown, withToken = true) {
  return new NextRequest('http://localhost/api/admin/rewards', {
    method,
    headers: {
      'content-type': 'application/json',
      ...(withToken ? { 'x-admin-token': 'secret' } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

function listChain(data: unknown[] | null) {
  return {
    from: () => ({
      select: () => ({
        order: async () => ({ data, error: null }),
      }),
    }),
  };
}

function updateChain(data: unknown) {
  return {
    from: () => ({
      update: () => ({
        eq: () => ({
          select: () => ({
            maybeSingle: async () => ({ data, error: null }),
          }),
        }),
      }),
    }),
  };
}

const reward = {
  id: 'reward-1',
  name: 'Voucher UMKM Rp10.000',
  description: null,
  cost_points: 300,
  stock: 50,
  kind: 'voucher',
  partner: null,
  active: true,
};

beforeEach(() => {
  vi.clearAllMocks();
  process.env.ADMIN_TOKEN = 'secret';
});

afterEach(() => {
  if (originalToken === undefined) delete process.env.ADMIN_TOKEN;
  else process.env.ADMIN_TOKEN = originalToken;
});

describe('/api/admin/rewards', () => {
  it('requires admin token for every method', async () => {
    expect((await GET(request('GET', undefined, false))).status).toBe(401);
    expect((await POST(request('POST', { name: 'X' }, false))).status).toBe(401);
    expect(
      (await PATCH(request('PATCH', { stock: 1 }, false), { params: Promise.resolve({ id: 'r1' }) }))
        .status
    ).toBe(401);
  });

  it('lists every reward including inactive ones', async () => {
    state.createServiceClient.mockReturnValue(listChain([reward]));
    const response = await GET(request('GET'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [reward] });
  });

  it('creates a reward and normalizes empty optional fields', async () => {
    let inserted: Record<string, unknown> = {};
    state.createServiceClient.mockReturnValue({
      from: () => ({
        insert: (row: Record<string, unknown>) => {
          inserted = row;
          return {
            select: () => ({
              single: async () => ({ data: reward, error: null }),
            }),
          };
        },
      }),
    });
    const response = await POST(
      request('POST', {
        name: 'Voucher UMKM Rp10.000',
        description: '',
        partner: '',
        cost_points: 300,
        stock: 50,
        kind: 'voucher',
      })
    );
    expect(response.status).toBe(201);
    expect(inserted).toMatchObject({ description: null, partner: null, active: true });
  });

  it('rejects invalid reward input', async () => {
    const response = await POST(
      request('POST', { name: 'X', cost_points: 0, stock: -1, kind: 'voucher' })
    );
    expect(response.status).toBe(400);
  });

  it('updates stock and rejects an empty patch', async () => {
    state.createServiceClient.mockReturnValue(updateChain({ ...reward, stock: 12 }));
    const params = { params: Promise.resolve({ id: 'reward-1' }) };
    const response = await PATCH(request('PATCH', { stock: 12 }), params);
    expect(response.status).toBe(200);
    expect(await response.json()).toMatchObject({ stock: 12 });
    expect((await PATCH(request('PATCH', {}), params)).status).toBe(400);
  });

  it('returns 404 when the reward is missing', async () => {
    state.createServiceClient.mockReturnValue(updateChain(null));
    const response = await PATCH(request('PATCH', { active: false }), {
      params: Promise.resolve({ id: 'missing' }),
    });
    expect(response.status).toBe(404);
  });
});
