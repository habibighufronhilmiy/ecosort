import type { DropPoint } from '@/lib/drop-points';

export type { DropPoint };

export interface DropPointWithDistance extends DropPoint {
  distanceKm: number | null;
}

export interface DropPointsFetchResult {
  items: DropPoint[];
  isPreviewFallback: boolean;
}
