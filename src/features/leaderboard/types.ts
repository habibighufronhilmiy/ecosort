export interface LeaderboardEntry {
  id: string;
  nickname: string | null;
  points: number;
}

export interface RankedLeaderboardEntry extends LeaderboardEntry {
  rank: number;
  displayName: string;
}

export interface LeaderboardFetchResult {
  items: LeaderboardEntry[];
  currentUserId: string | null;
  isPreviewFallback: boolean;
}
