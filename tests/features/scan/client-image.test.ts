import { describe, expect, it } from 'vitest';
import { computeResizedDimensions } from '../../../src/features/scan/client-image';

describe('computeResizedDimensions', () => {
  it('scales landscape images down proportionally to 512px max width', () => {
    expect(computeResizedDimensions(1024, 512, 512)).toEqual({ width: 512, height: 256 });
  });

  it('scales portrait images down proportionally to 512px max height', () => {
    expect(computeResizedDimensions(600, 1200, 512)).toEqual({ width: 256, height: 512 });
  });

  it('preserves dimensions when already within max bounds', () => {
    expect(computeResizedDimensions(320, 240, 512)).toEqual({ width: 320, height: 240 });
  });

  it('falls back safely when dimensions are zero or negative', () => {
    expect(computeResizedDimensions(0, 400, 512)).toEqual({ width: 512, height: 512 });
  });
});
