import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  createServiceClient: vi.fn(),
  rateLimit: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({ createServiceClient: state.createServiceClient }));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: state.rateLimit }));

import { NextRequest } from 'next/server';
import { POST } from '@/app/api/drop-points/route';

const originalToken = process.env.ADMIN_TOKEN;

function supabaseMock() {
  const inserts: Array<Record<string, unknown>> = [];
  const client = {
    from() {
      return {
        insert: (row: Record<string, unknown>) => {
          inserts.push(row);
          return {
            select: () => ({
              single: async () => ({ data: { id: 'dp-new' }, error: null }),
            }),
          };
        },
      };
    },
  };
  return { client, inserts };
}

function request(body: unknown, token?: string) {
  return new NextRequest('http://localhost/api/drop-points', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      ...(token ? { 'x-admin-token': token } : {}),
    },
    body: JSON.stringify(body),
  });
}

const validPoint = {
  name: 'Bank Sampah Contoh',
  lat: -6.3,
  lng: 108.3,
  kind: 'collection_point',
  accepted_types: ['plastic', 'paper'],
  address: 'Desa Contoh, Indramayu',
};

beforeEach(() => {
  vi.clearAllMocks();
  state.rateLimit.mockReturnValue(true);
  process.env.ADMIN_TOKEN = 'secret';
});

afterEach(() => {
  if (originalToken === undefined) delete process.env.ADMIN_TOKEN;
  else process.env.ADMIN_TOKEN = originalToken;
});

describe('POST /api/drop-points', () => {
  it('rejects requests without an admin token', async () => {
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await POST(request(validPoint));

    expect(response.status).toBe(401);
    expect(inserts).toHaveLength(0);
  });

  it('rejects a wrong admin token', async () => {
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await POST(request(validPoint, 'wrong'));

    expect(response.status).toBe(401);
    expect(inserts).toHaveLength(0);
  });

  it('rejects every request when ADMIN_TOKEN is not configured', async () => {
    delete process.env.ADMIN_TOKEN;
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await POST(request(validPoint, 'secret'));

    expect(response.status).toBe(401);
    expect(inserts).toHaveLength(0);
  });

  it('creates a collection point with its accepted types', async () => {
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await POST(request(validPoint, 'secret'));

    expect(response.status).toBe(201);
    expect(inserts[0]).toMatchObject({
      kind: 'collection_point',
      accepted_types: ['plastic', 'paper'],
      verified: true,
    });
  });

  it('strips accepted types from a reference pin', async () => {
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await POST(
      request(
        { ...validPoint, name: 'TPA Contoh', kind: 'reference', accepted_types: ['plastic', 'metal'] },
        'secret'
      )
    );

    expect(response.status).toBe(201);
    expect(inserts[0]).toMatchObject({ kind: 'reference', accepted_types: [] });
  });

  it('rejects invalid coordinates', async () => {
    const { client, inserts } = supabaseMock();
    state.createServiceClient.mockReturnValue(client);

    const response = await POST(request({ ...validPoint, lat: 'bukan-angka' }, 'secret'));
    const json = await response.json();

    expect(response.status).toBe(400);
    expect(json.error.code).toBe('INVALID_INPUT');
    expect(inserts).toHaveLength(0);
  });
});
