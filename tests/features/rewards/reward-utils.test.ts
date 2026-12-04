import { describe, expect, it } from 'vitest';
import {
  applyRedemptionToCatalog,
  getRedeemEligibility,
  getRedemptionStatusMeta,
  getRewardKindMeta,
  PREVIEW_REWARD_ITEMS,
} from '../../../src/features/rewards/reward-utils';

describe('reward-utils catalog and redemption eligibility', () => {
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

  it('maps reward kinds and redemption statuses to Indonesian labels', () => {
    expect(getRewardKindMeta('donation').label).toBe('Donasi');
    expect(getRewardKindMeta('voucher').label).toBe('Voucher');
    expect(getRedemptionStatusMeta('pending').label).toBe('Menunggu Verifikasi');
    expect(getRedemptionStatusMeta('fulfilled').label).toBe('Selesai');
    expect(getRedemptionStatusMeta('cancelled').label).toBe('Dibatalkan');
  });
});
