'use client';

import type { ReactNode } from 'react';
import { MotionConfig, motion, type HTMLMotionProps } from 'motion/react';
import { cn } from '@/lib/cn';

const SURFACE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Global Motion configuration respecting user reduced-motion preferences. */
export function MotionProvider({ children }: { children: ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}

export interface MotionRevealProps extends HTMLMotionProps<'div'> {
  children: ReactNode;
  delay?: number;
  aboveFold?: boolean;
  hoverLift?: boolean;
}

/** Gentle entrance reveal container with optional subtle hover lift. */
export function MotionReveal({
  children,
  className,
  delay = 0,
  aboveFold = false,
  hoverLift = false,
  ...props
}: MotionRevealProps) {
  const target = { opacity: 1, y: 0 };

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={aboveFold ? target : undefined}
      whileInView={aboveFold ? undefined : target}
      viewport={aboveFold ? undefined : { once: true, amount: 0.15 }}
      whileHover={hoverLift ? { y: -3, transition: { duration: 0.28, ease: SURFACE_EASE } } : undefined}
      transition={{
        duration: 0.6,
        delay,
        ease: SURFACE_EASE,
      }}
      className={className}
      {...props}
    >
      {children}
    </motion.div>
  );
}

export interface MotionCardProps extends HTMLMotionProps<'article'> {
  children: ReactNode;
  delay?: number;
  aboveFold?: boolean;
}

/** Animated EcoSort card with calm entrance and smooth hover elevation. */
export function MotionCard({
  children,
  className,
  delay = 0,
  aboveFold = false,
  ...props
}: MotionCardProps) {
  const target = { opacity: 1, y: 0 };

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      animate={aboveFold ? target : undefined}
      whileInView={aboveFold ? undefined : target}
      viewport={aboveFold ? undefined : { once: true, amount: 0.15 }}
      whileHover={{
        y: -2,
        transition: { duration: 0.28, ease: SURFACE_EASE },
      }}
      transition={{
        duration: 0.55,
        delay,
        ease: SURFACE_EASE,
      }}
      className={cn(
        'rounded-2xl border border-outline-variant transition-colors duration-200',
        'bg-surface-lowest shadow-sm',
        className
      )}
      {...props}
    >
      {children}
    </motion.article>
  );
}
