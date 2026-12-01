import { describe, expect, it } from 'vitest';
import {
  ApiErrorSchema,
  ClassifyResponseSchema,
  CorrectScanResponseSchema,
  SaveScanResponseSchema,
} from '../../../src/features/scan/schemas';

describe('scan API response schemas', () => {
  it('validates classify responses and defaults missing source to fallback', () => {
    const parsed = ClassifyResponseSchema.parse({
      predicted_class: 'plastic',
      confidence: 0.91,
      advice: 'Bilas botol plastik sebelum dibuang.',
      disposal: 'Masukkan ke tempat sampah plastik.',
    });
    expect(parsed.source).toBe('fallback');
  });

  it('validates save and correction responses', () => {
    expect(SaveScanResponseSchema.safeParse({ id: 'abc', points_awarded: 10 }).success).toBe(true);
    expect(CorrectScanResponseSchema.safeParse({ id: 'abc', corrected: true }).success).toBe(true);
  });

  it('validates standard API error envelope', () => {
    const res = ApiErrorSchema.safeParse({
      error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan.' },
    });
    expect(res.success).toBe(true);
  });
});
