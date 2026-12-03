// Regenerate the drop point seed SQL and the local preview list from one CSV.
//
// Usage:
//   node scripts/build-drop-point-seed.mjs
//
// Source of truth: data/drop-points/national.csv
// Outputs:
//   supabase/seed/0001_drop_points.sql
//   src/lib/drop-points.ts (PREVIEW_SEED_DROP_POINTS only)
//
// The seed tests parse the SQL shape, so keep the row format exactly as below.
// Every row carries a comment with its evidence; tests fail when a verified row
// has no source comment.

import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = process.cwd();
const CSV = join(ROOT, 'data', 'drop-points', 'national.csv');
const SQL_OUT = join(ROOT, 'supabase', 'seed', '0001_drop_points.sql');
const TS_OUT = join(ROOT, 'src', 'lib', 'drop-points.ts');

const VALID_CLASSES = ['organic', 'plastic', 'paper', 'metal', 'glass', 'hazardous'];

// collection_point = residents can hand separated waste over here.
// reference = a landfill/processing site residents cannot walk up to; the pin
// exists so the map does not pretend those places are drop-off options.
const VALID_KINDS = ['collection_point', 'reference'];

function parseCsv(text) {
  const rows = [];
  let field = '';
  let fields = [];
  let quoted = false;
  const pushField = () => {
    fields.push(field);
    field = '';
  };
  const pushRow = () => {
    pushField();
    rows.push(fields);
    fields = [];
  };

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
      pushField();
    } else if (ch === '\n') {
      if (field.endsWith('\r')) field = field.slice(0, -1);
      pushRow();
    } else {
      field += ch;
    }
  }
  if (field.length > 0 || fields.length > 0) {
    if (field.endsWith('\r')) field = field.slice(0, -1);
    pushRow();
  }
  return rows.filter((r) => r.length > 1 && r[0].trim() !== '');
}

function sqlString(value) {
  return `'${value.replace(/'/g, "''")}'`;
}

function toSlug(name) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const [header, ...records] = parseCsv(readFileSync(CSV, 'utf8'));
const expected = [
  'name',
  'lat',
  'lng',
  'kind',
  'types',
  'address',
  'source_url',
  'evidence',
];
if (header.join(',') !== expected.join(',')) {
  throw new Error(`unexpected CSV header: ${header.join(',')}`);
}

const points = records.map((row, index) => {
  const [name, lat, lng, kind, types, address, sourceUrl, evidence] = row;
  const parsed = {
    name: name.trim(),
    lat: Number(lat),
    lng: Number(lng),
    kind: kind.trim(),
    types: types.split('|').map((t) => t.trim()).filter(Boolean),
    address: address.trim(),
    sourceUrl: (sourceUrl ?? '').trim(),
    evidence: (evidence ?? '').trim(),
  };

  if (!Number.isFinite(parsed.lat) || !Number.isFinite(parsed.lng)) {
    throw new Error(`row ${index + 2}: lat/lng not numeric (${lat}, ${lng})`);
  }
  if (!VALID_KINDS.includes(parsed.kind)) {
    throw new Error(`${parsed.name}: unknown kind "${parsed.kind}"`);
  }
  // A landfill is a reference pin, not a place residents can hand waste to, so
  // it must not advertise accepted classes it has no evidence for.
  if (parsed.kind === 'reference' && parsed.types.length > 0) {
    throw new Error(`${parsed.name}: reference rows must not claim accepted types`);
  }
  if (parsed.kind === 'collection_point' && parsed.types.length === 0) {
    throw new Error(`${parsed.name}: collection points need at least one accepted type`);
  }
  for (const type of parsed.types) {
    if (!VALID_CLASSES.includes(type)) {
      throw new Error(`${parsed.name}: unknown class "${type}"`);
    }
  }
  if (parsed.types.includes('hazardous')) {
    throw new Error(`${parsed.name}: no source confirms B3 intake; drop hazardous`);
  }
  if (!parsed.evidence) throw new Error(`${parsed.name}: empty evidence`);
  if (parsed.evidence.includes('--')) {
    throw new Error(`${parsed.name}: evidence must not contain "--" (breaks the SQL comments)`);
  }
  return parsed;
});

const names = new Set();
for (const point of points) {
  if (names.has(point.name)) throw new Error(`duplicate name: ${point.name}`);
  names.add(point.name);
}

