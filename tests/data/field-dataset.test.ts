import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const DATASET_DIR = join(process.cwd(), 'data', 'dataset');
const MANIFEST_PATH = join(DATASET_DIR, 'field-manifest.csv');

const CASES = ['single', 'mixed', 'not-waste'];
const STATUSES = ['todo', 'collected', 'checked', 'rejected'];

function parseCsvLine(line: string): string[] {
  const fields: string[] = [];
  let current = '';
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const char = line[i];
    if (quoted) {
      if (char === '"' && line[i + 1] === '"') {
        current += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        current += char;
      }
    } else if (char === '"') {
      quoted = true;
    } else if (char === ',') {
      fields.push(current);
      current = '';
    } else {
      current += char;
    }
  }
  fields.push(current);
  return fields;
}

const document = readFileSync(MANIFEST_PATH, 'utf8')
  .split(/\r?\n/)
  .filter(Boolean)
  .map(parseCsvLine);

const header = document[0];
const rows = document.slice(1).map((fields) =>
  Object.fromEntries(header.map((name, index) => [name, fields[index] ?? '']))
);

describe('field dataset manifest', () => {
  it('has the expected columns', () => {
    expect(header).toEqual([
      'case',
      'expected',
      'file',
      'status',
      'source',
      'license',
      'author',
      'note',
    ]);
  });

  it('has one row per file and every file exists on disk', () => {
    expect(rows.length).toBeGreaterThan(0);
    for (const row of rows) {
      expect(existsSync(join(DATASET_DIR, row.file)), `${row.file} missing`).toBe(true);
    }
  });

  it('uses a known case for every row', () => {
    for (const row of rows) {
      expect(CASES).toContain(row.case);
    }
  });

  it('uses a known status for every row', () => {
    for (const row of rows) {
      expect(STATUSES).toContain(row.status);
    }
  });

  it('requires the expected label to be unknown for ambiguous cases', () => {
    for (const row of rows.filter((row) => row.case !== 'single')) {
      expect(row.expected, `${row.file} must expect unknown`).toBe('unknown');
    }
  });

  it('requires a real waste class for single-object rows', () => {
    for (const row of rows.filter((row) => row.case === 'single')) {
      expect(
        ['organic', 'plastic', 'paper', 'metal', 'glass', 'hazardous'],
        `${row.file} has no scorable class`
      ).toContain(row.expected);
    }
  });

  it('does not reuse a file path across rows', () => {
    const files = rows.map((row) => row.file);
    expect(new Set(files).size).toBe(files.length);
  });

  it('is a team photo set, not a Commons set', () => {
    for (const row of rows) {
      expect(row.source).toBe('field-photo');
    }
  });
});