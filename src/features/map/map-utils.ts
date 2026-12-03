import { PREVIEW_SEED_DROP_POINTS, type DropPoint, type DropPointKind } from '@/lib/drop-points';
import { distanceKm, type Coordinates } from '@/lib/geo';
import type { DropPointWithDistance } from '@/features/map/types';

export { PREVIEW_SEED_DROP_POINTS };

export const DEFAULT_MAP_CENTER: Coordinates = {
  lat: -6.3264,
  lng: 108.3249,
};

/** Filter drop points by waste type and search query, then sort by distance when user location is known. */
export function filterAndSortDropPoints(
  points: DropPoint[],
  options: {
    wasteType: string;
    query: string;
    userLocation: Coordinates | null;
    onlyVerified?: boolean;
    /** Restrict to these kinds. Omit to keep both drop-offs and reference pins. */
    kinds?: DropPointKind[];
  }
): DropPointWithDistance[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  const filtered = points.filter((point) => {
    if (options.onlyVerified && !point.verified) {
      return false;
    }

    if (options.kinds && options.kinds.length > 0 && !options.kinds.includes(point.kind)) {
      return false;
    }

    const matchesType =
      !options.wasteType ||
      options.wasteType === 'all' ||
      point.accepted_types.includes(options.wasteType);

    if (!matchesType) return false;
    if (!normalizedQuery) return true;

    const haystack = `${point.name} ${point.address ?? ''}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  const withDistance: DropPointWithDistance[] = filtered.map((point) => ({
    ...point,
    distanceKm: options.userLocation
      ? distanceKm(options.userLocation, { lat: point.lat, lng: point.lng })
      : null,
  }));

  if (options.userLocation) {
    withDistance.sort((a, b) => (a.distanceKm ?? Infinity) - (b.distanceKm ?? Infinity));
  }

  return withDistance;
}
