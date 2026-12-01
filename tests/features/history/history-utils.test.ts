import { describe, expect, it } from 'vitest';
import {
  filterHistoryItems,
  formatHistoryDate,
  summarizeHistory,
} from '../../../src/features/history/history-utils';
import type { HistoryScanItem } from '../../../src/features/history/types';

const SAMPLE_ITEMS: HistoryScanItem[] = [
  {
    id: '1',
    predicted_class: 'plastic',
    final_class: 'plastic',
    confidence: 0.92,
    created_at: '2026-12-01T08:00:00Z',
  },
  {
    id: '2',
    predicted_class: 'paper',
    final_class: 'plastic',
    confidence: 0.74,
    created_at: '2026-12-01T07:30:00Z',
  },
  {
    id: '3',
    predicted_class: 'organic',
    final_class: 'organic',
    confidence: 0.88,
    created_at: '2026-11-30T15:00:00Z',
  },
];

describe('history utilities', () => {
  it('filters items by final_class and supports "all"', () => {
    expect(filterHistoryItems(SAMPLE_ITEMS, 'all')).toHaveLength(3);
    expect(filterHistoryItems(SAMPLE_ITEMS, 'plastic')).toHaveLength(2);
    expect(filterHistoryItems(SAMPLE_ITEMS, 'metal')).toHaveLength(0);
  });

  it('summarizes totals, corrections, and top waste class', () => {
    expect(summarizeHistory(SAMPLE_ITEMS)).toEqual({
      totalScans: 3,
      correctedCount: 1,
      topClass: 'plastic',
    });
    expect(summarizeHistory([])).toEqual({
      totalScans: 0,
      correctedCount: 0,
      topClass: null,
    });
  });

  it('formats valid ISO dates and returns raw string for invalid dates', () => {
    expect(formatHistoryDate('2026-12-01T08:00:00Z')).not.toBe('2026-12-01T08:00:00Z');
    expect(formatHistoryDate('not-a-date')).toBe('not-a-date');
  });
});
