import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SEED_PATH = join(process.cwd(), 'supabase', 'seed', '0001_drop_points.sql');
const sql = readFileSync(SEED_PATH, 'utf8');

const VALID_CLASSES = ['organic', 'plastic', 'paper', 'metal', 'glass', 'hazardous'];

// Indonesia bounding box (lon, lat). National coverage, not just Indramayu.
const BBOX = { minLat: -11.1, maxLat: 6.1, minLng: 95.0, maxLng: 141.1 };

// H1 rows landed at kecamatan centroids; the curated set must say more than a
// kecamatan, but a national row may be a TPA with only a kabupaten address plus
// a source. This is the minimum needed for someone to find the site.
const MIN_LOCATION_PARTS = 2;

type SeedRow = {
  name: string;
  lat: number;
  lng: number;
  kind: string;
  types: string[];
  address: string;
  verified: boolean;
  /** Comment lines directly above this row, up to the previous blank comment. */
  evidence: string;
};

const ROW_RE =
  /\('([^']+)',\s*(-?[\d.]+)::numeric,\s*(-?[\d.]+)::numeric,\s*'([^']+)',\s*array\[([^\]]*)\]::text\[\],\s*'([^']+)',\s*(true|false)\)/g;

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
      kind: m[4],
      types: Array.from(m[5].matchAll(/'([^']+)'/g)).map((t) => t[1]),
      address: m[6],
      verified: m[7] === 'true',
      evidence: block.join('\n'),
    });
  }
  return rows;
}

const rows = parseRows();

describe('drop point seed', () => {
  it('parses every seeded row', () => {
    expect(rows.length).toBeGreaterThanOrEqual(30);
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
      expect(
        row.evidence,
        `${row.name} cites no OSM/https/DLH/source evidence`,
      ).toMatch(/OSM|https?:\/\/|DLH|news/);
    }
  });

  it('gives every row a locatable address, not just a kecamatan', () => {
    for (const row of rows) {
      expect(row.address, `${row.name} address is only a kecamatan`).not.toMatch(
        /^Kecamatan [^,]+, Kabupaten [^,]+$/,
      );
      const parts = row.address.split(',').map((s) => s.trim()).filter(Boolean);
      expect(
        parts.length,
        `${row.name} address names fewer than ${MIN_LOCATION_PARTS} location parts`,
      ).toBeGreaterThanOrEqual(MIN_LOCATION_PARTS);
    }
  });

  it('does not claim hazardous waste is accepted', () => {
    // No source confirms a facility takes B3 from the public, so listing it
    // would send users to a site that turns them away.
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

  it('gives every row at least one accepted type unless it is a reference pin', () => {
    for (const row of rows) {
      if (row.kind === 'reference') {
        expect(row.types, `${row.name} is a reference pin but claims accepted types`).toHaveLength(
          0,
        );
        continue;
      }
      expect(row.types.length, `${row.name} accepts nothing`).toBeGreaterThan(0);
    }
  });

  it('marks every row with a known kind', () => {
    for (const row of rows) {
      expect(['collection_point', 'reference'], `${row.name} kind "${row.kind}"`).toContain(
        row.kind,
      );
    }
  });

  it('keeps every coordinate inside Indonesia', () => {
    for (const row of rows) {
      expect(row.lat, `${row.name} lat`).toBeGreaterThanOrEqual(BBOX.minLat);
      expect(row.lat, `${row.name} lat`).toBeLessThanOrEqual(BBOX.maxLat);
      expect(row.lng, `${row.name} lng`).toBeGreaterThanOrEqual(BBOX.minLng);
      expect(row.lng, `${row.name} lng`).toBeLessThanOrEqual(BBOX.maxLng);
    }
  });

  it('has no two rows pinned at the same spot', () => {
    // Duplicate coordinates usually mean a copy-paste row, not two facilities.
    const seen = new Map<string, string>();
    for (const row of rows) {
      const key = `${row.lat.toFixed(4)},${row.lng.toFixed(4)}`;
      const existing = seen.get(key);
      expect(existing, `${row.name} shares coordinates with ${existing}`).toBeUndefined();
      seen.set(key, row.name);
    }
  });
});