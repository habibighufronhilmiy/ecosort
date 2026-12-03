import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PREVIEW_SEED_DROP_POINTS } from '../../src/lib/drop-points';

const CSV_PATH = join(process.cwd(), 'data', 'drop-points', 'national.csv');
const SQL_PATH = join(process.cwd(), 'supabase', 'seed', '0001_drop_points.sql');

const VALID_CLASSES = ['organic', 'plastic', 'paper', 'metal', 'glass', 'hazardous'];

type CsvRow = {
  name: string;
  lat: number;
  lng: number;
  kind: string;
  types: string[];
  address: string;
  sourceUrl: string;
  evidence: string;
};

/** Parse the RFC 4180-ish CSV used by the drop point source file. */
function parseCsv(text: string): CsvRow[] {
  const rows: string[][] = [];
  let field = '';
  let fields: string[] = [];
  let quoted = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') {
        quoted = false;
      } else {
        field += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
    } else if (ch === ',') {
      fields.push(field);
      field = '';
    } else if (ch === '\n') {
      fields.push(field.replace(/\r$/, ''));
      rows.push(fields);
      field = '';
      fields = [];
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || fields.length > 0) {
    fields.push(field.replace(/\r$/, ''));
    rows.push(fields);
  }

  const [header, ...records] = rows.filter((r) => r.length > 1);
  expect(header.join(',')).toBe('name,lat,lng,kind,types,address,source_url,evidence');

  return records.map(([name, lat, lng, kind, types, address, sourceUrl, evidence]) => ({
    name: name.trim(),
    lat: Number(lat),
    lng: Number(lng),
    kind: kind.trim(),
    types: types.split('|').map((t) => t.trim()).filter(Boolean),
    address: address.trim(),
    sourceUrl: (sourceUrl ?? '').trim(),
    evidence: (evidence ?? '').trim(),
  }));
}

const csvRows = parseCsv(readFileSync(CSV_PATH, 'utf8'));
const sql = readFileSync(SQL_PATH, 'utf8');


