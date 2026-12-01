'use client';

import { getOptionalAccessToken, parseClientApiError } from '@/lib/api-client';
import { PREVIEW_LEADERBOARD_ENTRIES } from '@/features/leaderboard/leaderboard-utils';
import { LeaderboardResponseSchema } from '@/features/leaderboard/schemas';
import type { LeaderboardFetchResult } from '@/features/leaderboard/types';

/** Fetch Top 10 contributors from GET /api/leaderboard, falling back to local preview when Supabase is unconfigured. */
export async function fetchLeaderboard(): Promise<LeaderboardFetchResult> {
  const hasPublicSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const token = await getOptionalAccessToken();
  const headers: HeadersInit = {};
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch('/api/leaderboard', {
    method: 'GET',
    headers,
    cache: 'no-store',
  });

  if (!response.ok) {
    if (!hasPublicSupabase && response.status === 503) {
      return {
        items: PREVIEW_LEADERBOARD_ENTRIES,
        currentUserId: null,
        isPreviewFallback: true,
      };
    }
    throw await parseClientApiError(response, 'Gagal memuat papan peringkat.');
  }

  const json: unknown = await response.json();
  const parsed = LeaderboardResponseSchema.parse(json);
  return {
    items: parsed.items,
    currentUserId: parsed.current_user_id,
    isPreviewFallback: false,
  };
}
