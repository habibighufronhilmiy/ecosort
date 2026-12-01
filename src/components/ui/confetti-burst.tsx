'use client';

import { useCallback, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import confetti from 'canvas-confetti';
import { playCelebrationSound } from '@/lib/ui-sound';

const CELEBRATION_COLORS = [
  '#16a34a',
  '#22c55e',
  '#f59e0b',
  '#0ea5e9',
  '#ec4899',
  '#8b5cf6',
];

export interface ConfettiBurstProps {
  active: boolean;
  targetPath?: string;
  soundEnabled?: boolean;
}

/** Launch side-cannon confetti particles without blocking reduced-motion users. */
export function launchCelebrationConfetti(): void {
  void confetti({
    particleCount: 55,
    angle: 60,
    spread: 65,
    origin: { x: 0.05, y: 0.72 },
    colors: CELEBRATION_COLORS,
    disableForReducedMotion: true,
    zIndex: 60,
    ticks: 240,
    gravity: 0.85,
  });
  void confetti({
    particleCount: 55,
    angle: 120,
    spread: 65,
    origin: { x: 0.95, y: 0.72 },
    colors: CELEBRATION_COLORS,
    disableForReducedMotion: true,
    zIndex: 60,
    ticks: 240,
    gravity: 0.85,
  });
  window.setTimeout(() => {
    void confetti({
      particleCount: 65,
      spread: 90,
      startVelocity: 40,
      origin: { x: 0.5, y: 0.55 },
      colors: CELEBRATION_COLORS,
      disableForReducedMotion: true,
      zIndex: 60,
      ticks: 260,
      gravity: 0.8,
    });
  }, 220);
}

/** Triggers confetti and cute sound on every visit to targetPath (survives router caching and Strict Mode). */
export function ConfettiBurst({
  active,
  targetPath = '/leaderboard',
  soundEnabled = true,
}: ConfettiBurstProps) {
  const pathname = usePathname();
  const hasFiredThisVisitRef = useRef(false);

  const fireOnceForVisit = useCallback(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (soundEnabled && !prefersReducedMotion) {
      void playCelebrationSound();
    }
    launchCelebrationConfetti();
  }, [soundEnabled]);

  useEffect(() => {
    if (pathname !== targetPath) {
      hasFiredThisVisitRef.current = false;
      return;
    }
    if (!active || hasFiredThisVisitRef.current) return;

    let cancelled = false;
    const timerId = window.setTimeout(() => {
      if (cancelled || hasFiredThisVisitRef.current) return;
      hasFiredThisVisitRef.current = true;
      fireOnceForVisit();
    }, 60);

    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, [active, pathname, targetPath, fireOnceForVisit]);

  useEffect(() => {
    return () => {
      hasFiredThisVisitRef.current = false;
      confetti.reset();
    };
  }, []);

  return null;
}
