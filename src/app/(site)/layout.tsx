import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'EcoSort AI',
  description: 'Klasifikasi sampah otomatis dengan AI.',
};

const NAV_LINKS = [
  { href: '/scan', label: 'Scan' },
  { href: '/artikel', label: 'Artikel' },
  { href: '/map', label: 'Peta' },
  { href: '/history', label: 'Riwayat' },
  { href: '/leaderboard', label: 'Peringkat' },
];

/**
 * Layout for the user-facing site.
 *
 * Deliberately self-contained: src/components/layout/* arrives with the UI PR,
 * and this branch must build against dev on its own. Once that lands, swap this
 * shell for the shared TopNav/Footer without touching the pages below.
 */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-white text-neutral-900">
      <header className="border-b border-neutral-200">
        <nav
          aria-label="Navigasi utama"
          className="mx-auto flex w-full max-w-5xl items-center gap-6 px-4 py-3 sm:px-6"
        >
          <Link href="/" className="text-base font-semibold tracking-tight text-green-700">
            EcoSort AI
          </Link>
          <ul className="flex flex-wrap items-center gap-4 text-sm">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-neutral-600 underline-offset-4 hover:text-green-700 hover:underline"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <div className="flex-1">{children}</div>

      <footer className="border-t border-neutral-200">
        <div className="mx-auto w-full max-w-5xl px-4 py-6 text-sm text-neutral-500 sm:px-6">
          EcoSort AI - IT Competition 2026. Data peta dari OpenStreetMap.
        </div>
      </footer>
    </div>
  );
}