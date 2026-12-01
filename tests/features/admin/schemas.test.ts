import { describe, expect, it } from 'vitest';
import { DropPointFormSchema } from '../../../src/features/admin/schemas';

describe('DropPointFormSchema', () => {
  it('accepts valid drop point data and coerces coordinate strings', () => {
    const parsed = DropPointFormSchema.parse({
      name: '  TPS 3R Baru  ',
      lat: '-6.3264',
      lng: '108.3249',
      address: '  Jl. Sudirman  ',
      accepted_types: ['plastic', 'metal'],
    });
    expect(parsed).toEqual({
      name: 'TPS 3R Baru',
      lat: -6.3264,
      lng: 108.3249,
      address: 'Jl. Sudirman',
      accepted_types: ['plastic', 'metal'],
    });
  });

  it('rejects out-of-range latitude and empty accepted_types', () => {
    const badLat = DropPointFormSchema.safeParse({
      name: 'Lokasi A',
      lat: 120,
      lng: 108,
      accepted_types: ['organic'],
    });
    expect(badLat.success).toBe(false);

    const noTypes = DropPointFormSchema.safeParse({
      name: 'Lokasi B',
      lat: -6.3,
      lng: 108.3,
      accepted_types: [],
    });
    expect(noTypes.success).toBe(false);
  });
});
