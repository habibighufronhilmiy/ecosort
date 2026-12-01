import { describe, expect, it } from 'vitest';
import { HistoryListResponseSchema } from '../../../src/features/history/schemas';

describe('HistoryListResponseSchema', () => {
  it('coerces numeric confidence strings and validates items', () => {
    const parsed = HistoryListResponseSchema.parse({
      items: [
        {
          id: 'scan-1',
          predicted_class: 'glass',
          final_class: 'glass',
          confidence: '0.95',
          created_at: '2026-12-01T08:00:00Z',
        },
      ],
    });
    expect(parsed.items[0].confidence).toBe(0.95);
  });

  it('rejects out-of-range confidence values', () => {
    const res = HistoryListResponseSchema.safeParse({
      items: [
        {
          id: 'scan-2',
          predicted_class: 'metal',
          final_class: 'metal',
          confidence: 1.5,
          created_at: '2026-12-01T08:00:00Z',
        },
      ],
    });
    expect(res.success).toBe(false);
  });
});