const sqlRows = points
  .map((point, index) => {
    const source = point.sourceUrl ? ` ${point.sourceUrl}` : '';
    return [
      `  -- ${point.name}: ${point.evidence}${source}`,
      `  (${sqlString(point.name)},`,
      `   ${point.lat}::numeric, ${point.lng}::numeric,`,
      `   ${sqlString(point.kind)},`,
      `   array[${point.types.map(sqlString).join(',')}]::text[],`,
      `   ${sqlString(point.address)}, true)${index < points.length - 1 ? ',' : ''}`,
    ].join('\n');
  })
  .join('\n\n');

const sql = `-- EcoSort AI - seed drop points (national)
-- Generated by scripts/build-drop-point-seed.mjs from data/drop-points/national.csv.
-- Do not hand-edit: change the CSV and re-run the script.
--
-- Run after supabase/migrations/0001_init.sql, via Supabase SQL Editor.
--
-- These rows are CURATED, not dummy. Each one is a named facility that exists in
-- OpenStreetMap (landuse=landfill or amenity=recycling/waste_transfer_station at
-- the coordinate below) or in an official DLH news item. The per-row comment
-- carries the evidence so a reviewer can re-check it.
--
-- What "verified = true" means here: the facility exists and its pin lands on the
-- OSM feature (or the published village/street). It does NOT mean the team
-- surveyed the site, and it does NOT confirm opening hours or the exact gate.
-- See docs/12 for the source table and the limits of this data.
--
-- kind separates what the pin is:
--   collection_point = a bank sampah / TPS 3R that takes household waste.
--   reference        = a TPA/TPST that processes waste; residents cannot hand
--                      waste over there, so it carries no accepted_types.
-- A reference row with accepted_types would tell users a landfill accepts their
-- sorted plastic. No source says that, so those arrays stay empty.
--
-- No row claims B3 intake: no source confirms a public B3 drop-off at these sites.
--
-- Idempotent: re-running inserts only rows whose name is not present yet.

delete from public.drop_points
where name in (
  'TPS 3R Indramayu',
  'Bank Sampah Sejahtera',
  'TPS 3R Indramayu Kota',
  'Bank Sampah Jatibarang',
  'Bank Sampah Haurgeulis',
  'TPS 3R Karangampel',
  'Bank Sampah Losarang',
  'TPS 3R Balongan',
  'Bank Sampah Patrol',
  'Bank Sampah Kroya',
  'TPS 3R Gabuswetan',
  'Bank Sampah Cantigi'
);

insert into public.drop_points (name, lat, lng, kind, accepted_types, address, verified)
select v.name, v.lat, v.lng, v.kind, v.accepted_types, v.address, v.verified
from (values
${sqlRows}
) as v(name, lat, lng, kind, accepted_types, address, verified)
where not exists (
  select 1 from public.drop_points d where d.name = v.name
);

-- Verification check: on a clean database this returns ${points.length} rows, all verified = true.
-- If the count is higher, either an admin added a point (fine) or a placeholder
-- survived the cleanup (not fine). The name list below tells the two apart.
-- select count(*) filter (where verified), count(*) from public.drop_points;
`;

const tsPreview = points
  .map(
    (point) => `  {
    id: ${JSON.stringify(`seed-${toSlug(point.name)}`)},
    name: ${JSON.stringify(point.name)},
    lat: ${point.lat},
    lng: ${point.lng},
    kind: ${JSON.stringify(point.kind)},
    accepted_types: [${point.types.map((t) => JSON.stringify(t)).join(', ')}],
    address: ${JSON.stringify(point.address)},
    verified: true,
  },`
  )
  .join('\n');

const current = readFileSync(TS_OUT, 'utf8');
const startMarker = 'export const PREVIEW_SEED_DROP_POINTS: DropPoint[] = [';
const startAt = current.indexOf(startMarker);
if (startAt === -1) throw new Error('PREVIEW_SEED_DROP_POINTS marker not found');
const endAt = current.indexOf('\n];', startAt);
if (endAt === -1) throw new Error('PREVIEW_SEED_DROP_POINTS closing bracket not found');

const nextTs =
  current.slice(0, startAt) +
  `${startMarker}\n${tsPreview}` +
  current.slice(endAt);

// Format with the repo's prettier config so regenerating is a no-op when the
// CSV has not changed (the generated block must survive `npm run format`).
const prettier = await import('prettier');
const formattedTs = await prettier.format(nextTs, { filepath: TS_OUT });

writeFileSync(SQL_OUT, sql);
writeFileSync(TS_OUT, formattedTs);

console.log(`wrote ${points.length} drop points`);