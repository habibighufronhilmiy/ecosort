import { describe, expect, it } from 'vitest';
import {
  RedeemResponseSchema,
  RewardsCatalogResponseSchema,
} from '../../../src/features/rewards/schemas';

describe('rewards catalog and redeem response schemas', () => {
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
});
