'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Camera, History, Info, MapPin, Trophy } from 'lucide-react';
import { motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { BOTTOM_NAV_LINKS, type NavLinkItem } from '@/components/layout/nav-items';

const ICONS: Record<NavLinkItem['iconName'], typeof Camera> = {
  scan: Camera,
  map: MapPin,
  history: History,
  trophy: Trophy,
  info: Info,
};

/** Fixed mobile bottom tab bar with frosted glass and sliding active indicator. */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navigasi mobile"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-outline-variant/60 bg-surface-lowest/70 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_24px_rgba(0,53,31,0.06)] backdrop-blur-xl backdrop-saturate-150 md:hidden"
    >
      <ul className="mx-auto grid max-w-md grid-cols-4 gap-1 px-2 py-1.5">
        {BOTTOM_NAV_LINKS.map((item) => {
          const Icon = ICONS[item.iconName];
          const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'relative flex min-h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-2 py-1.5 text-xs font-medium transition-colors duration-150',
                  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-1',
                  isActive ? 'font-semibold text-primary' : 'text-on-surface-variant hover:text-primary'
                )}
              >
                {isActive ? (
                  <motion.span
                    layoutId="bottom-nav-active-pill"
                    transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
                    className="absolute inset-0 -z-10 rounded-xl bg-secondary-container/80"
                  />
                ) : null}
                <Icon className="h-5 w-5" aria-hidden="true" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
