import { describe, expect, it } from 'vitest';
import {
  filterAndSortDropPoints,
  PREVIEW_SEED_DROP_POINTS,
} from '../../../src/features/map/map-utils';
import { DropPointsListResponseSchema } from '../../../src/features/map/schemas';

describe('map drop point utilities and schemas', () => {
  it('filters by accepted waste type and search query', () => {
    const onlyOrganic = filterAndSortDropPoints(PREVIEW_SEED_DROP_POINTS, {
      wasteType: 'organic',
      query: '',
      userLocation: null,
    });
    expect(onlyOrganic.map((p) => p.name)).toEqual(['TPS 3R Indramayu']);

    const byName = filterAndSortDropPoints(PREVIEW_SEED_DROP_POINTS, {
      wasteType: 'all',
      query: 'sejahtera',
      userLocation: null,
    });
    expect(byName.map((p) => p.name)).toEqual(['Bank Sampah Sejahtera']);
  });

  it('sorts nearest drop points first when userLocation is provided', () => {
    const sorted = filterAndSortDropPoints(PREVIEW_SEED_DROP_POINTS, {
      wasteType: 'all',
      query: '',
      userLocation: { lat: -6.3301, lng: 108.3201 },
    });
    expect(sorted[0].name).toBe('Bank Sampah Sejahtera');
    expect(sorted[0].distanceKm).not.toBeNull();
    expect((sorted[0].distanceKm ?? 0) < (sorted[1].distanceKm ?? 0)).toBe(true);
  });

  it('coerces numeric lat/lng strings in DropPointsListResponseSchema', () => {
    const parsed = DropPointsListResponseSchema.parse({
      items: [
        {
          id: 'dp-1',
          name: 'Bank Sampah Uji',
          lat: '-6.3264',
          lng: '108.3249',
          accepted_types: ['plastic'],
          address: null,
          verified: true,
        },
      ],
    });
    expect(parsed.items[0].lat).toBe(-6.3264);
    expect(parsed.items[0].lng).toBe(108.3249);
  });
});
