import type { LeaderboardEntry, RankedLeaderboardEntry } from '@/features/leaderboard/types';

/** Preview rows shown only when Supabase is unconfigured in local development. */
export const PREVIEW_LEADERBOARD_ENTRIES: LeaderboardEntry[] = [
  { id: 'a1b2c3d4-0001', nickname: null, points: 140 },
  { id: 'e5f6a7b8-0002', nickname: 'EcoIndramayu', points: 110 },
  { id: 'c9d0e1f2-0003', nickname: null, points: 80 },
  { id: '12345678-0004', nickname: null, points: 50 },
];

/** Build a non-PII display label for anonymous contributors when nickname is null. */
export function formatAnonDisplayName(id: string, nickname: string | null): string {
  const trimmed = nickname?.trim();
  if (trimmed) return trimmed;
  const suffix = id.replace(/[^a-zA-Z0-9]/g, '').slice(0, 4).toUpperCase() || '0000';
  return `Pejuang Hijau #${suffix}`;
}

/** Sort entries descending by points and attach 1-based rank + displayName. */
export function rankLeaderboardEntries(
  entries: LeaderboardEntry[],
  limit: number = 10
): RankedLeaderboardEntry[] {
  return [...entries]
    .sort((a, b) => b.points - a.points || a.id.localeCompare(b.id))
    .slice(0, limit)
    .map((entry, index) => ({
      ...entry,
      rank: index + 1,
      displayName: formatAnonDisplayName(entry.id, entry.nickname),
    }));
}
