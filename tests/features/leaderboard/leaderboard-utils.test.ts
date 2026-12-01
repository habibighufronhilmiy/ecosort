import { describe, expect, it } from 'vitest';
import {
  formatAnonDisplayName,
  rankLeaderboardEntries,
} from '../../../src/features/leaderboard/leaderboard-utils';
import { LeaderboardResponseSchema } from '../../../src/features/leaderboard/schemas';

describe('leaderboard utilities and schemas', () => {
  it('formats anonymous fallback names without exposing full IDs', () => {
    expect(formatAnonDisplayName('ab12cd34-5678', null)).toBe('Pejuang Hijau #AB12');
    expect(formatAnonDisplayName('ab12cd34-5678', '  EcoWarrior  ')).toBe('EcoWarrior');
  });

  it('ranks entries descending by points and caps to top limit', () => {
    const ranked = rankLeaderboardEntries(
      [
        { id: 'u-2', nickname: null, points: 30 },
        { id: 'u-1', nickname: 'TopUser', points: 90 },
        { id: 'u-3', nickname: null, points: 60 },
      ],
      2
    );
    expect(ranked.map((r) => ({ id: r.id, rank: r.rank, name: r.displayName }))).toEqual([
      { id: 'u-1', rank: 1, name: 'TopUser' },
      { id: 'u-3', rank: 2, name: 'Pejuang Hijau #U3' },
    ]);
  });

  it('validates API response payload and coerces point numbers', () => {
    const parsed = LeaderboardResponseSchema.parse({
      items: [{ id: 'u-1', nickname: null, points: '40' }],
      current_user_id: null,
    });
    expect(parsed.items[0].points).toBe(40);
  });
});
