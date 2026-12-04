import { beforeEach, describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({
  getUser: vi.fn(),
  createServiceClient: vi.fn(),
  rateLimit: vi.fn(),
}));

vi.mock('@/lib/supabase/server', () => ({
  getUserFromRequest: state.getUser,
  createServiceClient: state.createServiceClient,
}));
vi.mock('@/lib/rate-limit', () => ({ rateLimit: state.rateLimit }));

import { NextRequest } from 'next/server';
import { POST } from '@/app/api/rewards/[id]/redeem/route';

function request(withAuth = true) {
  return new NextRequest('http://localhost/api/rewards/r1/redeem', {
    method: 'POST',
    headers: withAuth ? { authorization: 'Bearer token-1' } : {},
    body: '{}',
  });
}

const params = { params: Promise.resolve({ id: 'r1' }) };

function clientWith(result: unknown, error: { message: string } | null = null) {
  return {
    auth: {
      getUser: async () => ({ data: { user: { id: 'user-1' } }, error: null }),
    },
    rpc: async () => ({ data: result, error }),
  };
}

beforeEach(() => {
  vi.clearAllMocks();
  state.getUser.mockResolvedValue({ id: 'user-1' });
  state.rateLimit.mockReturnValue(true);
});

describe('POST /api/rewards/:id/redeem', () => {
  it('rejects requests without a bearer token', async () => {
    const response = await POST(request(false), params);
    expect(response.status).toBe(401);
  });

  it('returns 429 when rate limited', async () => {
    state.rateLimit.mockReturnValue(false);
    state.createServiceClient.mockReturnValue(clientWith(null));
    const response = await POST(request(), params);
    expect(response.status).toBe(429);
  });

  it('creates a redemption', async () => {
    state.createServiceClient.mockReturnValue(
      clientWith([{ redemption_id: 'red-1', code: 'ABC123', cost_points: 100, status: 'pending' }])
    );
    const response = await POST(request(), params);
    expect(response.status).toBe(201);
    expect(await response.json()).toMatchObject({ code: 'ABC123', status: 'pending' });
  });

  it('maps insufficient points', async () => {
    state.createServiceClient.mockReturnValue(clientWith(null, { message: 'INSUFFICIENT_POINTS' }));
    const response = await POST(request(), params);
    expect(response.status).toBe(400);
  });

  it('maps out of stock and missing reward', async () => {
    state.createServiceClient.mockReturnValue(clientWith(null, { message: 'OUT_OF_STOCK' }));
    expect((await POST(request(), params)).status).toBe(409);

    state.createServiceClient.mockReturnValue(clientWith(null, { message: 'REWARD_NOT_FOUND' }));
    expect((await POST(request(), params)).status).toBe(404);
  });
});