describe('national drop point source file', () => {
  it('lists at least 30 points across many provinces', () => {
    // The task target is 30-50 verified points, quality over quantity.
    expect(csvRows.length).toBeGreaterThanOrEqual(30);
    expect(csvRows.length).toBeLessThanOrEqual(60);

    const provinces = new Set(
      csvRows.map((row) => {
        const parts = row.address.split(',').map((p) => p.trim());
        return parts[parts.length - 1] ?? '';
      }),
    );
    expect(provinces.size, 'points should span more than one region').toBeGreaterThan(3);
  });

  it('has a unique name for every row', () => {
    const names = csvRows.map((row) => row.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('keeps every coordinate inside Indonesia', () => {
    for (const row of csvRows) {
      expect(row.lat, `${row.name} lat`).toBeGreaterThanOrEqual(-11.1);
      expect(row.lat, `${row.name} lat`).toBeLessThanOrEqual(6.1);
      expect(row.lng, `${row.name} lng`).toBeGreaterThanOrEqual(95.0);
      expect(row.lng, `${row.name} lng`).toBeLessThanOrEqual(141.1);
    }
  });

  it('gives every row a locatable address', () => {
    for (const row of csvRows) {
      const parts = row.address.split(',').map((s) => s.trim()).filter(Boolean);
      expect(parts.length, `${row.name} address too short`).toBeGreaterThanOrEqual(2);
      expect(row.address, `${row.name} address looks empty`).not.toHaveLength(0);
    }
  });

  it('uses known classes and never claims hazardous intake', () => {
    for (const row of csvRows) {
      for (const type of row.types) {
        expect(VALID_CLASSES, `${row.name} has unknown class "${type}"`).toContain(type);
      }
      expect(row.types, `${row.name} claims hazardous waste`).not.toContain('hazardous');
    }
  });

  it('separates resident drop-offs from landfill reference pins', () => {
    for (const row of csvRows) {
      expect(['collection_point', 'reference'], `${row.name} kind "${row.kind}"`).toContain(
        row.kind,
      );
    }

    const collectionPoints = csvRows.filter((row) => row.kind === 'collection_point');
    expect(collectionPoints.length, 'need at least one real drop-off point').toBeGreaterThan(0);
  });

  it('does not claim accepted types for landfill reference pins', () => {
    // A TPA cannot be walked up to by a resident. Listing plastic there sends
    // users to a gate that turns them away, so the array must stay empty.
    for (const row of csvRows) {
      if (row.kind !== 'reference') continue;
      expect(row.types, `${row.name} is a reference pin but claims accepted types`).toHaveLength(
        0,
      );
    }
  });

  it('gives every resident drop-off point at least one accepted type', () => {
    for (const row of csvRows) {
      if (row.kind !== 'collection_point') continue;
      expect(row.types.length, `${row.name} accepts nothing`).toBeGreaterThan(0);
    }
  });

  it('drops the TPA that officially closed', () => {
    // TPA Piyungan was closed permanently in March 2024 and again scheduled for
    // a full stop in Jan 2026. Pinning it as a facility would mislead users.
    expect(csvRows.map((row) => row.name)).not.toContain('TPA Piyungan');
  });

  it('gives every row evidence a reviewer can open', () => {
    for (const row of csvRows) {
      expect(row.evidence.length, `${row.name} has no evidence`).toBeGreaterThan(0);
      // Either an OSM/URL link or a named official source.
      expect(row.evidence, `${row.name} evidence cites no source`).toMatch(
        /OSM|https?:\/\/|DLH|news/,
      );
    }
  });

  it('has a working URL for every OSM-sourced row', () => {
    for (const row of csvRows) {
      if (!row.sourceUrl) continue;
      expect(row.sourceUrl, `${row.name} source_url is not a URL`).toMatch(
        /^https:\/\/www\.openstreetmap\.org\/(node|way|relation)\/\d+$/,
      );
    }
  });

  it('does not pin two rows at the same coordinates', () => {
    const seen = new Map<string, string>();
    for (const row of csvRows) {
      const key = `${row.lat.toFixed(4)},${row.lng.toFixed(4)}`;
      const existing = seen.get(key);
      expect(existing, `${row.name} duplicates ${existing}`).toBeUndefined();
      seen.set(key, row.name);
    }
  });
});

describe('generated seed stays in sync with the source file', () => {
  const ROW_RE =
    /\('([^']+)',\s*(-?[\d.]+)::numeric,\s*(-?[\d.]+)::numeric,\s*'([^']+)',\s*array\[([^\]]*)\]::text\[\],\s*'([^']+)',\s*(true|false)\)/g;

  const sqlRows = Array.from(sql.matchAll(ROW_RE), (m) => ({
    name: m[1],
    lat: Number(m[2]),
    lng: Number(m[3]),
    kind: m[4],
    types: Array.from(m[5].matchAll(/'([^']+)'/g), (t) => t[1]),
    address: m[6],
    verified: m[7] === 'true',
  }));

  it('contains exactly the CSV rows', () => {
    expect(sqlRows.map((r) => r.name)).toEqual(csvRows.map((r) => r.name));
  });

  it('carries the same coordinates, kind, types, and addresses as the CSV', () => {
    for (const row of csvRows) {
      const generated = sqlRows.find((r) => r.name === row.name);
      expect(generated, `${row.name} missing from seed`).toBeDefined();
      expect(generated?.lat, `${row.name} lat`).toBe(row.lat);
      expect(generated?.lng, `${row.name} lng`).toBe(row.lng);
      expect(generated?.kind, `${row.name} kind`).toBe(row.kind);
      expect(generated?.types, `${row.name} types`).toEqual(row.types);
      expect(generated?.address, `${row.name} address`).toBe(row.address);
      expect(generated?.verified, `${row.name} verified`).toBe(true);
    }
  });

  it('preview list mirrors the CSV too', () => {
    expect(PREVIEW_SEED_DROP_POINTS.map((p) => p.name)).toEqual(csvRows.map((r) => r.name));
    for (const row of csvRows) {
      const preview = PREVIEW_SEED_DROP_POINTS.find((p) => p.name === row.name);
      expect(preview, `${row.name} missing from PREVIEW_SEED_DROP_POINTS`).toBeDefined();
      expect(preview?.lat, `${row.name} lat`).toBe(row.lat);
      expect(preview?.lng, `${row.name} lng`).toBe(row.lng);
      expect(preview?.kind, `${row.name} kind`).toBe(row.kind);
      expect(preview?.accepted_types, `${row.name} types`).toEqual(row.types);
      expect(preview?.address, `${row.name} address`).toBe(row.address);
      expect(preview?.verified, `${row.name} verified`).toBe(true);
    }

    const ids = PREVIEW_SEED_DROP_POINTS.map((p) => p.id);
    expect(new Set(ids).size, 'preview ids must be unique').toBe(ids.length);
  });
});
