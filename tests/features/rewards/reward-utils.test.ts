import { describe, expect, it } from 'vitest';
import {
  applyRedemptionToCatalog,
  filterRedemptionsByStatus,
  getRedeemEligibility,
  getRedemptionStatusMeta,
  getRewardKindMeta,
  PREVIEW_REWARD_ITEMS,
} from '../../../src/features/rewards/reward-utils';
import type { UserRedemptionItem } from '../../../src/features/rewards/types';

describe('reward-utils', () => {
  it('computes eligibility for stock, session, and point balance', () => {
    expect(getRedeemEligibility({ cost_points: 100, stock: 0 }, 500, true)).toEqual({
      canRedeem: false,
      reason: 'Stok habis',
    });
    expect(getRedeemEligibility({ cost_points: 100, stock: 5 }, 500, false)).toEqual({
      canRedeem: false,
      reason: 'Sesi poin belum aktif',
    });
    expect(getRedeemEligibility({ cost_points: 100, stock: 5 }, 60, true)).toEqual({
      canRedeem: false,
      reason: 'Kurang 40 poin',
    });
    expect(getRedeemEligibility({ cost_points: 100, stock: 5 }, 100, true)).toEqual({
      canRedeem: true,
      reason: null,
    });
  });

  it('decrements only the redeemed item stock cleanly without going negative', () => {
    const updated = applyRedemptionToCatalog(PREVIEW_REWARD_ITEMS, PREVIEW_REWARD_ITEMS[0].id);
    expect(updated[0].stock).toBe(PREVIEW_REWARD_ITEMS[0].stock - 1);
    expect(updated[1].stock).toBe(PREVIEW_REWARD_ITEMS[1].stock);

    const zeroClamped = applyRedemptionToCatalog(
      [{ ...PREVIEW_REWARD_ITEMS[0], stock: 0 }],
      PREVIEW_REWARD_ITEMS[0].id
    );
    expect(zeroClamped[0].stock).toBe(0);
  });

  it('filters redemption history by status', () => {
    const items: UserRedemptionItem[] = [
      {
        id: '1',
        reward_id: 'r1',
        cost_points: 50,
        status: 'pending',
        code: 'AAA111',
        created_at: '2026-12-04T10:00:00Z',
        rewards: { name: 'Donasi', kind: 'donation', partner: 'DLH' },
      },
      {
        id: '2',
        reward_id: 'r2',
        cost_points: 100,
        status: 'fulfilled',
        code: 'BBB222',
        created_at: '2026-12-04T09:00:00Z',
        rewards: { name: 'Stiker', kind: 'merchandise', partner: 'Tim' },
      },
    ];

    expect(filterRedemptionsByStatus(items, 'all')).toHaveLength(2);
    expect(filterRedemptionsByStatus(items, 'pending').map((i) => i.id)).toEqual(['1']);
    expect(filterRedemptionsByStatus(items, 'fulfilled').map((i) => i.id)).toEqual(['2']);
    expect(filterRedemptionsByStatus(items, 'cancelled')).toHaveLength(0);
  });

  it('maps reward kinds and redemption statuses to Indonesian labels', () => {
    expect(getRewardKindMeta('donation').label).toBe('Donasi');
    expect(getRewardKindMeta('voucher').label).toBe('Voucher');
    expect(getRedemptionStatusMeta('pending').label).toBe('Menunggu Verifikasi');
    expect(getRedemptionStatusMeta('fulfilled').label).toBe('Selesai');
    expect(getRedemptionStatusMeta('cancelled').label).toBe('Dibatalkan');
  });
});
