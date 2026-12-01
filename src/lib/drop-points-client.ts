'use client';

import { parseClientApiError } from '@/lib/api-client';
import {
  DropPointsListResponseSchema,
  PREVIEW_SEED_DROP_POINTS,
  type DropPoint,
} from '@/lib/drop-points';

export interface PublicDropPointsResult {
  items: DropPoint[];
  isPreviewFallback: boolean;
}

/** Load drop points from GET /api/drop-points with local preview fallback when Supabase is unconfigured. */
export async function fetchPublicDropPoints(): Promise<PublicDropPointsResult> {
  const hasPublicSupabase = Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );

  const response = await fetch('/api/drop-points', {
    method: 'GET',
    cache: 'no-store',
  });

  if (!response.ok) {
    if (!hasPublicSupabase) {
      return { items: PREVIEW_SEED_DROP_POINTS, isPreviewFallback: true };
    }
    throw await parseClientApiError(response, 'Gagal memuat daftar drop point.');
  }

  const json: unknown = await response.json();
  const parsed = DropPointsListResponseSchema.parse(json);
  return { items: parsed.items, isPreviewFallback: false };
}
