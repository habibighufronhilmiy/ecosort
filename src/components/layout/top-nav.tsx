'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Leaf } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { cn } from '@/lib/cn';
import { TOP_NAV_LINKS } from '@/components/layout/nav-items';

const NAV_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];
const COMPACT_SCROLL_THRESHOLD = 48;
const SCROLL_DELTA_THRESHOLD = 6;

/** Sticky floating-pill header that compacts to logo-only on scroll down and expands on scroll up or logo click. */
export function TopNav() {
  const pathname = usePathname();
  const [isCompact, setIsCompact] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    lastScrollY.current = window.scrollY;

    const handleScroll = () => {
      const currentY = window.scrollY;
      const delta = currentY - lastScrollY.current;

      if (currentY <= COMPACT_SCROLL_THRESHOLD) {
        setIsCompact(false);
        lastScrollY.current = currentY;
        return;
      }

      if (Math.abs(delta) < SCROLL_DELTA_THRESHOLD) {
        return;
      }

      setIsCompact(delta > 0);
      lastScrollY.current = currentY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogoClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (isCompact) {
      event.preventDefault();
      setIsCompact(false);
    }
  };

  return (
    <header className="pointer-events-none sticky top-3 z-40 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto flex max-w-[1160px] justify-center">
        <motion.div
          layout
          transition={{ duration: 0.48, ease: NAV_EASE }}
          className={cn(
            'pointer-events-auto flex h-16 items-center justify-between rounded-full border border-white/70 bg-surface-lowest/60 ring-1 ring-outline-variant/60 shadow-[0_8px_30px_rgba(0,53,31,0.08),inset_0_1px_0_rgba(255,255,255,0.85)] backdrop-blur-xl backdrop-saturate-150',
            isCompact ? 'w-fit gap-0 px-3' : 'w-fit gap-4 px-3 md:w-full md:px-4'
          )}
        >
          <Link
            href="/"
            onClick={handleLogoClick}
            aria-label={isCompact ? 'Tampilkan kembali navigasi EcoSort AI' : 'Beranda EcoSort AI'}
            aria-expanded={!isCompact}
            className="group inline-flex min-h-11 shrink-0 items-center gap-2.5 rounded-full px-2 font-semibold text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-primary text-on-primary transition-colors duration-150 group-hover:bg-primary-container">
              <Leaf className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="whitespace-nowrap text-base font-semibold tracking-tight">
              EcoSort <span className="text-eco-accent">AI</span>
            </span>
          </Link>

          <AnimatePresence initial={false}>
            {!isCompact ? (
              <motion.nav
                key="top-nav-links"
                aria-label="Navigasi utama"
                initial={{ opacity: 0, scale: 0.96 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.96 }}
                transition={{ duration: 0.38, ease: NAV_EASE }}
                className="hidden items-center gap-1 md:flex"
              >
                {TOP_NAV_LINKS.map((item) => {
                  const isActive = pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      aria-current={isActive ? 'page' : undefined}
                      className={cn(
                        'relative inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold transition-colors duration-150',
                        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
                        isActive ? 'text-primary' : 'text-on-surface-variant hover:text-primary'
                      )}
                    >
                      {isActive ? (
                        <motion.span
                          layoutId="top-nav-active-pill"
                          transition={{ duration: 0.4, ease: NAV_EASE }}
                          className="absolute inset-0 -z-10 rounded-full bg-secondary-container"
                        />
                      ) : null}
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </motion.nav>
            ) : null}
          </AnimatePresence>
        </motion.div>
      </div>
    </header>
  );
}
