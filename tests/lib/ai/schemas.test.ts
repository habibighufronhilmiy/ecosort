import { describe, it, expect } from 'vitest';
import { ClassificationSchema } from '../../../src/lib/ai/schemas';

describe('ClassificationSchema', () => {
  it('accepts valid classification', () => {
    const result = ClassificationSchema.safeParse({
      predicted_class: 'plastic',
      confidence: 0.9,
      advice: 'Buang ke tempat sampah plastik.',
      disposal: 'Tempat sampah plastik',
    });
    expect(result.success).toBe(true);
  });

  it('rejects invalid class', () => {
    const result = ClassificationSchema.safeParse({
      predicted_class: 'foo',
      confidence: 0.9,
      advice: 'x',
      disposal: 'y',
    });
    expect(result.success).toBe(false);
  });
});