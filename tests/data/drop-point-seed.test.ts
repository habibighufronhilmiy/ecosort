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
  address: string;
  verified: boolean;
  /** Comment lines directly above this row, up to the previous blank comment. */
  evidence: string;
};

const ROW_RE =
  /\('([^']+)',\s*(-?[\d.]+)::numeric,\s*(-?[\d.]+)::numeric,\s*array\[([^\]]*)\]::text\[\],\s*'([^']+)',\s*(true|false)\)/g;

function parseRows(): SeedRow[] {
  const rows: SeedRow[] = [];
  for (const m of sql.matchAll(ROW_RE)) {
    const start = m.index ?? 0;

    const commentLines = sql
      .slice(0, start)
      .split('\n')
      .filter((line) => line.trim().startsWith('--'))
      .map((line) => line.trim());
    const block: string[] = [];
    for (let i = commentLines.length - 1; i >= 0; i--) {
      if (commentLines[i] === '--') break;
      block.unshift(commentLines[i]);
    }

    rows.push({
      name: m[1],
      lat: Number(m[2]),
      lng: Number(m[3]),
      types: Array.from(m[4].matchAll(/'([^']+)'/g)).map((t) => t[1]),
      address: m[5],
      verified: m[6] === 'true',
      evidence: block.join('\n'),
    });
  }
  return rows;
}

const rows = parseRows();

describe('drop point seed', () => {
  it('parses every seeded row', () => {
    expect(rows.length).toBe(5);
  });

  it('has unique names', () => {
    const names = rows.map((r) => r.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('stays idempotent so re-running the seed does not duplicate rows', () => {
    expect(sql).toContain('where not exists');
  });

  it('cleans up placeholder rows before inserting verified ones', () => {
    // Two sources seed placeholders: 0001_init.sql inserts 2 rows that claim
    // verified = true with a 'Jl. ...' address, and the H1 seed inserted 10
    // verified = false rows. Without the cleanup, the map ends up mixing them
    // with the curated facilities and claims places that do not exist.
    const deleteAt = sql.search(/delete\s+from\s+public\.drop_points/i);
    const insertAt = sql.search(/insert\s+into\s+public\.drop_points/i);

    expect(deleteAt, 'seed has no cleanup statement').toBeGreaterThan(-1);
    expect(insertAt, 'seed has no insert statement').toBeGreaterThan(-1);
    expect(deleteAt, 'cleanup must run before the insert').toBeLessThan(insertAt);

    const cleanup = sql.slice(deleteAt, insertAt);
    // verified = false covers the H1 seed rows.
    expect(cleanup).toMatch(/where\s+verified\s*=\s*false/i);
    // The two init-migration rows are verified = true, so they need name matching.
    expect(cleanup).toContain("'TPS 3R Indramayu'");
    expect(cleanup).toContain("'Bank Sampah Sejahtera'");
  });

  it('does not delete rows by a blanket rule that would drop curated data', () => {
    // A bare 'delete from public.drop_points' or 'where true' would wipe the
    // admin-created rows too. The cleanup must stay scoped.
    const deleteAt = sql.search(/delete\s+from\s+public\.drop_points/i);
    const insertAt = sql.search(/insert\s+into\s+public\.drop_points/i);
    const cleanup = sql.slice(deleteAt, insertAt).replace(/--[^\n]*/g, '');

    expect(cleanup).not.toMatch(/delete\s+from\s+public\.drop_points\s*;/i);
    expect(cleanup).not.toMatch(/where\s+(?:true|1\s*=\s*1)/i);
    expect(cleanup, 'cleanup must be scoped by verified or name').toMatch(
      /where[\s\S]*verified[\s\S]*name/i,
    );
  });

  it('documents a public source for every verified row', () => {
    // The bug this guards against is marking a row verified because it looks
    // plausible. A verified row must point at something a reviewer can open.
    for (const row of rows.filter((r) => r.verified)) {
      expect(row.evidence, `${row.name} is verified without a source comment`).toMatch(
        /--.*\S/,
      );
      expect(row.evidence, `${row.name} cites no DLH/OSM/source evidence`).toMatch(
        /DLH|OSM|news|https?:\/\//,
      );
    }
  });

  it('names a desa or kelurahan in every address', () => {
    // Dummy rows only named a kecamatan. Falling back to that shape means
    // someone re-introduced placeholder data.
    for (const row of rows) {
      expect(row.address, `${row.name} address is only a kecamatan`).not.toMatch(
        /^Kecamatan [^,]+, Kabupaten Indramayu$/,
      );
      expect(row.address, `${row.name} address names no desa/kelurahan`).toMatch(
        /Desa|Kelurahan|Jl\./,
      );
    }
  });

  it('does not claim hazardous waste is accepted', () => {
    // No source confirms an Indramayu facility takes B3 from the public, so
    // listing it would send users to a site that turns them away.
    for (const row of rows) {
      expect(row.types, `${row.name} claims hazardous waste`).not.toContain('hazardous');
    }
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