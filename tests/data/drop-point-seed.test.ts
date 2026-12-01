import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SEED_PATH = join(process.cwd(), 'supabase', 'seed', '0001_drop_points.sql');
const sql = readFileSync(SEED_PATH, 'utf8');

const VALID_CLASSES = ['organic', 'plastic', 'paper', 'metal', 'glass', 'hazardous'];

// Indramayu kabupaten bounding box (lon, lat).
const BBOX = { minLat: -6.6, maxLat: -6.1, minLng: 107.7, maxLng: 108.7 };

type SeedRow = {
  name: string;
  lat: number;
  lng: number;
  types: string[];
  verified: boolean;
};

const ROW_RE =
  /\('([^']+)',\s*(-?[\d.]+)::numeric,\s*(-?[\d.]+)::numeric,\s*array\[([^\]]*)\]::text\[\],\s*'([^']+)',\s*(true|false)\)/g;

function parseRows(): SeedRow[] {
  return Array.from(sql.matchAll(ROW_RE)).map((m) => ({
    name: m[1],
    lat: Number(m[2]),
    lng: Number(m[3]),
    types: Array.from(m[4].matchAll(/'([^']+)'/g)).map((t) => t[1]),
    verified: m[6] === 'true',
  }));
}

const rows = parseRows();

describe('drop point seed', () => {
  it('parses every seeded row', () => {
    expect(rows.length).toBe(10);
  });

  it('has unique names', () => {
    const names = rows.map((r) => r.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('stays idempotent so re-running the seed does not duplicate rows', () => {
    expect(sql).toContain('where not exists');
  });

  it('never marks placeholder data as verified', () => {
    // Placeholder rows are only allowed to be verified once H3/H4 replaces them
    // with surveyed data. Flipping this flag without real data is the bug.
    expect(rows.filter((r) => r.verified)).toEqual([]);
  });

  it('only uses known waste classes', () => {
    for (const row of rows) {
      for (const type of row.types) {
        expect(VALID_CLASSES, `${row.name} has unknown class "${type}"`).toContain(type);
      }
    }
  });

  it('gives every row at least one accepted type', () => {
    for (const row of rows) {
      expect(row.types.length, `${row.name} accepts nothing`).toBeGreaterThan(0);
    }
  });

  it('keeps coordinates inside Kabupaten Indramayu', () => {
    for (const row of rows) {
      expect(row.lat, `${row.name} lat`).toBeGreaterThanOrEqual(BBOX.minLat);
      expect(row.lat, `${row.name} lat`).toBeLessThanOrEqual(BBOX.maxLat);
      expect(row.lng, `${row.name} lng`).toBeGreaterThanOrEqual(BBOX.minLng);
      expect(row.lng, `${row.name} lng`).toBeLessThanOrEqual(BBOX.maxLng);
    }
  });
});