import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  getUser: vi.fn(),
  createServiceClient: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  getUserFromRequest: state.getUser,
  createServiceClient: state.createServiceClient,
}));

import { NextRequest } from 'next/server';
import { GET, PATCH } from '@/app/api/profile/route';

function request(method: string, body?: unknown) {
  return new NextRequest('http://localhost/api/profile', {
    method,
    headers: { 'content-type': 'application/json' },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
}

function clientWith(opts: {
  profile?: { nickname: string | null; points: number } | null;
  getError?: unknown;
  upsertError?: unknown;
}) {
  const upserts: Array<Record<string, unknown>> = [];
  return {
    upserts,
    client: {
      from() {
        return {
          select: () => ({
            eq: () => ({
              maybeSingle: async () => ({ data: opts.profile ?? null, error: opts.getError ?? null }),
            }),
          }),
          upsert: async (row: Record<string, unknown>) => {
            upserts.push(row);
            return { error: opts.upsertError ?? null };
          },
        };
      },
    },
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  state.getUser.mockResolvedValue({ id: 'user-1' });
});

describe('/api/profile', () => {
  it('rejects unauthenticated requests', async () => {
    state.getUser.mockResolvedValue(null);
    expect((await GET(request('GET'))).status).toBe(401);
    expect((await PATCH(request('PATCH', { nickname: 'Habibi' }))).status).toBe(401);
  });

  it('returns nickname and points', async () => {
    const { client } = clientWith({ profile: { nickname: 'Habibi', points: 30 } });
    state.createServiceClient.mockReturnValue(client);
    const response = await GET(request('GET'));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ nickname: 'Habibi', points: 30 });
  });

  it('rejects invalid nickname', async () => {
    const { client, upserts } = clientWith({});
    state.createServiceClient.mockReturnValue(client);
    const response = await PATCH(request('PATCH', { nickname: 'x' }));
    expect(response.status).toBe(400);
    expect(upserts).toHaveLength(0);
  });

  it('saves a valid nickname', async () => {
    const { client, upserts } = clientWith({});
    state.createServiceClient.mockReturnValue(client);
    const response = await PATCH(request('PATCH', { nickname: '  Habibi  ' }));
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ nickname: 'Habibi' });
    expect(upserts[0]).toMatchObject({ id: 'user-1', nickname: 'Habibi' });
  });
});