export interface NavLinkItem {
  href: string;
  label: string;
  iconName: 'scan' | 'map' | 'history' | 'trophy' | 'info';
}

export const TOP_NAV_LINKS: NavLinkItem[] = [
  { href: '/scan', label: 'Scan', iconName: 'scan' },
  { href: '/map', label: 'Peta', iconName: 'map' },
  { href: '/history', label: 'Riwayat', iconName: 'history' },
  { href: '/leaderboard', label: 'Peringkat', iconName: 'trophy' },
  { href: '/tentang', label: 'Tentang', iconName: 'info' },
];

export const BOTTOM_NAV_LINKS: NavLinkItem[] = [
  { href: '/scan', label: 'Scan', iconName: 'scan' },
  { href: '/map', label: 'Peta', iconName: 'map' },
  { href: '/history', label: 'Riwayat', iconName: 'history' },
  { href: '/leaderboard', label: 'Peringkat', iconName: 'trophy' },
];
