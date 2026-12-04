import { describe, expect, it } from 'vitest';
import { BOTTOM_NAV_LINKS, TOP_NAV_LINKS } from '../../../src/components/layout/nav-items';

describe('navigation configuration', () => {
  it('exposes the five mobile bottom navigation tabs including /artikel', () => {
    expect(BOTTOM_NAV_LINKS.map((item) => item.href)).toEqual([
      '/scan',
      '/map',
      '/history',
      '/leaderboard',
      '/artikel',
    ]);
  });

  it('includes /tukar-poin, /artikel, and /tentang in desktop top navigation', () => {
    expect(TOP_NAV_LINKS.some((item) => item.href === '/tukar-poin')).toBe(true);
    expect(TOP_NAV_LINKS.some((item) => item.href === '/artikel')).toBe(true);
    expect(TOP_NAV_LINKS.some((item) => item.href === '/tentang')).toBe(true);
  });
});
