import { describe, expect, it } from 'vitest';
import {
  RedeemResponseSchema,
  RewardsCatalogResponseSchema,
  UserRedemptionsResponseSchema,
} from '../../../src/features/rewards/schemas';

describe('rewards API response schemas', () => {
  it('validates catalog and redeem response payloads', () => {
    const catalog = RewardsCatalogResponseSchema.parse({
      items: [
        {
          id: 'rew-1',
          name: 'Donasi Rp5.000',
          description: null,
          cost_points: 50,
          stock: 10,
          kind: 'donation',
          partner: 'DLH',
        },
      ],
    });
    expect(catalog.items).toHaveLength(1);

    const redeemed = RedeemResponseSchema.parse({
      redemption_id: 'red-1',
      code: 'ABC123DEF0',
      cost_points: 50,
      status: 'pending',
    });
    expect(redeemed.status).toBe('pending');
  });

  it('normalizes array and object reward joins in redemption history', () => {
    const parsed = UserRedemptionsResponseSchema.parse({
      items: [
        {
          id: '1',
          reward_id: 'r1',
          cost_points: 50,
          status: 'pending',
          code: 'CODE1',
          created_at: '2026-12-04T10:00:00Z',
          rewards: [{ name: 'Donasi', kind: 'donation', partner: null }],
        },
        {
          id: '2',
          reward_id: 'r2',
          cost_points: 100,
          status: 'fulfilled',
          code: 'CODE2',
          created_at: '2026-12-04T10:05:00Z',
          rewards: null,
        },
      ],
    });

    expect(parsed.items[0].rewards?.name).toBe('Donasi');
    expect(parsed.items[1].rewards).toBeNull();
  });
});
