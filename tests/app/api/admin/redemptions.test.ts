import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ createServiceClient: vi.fn() }));
vi.mock('@/lib/supabase/server', () => ({ createServiceClient: state.createServiceClient }));

import { NextRequest } from 'next/server';
import { GET } from '@/app/api/admin/redemptions/route';
import { PATCH } from '@/app/api/admin/redemptions/[id]/route';

const originalToken = process.env.ADMIN_TOKEN;

function request(method: string, body?: unknown) {
  return new NextRequest('http://localhost/api/admin/redemptions', {
    method,
    headers: {
      'content-type': 'application/json',
      'x-admin-token': 'secret',
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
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

describe('/api/admin/redemptions', () => {
  it('requires admin token', async () => {
    const req = new NextRequest('http://localhost/api/admin/redemptions');
    expect((await GET(req)).status).toBe(401);
  });

  it('lists redemptions without an unjoinable profiles relation', async () => {
    let selectedColumns = '';
    state.createServiceClient.mockReturnValue({
      from: () => ({
        select: (columns: string) => {
          selectedColumns = columns;
          return {
            order: () => ({
              limit: async () => ({ data: [{ id: 'red-1' }], error: null }),
            }),
          };
        },
      }),
    });
    const response = await GET(request('GET'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items: [{ id: 'red-1' }] });
    expect(selectedColumns).not.toContain('profiles(');
  });

  it('updates status and rejects invalid status', async () => {
    const updates: Array<Record<string, unknown>> = [];
    state.createServiceClient.mockReturnValue({
      from: () => ({
        update: (row: Record<string, unknown>) => {
          updates.push(row);
          return { eq: async () => ({ error: null }) };
        },
      }),
    });
    const params = { params: Promise.resolve({ id: 'red-1' }) };
    expect((await PATCH(request('PATCH', { status: 'fulfilled' }), params)).status).toBe(200);
    expect(updates[0]).toMatchObject({ status: 'fulfilled' });
    expect((await PATCH(request('PATCH', { status: 'bad' }), params)).status).toBe(400);
  });
});