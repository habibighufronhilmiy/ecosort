import { describe, expect, it } from 'vitest';
import { BOTTOM_NAV_LINKS, TOP_NAV_LINKS } from '../../../src/components/layout/nav-items';

describe('navigation configuration', () => {
  it('exposes the four required mobile bottom navigation tabs', () => {
    expect(BOTTOM_NAV_LINKS.map((item) => item.href)).toEqual([
      '/scan',
      '/map',
      '/history',
      '/leaderboard',
    ]);
  });

  it('includes /tentang in desktop top navigation', () => {
    expect(TOP_NAV_LINKS.some((item) => item.href === '/tentang')).toBe(true);
  });
});
