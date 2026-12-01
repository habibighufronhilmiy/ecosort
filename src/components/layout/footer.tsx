import Link from 'next/link';
import { Leaf } from 'lucide-react';

/** Editorial site footer with navigation links and project summary. */
export function Footer() {
  return (
    <footer className="border-t border-outline-variant bg-surface-low pb-24 pt-10 md:pb-10">
      <div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 px-4 sm:px-6 md:flex-row md:items-center lg:px-8">
        <div className="flex max-w-md flex-col gap-1.5">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-primary text-on-primary">
              <Leaf className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="text-base font-semibold text-on-surface">
              EcoSort <span className="text-eco-accent">AI</span>
            </span>
          </div>
          <p className="text-xs leading-relaxed text-on-surface-variant">
            Klasifikasi sampah otomatis berbasis AI dengan panduan pemilahan dan peta titik
            pengumpulan daur ulang.
          </p>
        </div>

        <nav aria-label="Tautan footer" className="flex flex-wrap items-center gap-x-6 gap-y-2">
          <Link
            href="/scan"
            className="inline-flex min-h-11 items-center rounded-lg px-1 text-xs font-medium text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Mulai Scan
          </Link>
          <Link
            href="/map"
            className="inline-flex min-h-11 items-center rounded-lg px-1 text-xs font-medium text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Peta Drop Point
          </Link>
          <Link
            href="/leaderboard"
            className="inline-flex min-h-11 items-center rounded-lg px-1 text-xs font-medium text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Peringkat
          </Link>
          <Link
            href="/tentang"
            className="inline-flex min-h-11 items-center rounded-lg px-1 text-xs font-medium text-on-surface-variant transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            Tentang
          </Link>
        </nav>
      </div>
    </footer>
  );
}
