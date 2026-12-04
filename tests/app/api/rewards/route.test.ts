import { describe, expect, it, vi } from 'vitest';

const state = vi.hoisted(() => ({ createServiceClient: vi.fn() }));

vi.mock('@/lib/supabase/server', () => ({ createServiceClient: state.createServiceClient }));

import { GET } from '@/app/api/rewards/route';

describe('GET /api/rewards', () => {
  it('returns active rewards ordered by cost', async () => {
    const items = [{ id: 'r1', name: 'Stiker', cost_points: 100 }];
    state.createServiceClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            order: async () => ({ data: items, error: null }),
          }),
        }),
      }),
    });

    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ items });
  });

  it('returns 500 when the database fails', async () => {
    state.createServiceClient.mockReturnValue({
      from: () => ({
        select: () => ({
          eq: () => ({
            order: async () => ({ data: null, error: { message: 'db down' } }),
          }),
        }),
      }),
    });

    const response = await GET();
    expect(response.status).toBe(500);
  });
});