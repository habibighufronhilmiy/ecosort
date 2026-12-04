import { describe, expect, it } from 'vitest';
import { validateNickname } from '../../src/lib/nickname';

describe('validateNickname', () => {
  it('accepts a normal nickname and collapses spaces', () => {
    expect(validateNickname('  Habibi   Ghufron  ')).toEqual({
      ok: true,
      nickname: 'Habibi Ghufron',
    });
  });

  it('rejects too short or too long names', () => {
    expect(validateNickname('ab').ok).toBe(false);
    expect(validateNickname('a'.repeat(25)).ok).toBe(false);
  });

  it('rejects symbols and blocked words', () => {
    expect(validateNickname('habibi<script>').ok).toBe(false);
    expect(validateNickname('bangsat 123').ok).toBe(false);
  });
});