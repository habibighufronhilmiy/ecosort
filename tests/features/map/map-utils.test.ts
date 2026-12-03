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
    // The national set has several organic-accepting sites; every result must
    // actually accept organic, and the Indramayu rows must stay in the list.
    expect(onlyOrganic.length).toBeGreaterThan(0);
    expect(onlyOrganic.every((p) => p.accepted_types.includes('organic'))).toBe(true);
    expect(onlyOrganic.map((p) => p.name)).toContain('TPA Pecuk');
    expect(onlyOrganic.map((p) => p.name)).toContain('TPS 3R Desa Ilir');

    const byName = filterAndSortDropPoints(PREVIEW_SEED_DROP_POINTS, {
      wasteType: 'all',
      query: 'berlian',
      userLocation: null,
    });
    expect(byName.map((p) => p.name)).toEqual(['Bank Sampah Induk Berlian']);
  });

  it('sorts nearest drop points first when userLocation is provided', () => {
    const sorted = filterAndSortDropPoints(PREVIEW_SEED_DROP_POINTS, {
      wasteType: 'all',
      query: '',
      userLocation: { lat: -6.3301, lng: 108.3201 },
    });
    expect(sorted[0].name).toBe('Bank Sampah Jambangan Jaya');
    expect(sorted[0].distanceKm).not.toBeNull();
    expect((sorted[0].distanceKm ?? 0) < (sorted[1].distanceKm ?? 0)).toBe(true);
  });

  it('filters out unverified drop points when onlyVerified is true', () => {
    const mixed = [
      ...PREVIEW_SEED_DROP_POINTS,
      {
        id: 'dp-unverified',
        name: 'Titik Dummy',
        lat: -6.34,
        lng: 108.33,
        accepted_types: ['plastic'],
        address: 'Indramayu',
        verified: false,
      },
    ];
    const filtered = filterAndSortDropPoints(mixed, {
      wasteType: 'all',
      query: '',
      userLocation: null,
      onlyVerified: true,
    });
    expect(filtered.some((p) => p.id === 'dp-unverified')).toBe(false);
    expect(filtered).toHaveLength(PREVIEW_SEED_DROP_POINTS.length);
  });

  it('matches address text together with a waste type filter', () => {
    const matches = filterAndSortDropPoints(PREVIEW_SEED_DROP_POINTS, {
      wasteType: 'glass',
      query: 'rawadalem',
      userLocation: null,
    });
    expect(matches.map((p) => p.name)).toEqual(['Bank Sampah Bumi Indramayu Lestari']);

    const noMatches = filterAndSortDropPoints(PREVIEW_SEED_DROP_POINTS, {
      wasteType: 'organic',
      query: 'rawadalem',
      userLocation: null,
    });
    expect(noMatches).toHaveLength(0);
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
