import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PREVIEW_SEED_DROP_POINTS } from '../../src/lib/drop-points';

const SEED_PATH = join(process.cwd(), 'supabase', 'seed', '0001_drop_points.sql');
const seedSql = readFileSync(SEED_PATH, 'utf8');

const ROW_RE =
  /\('([^']+)',\s*(-?[\d.]+)::numeric,\s*(-?[\d.]+)::numeric,\s*'([^']+)',\s*array\[([^\]]*)\]::text\[\],\s*'([^']+)',\s*(true|false)\)/g;

type SeedRow = {
  name: string;
  lat: number;
  lng: number;
  kind: string;
  types: string[];
  address: string;
  verified: boolean;
};

const seedRows: SeedRow[] = Array.from(seedSql.matchAll(ROW_RE), (m) => ({
  name: m[1],
  lat: Number(m[2]),
  lng: Number(m[3]),
  kind: m[4],
  types: Array.from(m[5].matchAll(/'([^']+)'/g), (t) => t[1]).sort(),
  address: m[6],
  verified: m[7] === 'true',
}));

describe('preview drop points', () => {
  it('mirrors the seed rows exactly', () => {
    expect(PREVIEW_SEED_DROP_POINTS).toHaveLength(seedRows.length);
    expect(PREVIEW_SEED_DROP_POINTS.map((p) => p.name)).toEqual(seedRows.map((r) => r.name));

    for (const row of seedRows) {
      const preview = PREVIEW_SEED_DROP_POINTS.find((p) => p.name === row.name);
      expect(preview, `${row.name} is seeded but missing from the preview`).toBeDefined();
      expect(preview?.lat, `${row.name} lat`).toBe(row.lat);
      expect(preview?.lng, `${row.name} lng`).toBe(row.lng);
      expect(preview?.kind, `${row.name} kind`).toBe(row.kind);
      expect(preview?.accepted_types.slice().sort(), `${row.name} types`).toEqual(row.types);
      expect(preview?.address, `${row.name} address`).toBe(row.address);
      expect(preview?.verified, `${row.name} verified`).toBe(row.verified);
    }
  });

  it('has unique ids and names', () => {
    const ids = PREVIEW_SEED_DROP_POINTS.map((p) => p.id);
    const names = PREVIEW_SEED_DROP_POINTS.map((p) => p.name);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(names).size).toBe(names.length);
  });

  it('does not resurrect the placeholder rows the seed deletes', () => {
    const names = PREVIEW_SEED_DROP_POINTS.map((p) => p.name);
    expect(names).not.toContain('TPS 3R Indramayu');
    expect(names).not.toContain('Bank Sampah Sejahtera');
    for (const point of PREVIEW_SEED_DROP_POINTS) {
      expect(point.verified, `${point.name} is not verified`).toBe(true);
    }
  });
});
