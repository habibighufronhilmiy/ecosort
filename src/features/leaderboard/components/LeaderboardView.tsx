'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Award,
  Camera,
  Loader2,
  Medal,
  PartyPopper,
  RefreshCw,
  Trophy,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { ConfettiBurst, launchCelebrationConfetti } from '@/components/ui/confetti-burst';
import { MotionCard, MotionReveal } from '@/components/ui/motion-primitives';
import { playCelebrationSound, setUiSoundMuted } from '@/lib/ui-sound';
import { cn } from '@/lib/cn';
import { fetchLeaderboard } from '@/features/leaderboard/leaderboard-api';
import { rankLeaderboardEntries } from '@/features/leaderboard/leaderboard-utils';
import type { LeaderboardEntry } from '@/features/leaderboard/types';

const PODIUM_BADGES: Record<number, { label: string; variant: 'warning' | 'neutral' | 'default' }> = {
  1: { label: 'Juara 1', variant: 'warning' },
  2: { label: 'Juara 2', variant: 'neutral' },
  3: { label: 'Juara 3', variant: 'default' },
};

/** Top 10 contributor leaderboard view with podium highlight, loading, empty, and error states. */
export function LeaderboardView() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [currentUserId, setCurrentUserId] = useState<string | null>(null);
  const [isPreviewFallback, setIsPreviewFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);

  useEffect(() => {
    let cancelled = false;

    fetchLeaderboard()
      .then((result) => {
        if (cancelled) return;
        setEntries(result.items);
        setCurrentUserId(result.currentUserId);
        setIsPreviewFallback(result.isPreviewFallback);
        setErrorMessage(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Gagal memuat papan peringkat.';
        setErrorMessage(message);
      })
      .finally(() => {
        if (!cancelled) {
          setIsLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [reloadNonce]);

  const handleRetry = useCallback(() => {
    setIsLoading(true);
    setErrorMessage(null);
    setReloadNonce((n) => n + 1);
  }, []);

  const rankedEntries = useMemo(() => rankLeaderboardEntries(entries, 10), [entries]);
  const topThree = useMemo(() => rankedEntries.slice(0, 3), [rankedEntries]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-outline-variant bg-surface-lowest py-16 text-center shadow-sm">
        <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
        <p className="text-sm font-medium text-on-surface-variant">Memuat papan peringkat...</p>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <Card>
        <CardContent className="flex flex-col items-center gap-4 py-12 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-error-container text-on-error-container">
            <AlertCircle className="h-6 w-6" aria-hidden="true" />
          </span>
          <div className="space-y-1">
            <p className="text-base font-semibold text-on-surface">Gagal memuat peringkat</p>
            <p className="text-sm text-on-surface-variant">{errorMessage}</p>
          </div>
          <Button variant="outline" size="md" onClick={handleRetry}>
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            <span>Coba Lagi</span>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (rankedEntries.length === 0) {
    return (
      <MotionReveal aboveFold>
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-container text-primary">
              <Trophy className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="max-w-sm space-y-1.5">
              <h2 className="font-display text-xl font-semibold text-on-surface">
                Belum ada kontributor tercatat
              </h2>
              <p className="text-sm text-on-surface-variant">
                Mulai scan sampahmu untuk mengumpulkan poin dan menempati peringkat teratas!
              </p>
            </div>
            <Link href="/scan" className={buttonVariants({ variant: 'primary', size: 'md' })}>
              <Camera className="h-4 w-4" aria-hidden="true" />
              <span>Mulai Scan</span>
            </Link>
          </CardContent>
        </Card>
      </MotionReveal>
    );
  }

  return (
    <div className="space-y-6">
      <ConfettiBurst
        active={!isLoading && !errorMessage && rankedEntries.length > 0}
        targetPath="/leaderboard"
        soundEnabled={soundEnabled}
      />

      <div className="flex flex-wrap items-center justify-between gap-2">
        {isPreviewFallback ? (
          <p className="flex-1 rounded-xl border border-outline-variant bg-surface-low px-4 py-2.5 text-xs text-on-surface-variant">
            Mode pratinjau lokal: menampilkan data peringkat contoh karena Supabase belum
            dikonfigurasi.
          </p>
        ) : (
          <span />
        )}

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            data-no-tap-sound
            onClick={() => {
              if (soundEnabled) {
                void playCelebrationSound();
              }
              launchCelebrationConfetti();
            }}
            className="rounded-full"
          >
            <PartyPopper className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Rayakan</span>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() =>
              setSoundEnabled((prev) => {
                const next = !prev;
                setUiSoundMuted(!next);
                return next;
              })
            }
            aria-label={soundEnabled ? 'Matikan suara selebrasi' : 'Nyalakan suara selebrasi'}
            title={soundEnabled ? 'Suara aktif' : 'Suara dimatikan'}
            className="rounded-full border border-outline-variant bg-surface-lowest"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 text-primary" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4 text-on-surface-variant" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Top 3 Podium */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {topThree.map((entry, idx) => {
          const isMe = currentUserId !== null && entry.id === currentUserId;
          const podium = PODIUM_BADGES[entry.rank];
          return (
            <MotionCard
              key={entry.id}
              aboveFold
              delay={idx * 0.06}
              className={cn(
                'flex flex-col justify-between gap-4 p-5',
                entry.rank === 1 && 'border-primary bg-secondary-container/25',
                isMe && 'ring-2 ring-primary/40'
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <Badge variant={podium?.variant ?? 'neutral'}>{podium?.label}</Badge>
                {entry.rank === 1 ? (
                  <Trophy className="h-5 w-5 text-primary" aria-hidden="true" />
                ) : (
                  <Medal className="h-5 w-5 text-on-surface-variant" aria-hidden="true" />
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-base font-semibold text-on-surface">{entry.displayName}</p>
                  {isMe ? <Badge variant="default">Kamu</Badge> : null}
                </div>
                <p className="mt-1 font-display text-2xl font-semibold tabular-nums text-primary">
                  {entry.points} <span className="font-sans text-xs font-medium">poin</span>
                </p>
              </div>
            </MotionCard>
          );
        })}
      </div>

      {/* Full Top 10 List */}
      <div className="space-y-3">
        <h2 className="font-mono text-xs font-medium uppercase tracking-wider text-on-surface-variant">
          Top {rankedEntries.length} Kontributor
        </h2>

        <div className="grid grid-cols-1 gap-2.5">
          {rankedEntries.map((entry, idx) => {
            const isMe = currentUserId !== null && entry.id === currentUserId;
            return (
              <MotionCard
                key={entry.id}
                aboveFold={idx < 5}
                delay={Math.min(idx * 0.03, 0.2)}
                className={cn(
                  'flex items-center justify-between gap-4 px-4 py-3.5 sm:px-5',
                  isMe ? 'border-primary bg-secondary-container/30' : 'hover:bg-surface-low'
                )}
              >
                <div className="flex items-center gap-3.5">
                  <span
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold tabular-nums',
                      entry.rank <= 3
                        ? 'bg-primary text-on-primary'
                        : 'border border-outline-variant bg-surface-low text-on-surface-variant'
                    )}
                  >
                    #{entry.rank}
                  </span>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-on-surface sm:text-base">
                      {entry.displayName}
                    </span>
                    {isMe ? <Badge variant="default">Kamu</Badge> : null}
                  </div>
                </div>

                <div className="flex items-center gap-1.5 font-mono text-sm font-semibold tabular-nums text-primary">
                  <Award className="h-4 w-4" aria-hidden="true" />
                  <span>{entry.points} poin</span>
                </div>
              </MotionCard>
            );
          })}
        </div>
      </div>
    </div>
  );
}
