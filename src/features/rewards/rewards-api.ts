'use client';

import {
  ClientApiError,
  getOptionalAccessToken,
  parseClientApiError,
} from '@/lib/api-client';
import { PREVIEW_REWARD_ITEMS } from '@/features/rewards/reward-utils';
import {
  RedeemResponseSchema,
  RewardProfileBalanceSchema,
  RewardsCatalogResponseSchema,
  UserRedemptionsResponseSchema,
} from '@/features/rewards/schemas';
import type { RedeemResult, RewardItem, UserRedemptionItem } from '@/features/rewards/types';

export interface RewardsOverviewResult {
  rewards: RewardItem[];
  points: number;
  hasActiveSession: boolean;
  isPreviewFallback: boolean;
}

export interface MyRedemptionsResult {
  items: UserRedemptionItem[];
  hasActiveSession: boolean;
}

/** Fetch reward catalog and current user points balance cleanly. */
export async function fetchRewardsOverview(): Promise<RewardsOverviewResult> {
  const hasPublicSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const [catalogResponse, token] = await Promise.all([
    fetch('/api/rewards', { method: 'GET', cache: 'no-store' }),
    getOptionalAccessToken(),
  ]);

  let rewards: RewardItem[] = [];
  let isPreviewFallback = false;

  if (!catalogResponse.ok) {
    if (!hasPublicSupabase && catalogResponse.status >= 500) {
      rewards = PREVIEW_REWARD_ITEMS;
      isPreviewFallback = true;
    } else {
      throw await parseClientApiError(catalogResponse, 'Gagal memuat katalog hadiah.');
    }
  } else {
    const json: unknown = await catalogResponse.json();
    rewards = RewardsCatalogResponseSchema.parse(json).items;
  }

  let points = 0;
  let hasActiveSession = false;

  if (token) {
    const profileResponse = await fetch('/api/profile', {
      method: 'GET',
      headers: { Authorization: `Bearer ${token}` },
      cache: 'no-store',
    });

    if (profileResponse.ok) {
      const profileJson: unknown = await profileResponse.json();
      const parsedProfile = RewardProfileBalanceSchema.parse(profileJson);
      points = parsedProfile.points;
      hasActiveSession = true;
    }
  }

  return {
    rewards,
    points,
    hasActiveSession,
    isPreviewFallback,
  };
}

/** Redeem a reward atomically via POST /api/rewards/:id/redeem. */
export async function redeemRewardById(rewardId: string): Promise<RedeemResult> {
  const token = await getOptionalAccessToken();
  if (!token) {
    throw new ClientApiError(
      'UNAUTHORIZED',
      'Sesi perangkat belum aktif. Muat ulang halaman lalu coba tukar lagi.',
      401
    );
  }

  const response = await fetch(`/api/rewards/${encodeURIComponent(rewardId)}/redeem`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: '{}',
  });

  if (!response.ok) {
    throw await parseClientApiError(response, 'Gagal menukar poin.');
  }

  const json: unknown = await response.json();
  return RedeemResponseSchema.parse(json);
}

/** Load the authenticated anonymous user's redemption history from GET /api/redemptions. */
export async function fetchMyRedemptions(): Promise<MyRedemptionsResult> {
  const token = await getOptionalAccessToken();
  if (!token) {
    return { items: [], hasActiveSession: false };
  }

  const response = await fetch('/api/redemptions', {
    method: 'GET',
    headers: { Authorization: `Bearer ${token}` },
    cache: 'no-store',
  });

  if (!response.ok) {
    if (response.status === 401) {
      return { items: [], hasActiveSession: false };
    }
    throw await parseClientApiError(response, 'Gagal memuat riwayat penukaran.');
  }

  const json: unknown = await response.json();
  const parsed = UserRedemptionsResponseSchema.parse(json);
  return {
    items: parsed.items,
    hasActiveSession: true,
  };
}
