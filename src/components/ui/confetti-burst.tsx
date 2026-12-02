'use client';

import { useCallback, useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import confetti from 'canvas-confetti';

const CELEBRATION_COLORS = ['#a3e635', '#ffffff', '#c26a4a', '#1b5e3f'];

export interface ConfettiBurstProps {
  active: boolean;
  targetPath?: string;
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

/** Triggers confetti on every visit to targetPath (survives router caching and Strict Mode). */
export function ConfettiBurst({
  active,
  targetPath = '/leaderboard',
}: ConfettiBurstProps) {
  const pathname = usePathname();
  const hasFiredThisVisitRef = useRef(false);

  const fireOnceForVisit = useCallback(() => {
    launchCelebrationConfetti();
  }, []);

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
