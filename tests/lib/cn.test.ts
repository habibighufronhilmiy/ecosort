import { describe, expect, it } from 'vitest';
import { cn } from '../../src/lib/cn';

describe('cn', () => {
  it('joins truthy class names and omits falsy values', () => {
    expect(cn('px-4', false, undefined, null, 'py-2', 'rounded-xl')).toBe('px-4 py-2 rounded-xl');
  });

  it('returns empty string when all inputs are falsy', () => {
    expect(cn(false, undefined, null)).toBe('');
  });
});
