'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Leaf, ScanLine } from 'lucide-react';
import { cn } from '@/lib/cn';
import { buttonVariants } from '@/components/ui/button';
import { TOP_NAV_LINKS } from '@/components/layout/nav-items';

/** Sticky editorial header with a quiet CTA. */
export function TopNav() {
  const pathname = usePathname();

  return (
    <header className="sticky top-3 z-40 px-3 sm:px-6 lg:px-8">
      <div className="mx-auto flex h-14 w-full max-w-[1200px] items-center justify-between gap-4 rounded-full border border-outline-variant bg-surface-lowest px-3 sm:px-4">
        <Link
          href="/"
          aria-label="Beranda EcoSort AI"
          className="group inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-on-primary transition-colors duration-150 group-hover:bg-primary-container">
            <Leaf className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="whitespace-nowrap text-base font-semibold tracking-tight">
            EcoSort <span className="text-primary">AI</span>
          </span>
        </Link>

        <nav aria-label="Navigasi utama" className="hidden items-center gap-1 md:flex">
          {TOP_NAV_LINKS.map((item) => {
            const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center whitespace-nowrap rounded-lg px-2.5 text-sm font-medium transition-colors duration-150 lg:px-3.5',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                  isActive
                    ? 'bg-secondary-container text-on-secondary-container'
                    : 'text-on-surface-variant hover:bg-surface-low hover:text-on-surface'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <Link
          href="/scan"
          className={buttonVariants({
            variant: 'primary',
            size: 'sm',
            className: 'hidden sm:inline-flex',
          })}
        >
          <ScanLine className="h-4 w-4" aria-hidden="true" />
          <span>Mulai Scan</span>
        </Link>
      </div>
    </header>
  );
}