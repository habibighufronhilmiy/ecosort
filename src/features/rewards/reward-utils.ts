import type { BadgeVariant } from '@/components/ui/badge';
import type {
  RedeemResult,
  RedemptionStatus,
  RewardItem,
  RewardKind,
  UserRedemptionItem,
} from '@/features/rewards/types';

/** Preview catalog matching supabase/seed/0002_rewards.sql when backend env is absent locally. */
export const PREVIEW_REWARD_ITEMS: RewardItem[] = [
  {
    id: 'preview-donasi-5k',
    name: 'Donasi Rp5.000',
    description: 'Donasi untuk pengelolaan sampah bersama mitra.',
    cost_points: 50,
    stock: 999,
    kind: 'donation',
    partner: 'DLH/komunitas',
  },
  {
    id: 'preview-stiker-pack',
    name: 'Paket Stiker EcoSort',
    description: '5 stiker EcoSort.',
    cost_points: 100,
    stock: 100,
    kind: 'merchandise',
    partner: 'Tim EcoSort',
  },
  {
    id: 'preview-voucher-10k',
    name: 'Voucher UMKM Rp10.000',
    description: 'Voucher belanja di UMKM mitra.',
    cost_points: 300,
    stock: 50,
    kind: 'voucher',
    partner: 'UMKM mitra',
  },
  {
    id: 'preview-totebag',
    name: 'Tote Bag EcoSort',
    description: 'Tote bag kanvas EcoSort.',
    cost_points: 500,
    stock: 25,
    kind: 'merchandise',
    partner: 'Tim EcoSort',
  },
  {
    id: 'preview-voucher-25k',
    name: 'Voucher UMKM Rp25.000',
    description: 'Voucher belanja di UMKM mitra.',
    cost_points: 800,
    stock: 20,
    kind: 'voucher',
    partner: 'UMKM mitra',
  },
  {
    id: 'preview-sembako',
    name: 'Paket Sembako',
    description: 'Beras 1 kg + minyak goreng.',
    cost_points: 1000,
    stock: 10,
    kind: 'merchandise',
    partner: 'Koperasi/UMKM',
  },
];

export const REWARD_TERMS: string[] = [
  'Poin hanya dapat ditukar hadiah di katalog dan tidak bisa diuangkan atau dipindahkan ke e-wallet.',
  'Penukaran bersifat final: setelah dikonfirmasi, poin terpotong dan tidak dapat dibatalkan sendiri.',
  'Setiap penukaran menghasilkan kode unik untuk diverifikasi admin saat serah terima hadiah.',
  'Aplikasi tetap anonim tanpa formulir data pribadi; pengambilan fisik dikoordinasikan langsung lewat admin.',
];

export function getRewardKindMeta(kind: RewardKind): { label: string; variant: BadgeVariant } {
  switch (kind) {
    case 'donation':
      return { label: 'Donasi', variant: 'default' };
    case 'merchandise':
      return { label: 'Merchandise', variant: 'neutral' };
    case 'voucher':
      return { label: 'Voucher', variant: 'warning' };
    default:
      return { label: kind, variant: 'neutral' };
  }
}

export function getRedemptionStatusMeta(status: RedemptionStatus): {
  label: string;
  variant: BadgeVariant;
} {
  switch (status) {
    case 'pending':
      return { label: 'Menunggu Verifikasi', variant: 'warning' };
    case 'fulfilled':
      return { label: 'Selesai', variant: 'default' };
    case 'cancelled':
      return { label: 'Dibatalkan', variant: 'danger' };
  }
}

/** Check whether a user can redeem a reward right now. */
export function getRedeemEligibility(
  reward: Pick<RewardItem, 'cost_points' | 'stock'>,
  userPoints: number,
  hasActiveSession: boolean
): { canRedeem: boolean; reason: string | null } {
  if (reward.stock <= 0) {
    return { canRedeem: false, reason: 'Stok habis' };
  }
  if (!hasActiveSession) {
    return { canRedeem: false, reason: 'Sesi poin belum aktif' };
  }
  if (userPoints < reward.cost_points) {
    const missing = reward.cost_points - userPoints;
    return { canRedeem: false, reason: `Kurang ${missing} poin` };
  }
  return { canRedeem: true, reason: null };
}

/** Decrement reward stock immediately after a successful redemption without manual refresh. */
export function applyRedemptionToCatalog(
  rewards: RewardItem[],
  rewardId: string
): RewardItem[] {
  return rewards.map((item) =>
    item.id === rewardId ? { ...item, stock: Math.max(0, item.stock - 1) } : item
  );
}

/** Format an ISO timestamp in concise Indonesian locale. */
export function formatRedemptionDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date);
}

/** Filter user redemptions by status tab. */
export function filterRedemptionsByStatus(
  items: UserRedemptionItem[],
  statusFilter: 'all' | RedemptionStatus
): UserRedemptionItem[] {
  if (statusFilter === 'all') return items;
  return items.filter((item) => item.status === statusFilter);
}

export interface LatestRedemptionBanner extends RedeemResult {
  rewardName: string;
}
