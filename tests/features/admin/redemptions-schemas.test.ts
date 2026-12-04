import { describe, expect, it } from 'vitest';
import {
  AdminRedemptionsResponseSchema,
  AdminRedemptionUpdateResponseSchema,
} from '../../../src/features/admin/schemas';

describe('admin redemptions schemas', () => {
  it('normalizes reward and profile joins in admin redemptions list', () => {
    const parsed = AdminRedemptionsResponseSchema.parse({
      items: [
        {
          id: 'red-1',
          user_id: 'user-1',
          reward_id: 'rew-1',
          cost_points: 300,
          status: 'pending',
          code: 'ECO1234567',
          created_at: '2026-12-04T10:00:00Z',
          rewards: { name: 'Voucher UMKM Rp10.000' },
          profiles: [{ nickname: 'EcoWarga' }],
        },
      ],
    });

    expect(parsed.items[0].rewards?.name).toBe('Voucher UMKM Rp10.000');
    expect(parsed.items[0].profiles?.nickname).toBe('EcoWarga');
  });

  it('validates status update response', () => {
    expect(
      AdminRedemptionUpdateResponseSchema.parse({ id: 'red-1', status: 'fulfilled' })
    ).toEqual({ id: 'red-1', status: 'fulfilled' });
  });
});
