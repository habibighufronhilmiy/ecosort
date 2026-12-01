import { describe, expect, it } from 'vitest';
import { distanceKm, formatDistance } from '../../src/lib/geo';

describe('geo helpers', () => {
  it('computes near-zero distance for identical coordinates', () => {
    const point = { lat: -6.3264, lng: 108.3249 };
    expect(distanceKm(point, point)).toBe(0);
  });

  it('computes accurate Haversine distance between Indramayu points', () => {
    const d = distanceKm(
      { lat: -6.3264, lng: 108.3249 },
      { lat: -6.33, lng: 108.32 }
    );
    expect(d).toBeGreaterThan(0.5);
    expect(d).toBeLessThan(1.0);
  });

  it('formats sub-kilometer distances in meters and larger distances in km', () => {
    expect(formatDistance(0.45)).toBe('450 m');
    expect(formatDistance(2.34)).toBe('2.3 km');
    expect(formatDistance(-1)).toBe('—');
  });
});
