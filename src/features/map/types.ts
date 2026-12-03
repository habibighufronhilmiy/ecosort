import type { DropPoint, DropPointKind } from '@/lib/drop-points';

export type { DropPoint, DropPointKind };

export interface DropPointWithDistance extends DropPoint {
  distanceKm: number | null;
}

export interface DropPointsFetchResult {
  items: DropPoint[];
  isPreviewFallback: boolean;
}