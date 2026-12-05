import { describe, expect, it } from 'vitest';
import {
  ApiErrorSchema,
  ClassifyResponseSchema,
  CorrectScanResponseSchema,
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
    expect(parsed.saved).toBe(false);
    expect(parsed.points_awarded).toBe(0);
  });

  it('accepts the explicit unknown class', () => {
    const parsed = ClassifyResponseSchema.parse({
      predicted_class: 'unknown',
      confidence: 0,
      advice: 'Tidak dapat dikenali.',
      disposal: 'Foto ulang.',
      source: 'fallback',
    });
    expect(parsed.predicted_class).toBe('unknown');
  });

  it('accepts remaining_scans including zero and null', () => {
    expect(
      ClassifyResponseSchema.parse({
        predicted_class: 'paper',
        confidence: 0.9,
        advice: 'Lipat kardus sebelum disetor.',
        disposal: 'Kumpulkan di tempat sampah kertas.',
        remaining_scans: 0,
      }).remaining_scans
    ).toBe(0);

    expect(
      ClassifyResponseSchema.parse({
        predicted_class: 'paper',
        confidence: 0.9,
        advice: 'Lipat kardus sebelum disetor.',
        disposal: 'Kumpulkan di tempat sampah kertas.',
        remaining_scans: null,
      }).remaining_scans
    ).toBeNull();
  });

  it('validates correction responses', () => {
    expect(CorrectScanResponseSchema.safeParse({ id: 'abc', corrected: true }).success).toBe(true);
  });

  it('validates standard API error envelope', () => {
    const res = ApiErrorSchema.safeParse({
      error: { code: 'RATE_LIMITED', message: 'Terlalu banyak permintaan.' },
    });
    expect(res.success).toBe(true);
  });
});