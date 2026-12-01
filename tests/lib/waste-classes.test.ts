import { describe, expect, it } from 'vitest';
import {
  getWasteClassMeta,
  WASTE_CLASS_META,
  WASTE_CLASS_VALUES,
} from '../../src/lib/waste-classes';

describe('waste classes metadata', () => {
  it('defines localized metadata for every supported waste class', () => {
    expect(WASTE_CLASS_VALUES).toHaveLength(6);
    for (const value of WASTE_CLASS_VALUES) {
      expect(WASTE_CLASS_META[value].label.length).toBeGreaterThan(0);
      expect(WASTE_CLASS_META[value].shortHint.length).toBeGreaterThan(0);
    }
  });

  it('returns safe fallback metadata for unknown waste class strings', () => {
    const meta = getWasteClassMeta('unknown-material');
    expect(meta.label).toBe('unknown-material');
    expect(meta.badgeVariant).toBe('neutral');
  });
});
