import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const SEED_PATH = join(process.cwd(), 'supabase', 'seed', '0002_rewards.sql');
const DOC_PATH = join(process.cwd(), 'docs', '19 Katalog Reward.md');

const seed = readFileSync(SEED_PATH, 'utf8');
const doc = readFileSync(DOC_PATH, 'utf8');

const VALID_KINDS = ['voucher', 'merchandise', 'donation'];

type Reward = {
  name: string;
  cost: number;
  stock: number;
  kind: string;
  partner: string;
};

// ('Nama', 'Deskripsi', 50, 999, 'donation', 'DLH/komunitas'),
const SEED_ROW_RE =
  /\('([^']+)',\s*'([^']*)',\s*(\d+),\s*(\d+),\s*'([^']+)',\s*'([^']*)'\)/g;

function parseSeed(): Reward[] {
  return [...seed.matchAll(SEED_ROW_RE)].map((m) => ({
    name: m[1],
    cost: Number(m[3]),
    stock: Number(m[4]),
    kind: m[5],
    partner: m[6],
  }));
}

// | Nama | `kind` | 50 | 999 | Partner | Syarat |
const DOC_ROW_RE = /^\|\s*([^|]+?)\s*\|\s*`([a-z]+)`\s*\|\s*([\d.]+)\s*\|\s*(\d+)\s*\|/;

function parseDoc(): Reward[] {
  const rows: Reward[] = [];
  for (const line of doc.split('\n')) {
    const m = line.match(DOC_ROW_RE);
    if (!m) continue;
    rows.push({
      name: m[1],
      kind: m[2],
      cost: Number(m[3].replace(/\./g, '')),
      stock: Number(m[4]),
      partner: '',
    });
  }
  return rows;
}

const seedRewards = parseSeed();
const docRewards = parseDoc();

describe('reward catalog seed', () => {
  it('parses every seed row', () => {
    expect(seedRewards).toHaveLength(6);
  });

  it('matches the catalog table in docs/19', () => {
    const docByName = new Map(docRewards.map((r) => [r.name, r]));
    expect(docRewards).toHaveLength(seedRewards.length);
    for (const reward of seedRewards) {
      const documented = docByName.get(reward.name);
      expect(documented, `${reward.name} missing from docs/19`).toBeDefined();
      expect(documented?.cost).toBe(reward.cost);
      expect(documented?.stock).toBe(reward.stock);
      expect(documented?.kind).toBe(reward.kind);
    }
  });

  it('uses only kinds allowed by the 0004 constraint', () => {
    for (const reward of seedRewards) {
      expect(VALID_KINDS, reward.name).toContain(reward.kind);
    }
  });

  it('keeps prices and stock sane', () => {
    for (const reward of seedRewards) {
      expect(reward.cost, reward.name).toBeGreaterThan(0);
      expect(reward.cost % 50, `${reward.name} must be a multiple of 50`).toBe(0);
      expect(reward.stock, reward.name).toBeGreaterThan(0);
    }
  });

  it('prices the cheapest reward at 5 scans and the priciest at 1000', () => {
    const costs = seedRewards.map((r) => r.cost);
    expect(Math.min(...costs)).toBe(50);
    expect(Math.max(...costs)).toBe(1000);
  });

  it('has unique names so the idempotent seed is stable', () => {
    const names = seedRewards.map((r) => r.name);
    expect(new Set(names).size).toBe(names.length);
  });

  it('is idempotent on the name column', () => {
    expect(seed).toContain('where not exists');
    expect(seed).toContain('r.name = v.name');
  });
});