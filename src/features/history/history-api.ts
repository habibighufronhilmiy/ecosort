'use client';

import { getOptionalAccessToken, parseClientApiError } from '@/lib/api-client';
import { HistoryListResponseSchema } from '@/features/history/schemas';
import type { HistoryFetchResult } from '@/features/history/types';

/** Load scan history for the active anonymous user from GET /api/scans. */
export async function fetchScanHistory(): Promise<HistoryFetchResult> {
  const token = await getOptionalAccessToken();
  if (!token) {
    return { items: [], requiresAuthConfig: true };
  }

  const response = await fetch('/api/scans', {
    method: 'GET',
    headers: {
      Authorization: `Bearer ${token}`,
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    if (response.status === 401) {
      return { items: [], requiresAuthConfig: true };
    }
    throw await parseClientApiError(response, 'Gagal memuat riwayat scan.');
  }

  const json: unknown = await response.json();
  const parsed = HistoryListResponseSchema.parse(json);
  return { items: parsed.items, requiresAuthConfig: false };
}
