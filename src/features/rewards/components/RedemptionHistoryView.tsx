'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Check,
  Clock,
  Copy,
  Gift,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MotionCard, MotionReveal } from '@/components/ui/motion-primitives';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import {
  filterRedemptionsByStatus,
  formatRedemptionDate,
  getRedemptionStatusMeta,
  getRewardKindMeta,
} from '@/features/rewards/reward-utils';
import { fetchMyRedemptions } from '@/features/rewards/rewards-api';
import type { RedemptionStatus, UserRedemptionItem } from '@/features/rewards/types';

const STATUS_TABS: { value: 'all' | RedemptionStatus; label: string }[] = [
  { value: 'all', label: 'Semua' },
  { value: 'pending', label: 'Menunggu' },
  { value: 'fulfilled', label: 'Selesai' },
  { value: 'cancelled', label: 'Dibatalkan' },
];

/** Displays the current anonymous user's reward redemption history and redeem codes. */
export function RedemptionHistoryView() {
  const { showToast } = useToast();

  const [items, setItems] = useState<UserRedemptionItem[]>([]);
  const [hasActiveSession, setHasActiveSession] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | RedemptionStatus>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchMyRedemptions()
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setHasActiveSession(result.hasActiveSession);
        setErrorMessage(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Gagal memuat riwayat penukaran.';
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

  const filteredItems = useMemo(
    () => filterRedemptionsByStatus(items, statusFilter),
    [items, statusFilter]
  );

  const handleCopyCode = async (item: UserRedemptionItem) => {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopiedId(item.id);
      showToast({ title: 'Kode redeem disalin', variant: 'success' });
    } catch {
      showToast({
        title: 'Tidak dapat menyalin otomatis',
        description: `Salin manual kode: ${item.code}`,
        variant: 'info',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-outline-variant bg-surface-lowest py-16 text-center shadow-sm">
        <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
        <p className="text-sm font-medium text-on-surface-variant">Memuat riwayat penukaran...</p>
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
            <p className="text-base font-semibold text-on-surface">Gagal memuat riwayat</p>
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

  if (items.length === 0) {
    return (
      <MotionReveal aboveFold>
        <Card>
          <CardContent className="flex flex-col items-center gap-4 py-14 text-center">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-secondary-container text-primary">
              <Gift className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="max-w-sm space-y-1.5">
              <h2 className="font-display text-xl font-semibold text-on-surface">
                Belum ada riwayat penukaran poin
              </h2>
              <p className="text-sm text-on-surface-variant">
                {hasActiveSession
                  ? 'Pilih hadiah di katalog Tukar Poin. Setiap penukaran akan menghasilkan kode unik yang tersimpan di sini.'
                  : 'Riwayat penukaran akan muncul di sini setelah perangkat terhubung dan menukar poin.'}
              </p>
            </div>
            <Link href="/tukar-poin" className={buttonVariants({ variant: 'primary', size: 'md' })}>
              <Gift className="h-4 w-4" aria-hidden="true" />
              <span>Lihat Katalog Hadiah</span>
            </Link>
          </CardContent>
        </Card>
      </MotionReveal>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter status penukaran">
        {STATUS_TABS.map((tab) => {
          const isActive = statusFilter === tab.value;
          return (
            <button
              key={tab.value}
              type="button"
              onClick={() => setStatusFilter(tab.value)}
              aria-pressed={isActive}
              className={cn(
                'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                isActive
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredItems.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-on-surface-variant">
            Tidak ada penukaran dengan status ini.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredItems.map((item, idx) => {
            const statusMeta = getRedemptionStatusMeta(item.status);
            const kindMeta = item.rewards ? getRewardKindMeta(item.rewards.kind) : null;
            const isCopied = copiedId === item.id;

            return (
              <MotionCard
                key={item.id}
                aboveFold={idx < 4}
                delay={Math.min(idx * 0.04, 0.2)}
                className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
              >
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={statusMeta.variant}>{statusMeta.label}</Badge>
                    {kindMeta ? <Badge variant={kindMeta.variant}>{kindMeta.label}</Badge> : null}
                    <span className="font-mono text-xs font-semibold tabular-nums text-primary">
                      -{item.cost_points} poin
                    </span>
                  </div>

                  <div>
                    <h2 className="text-base font-semibold text-on-surface">
                      {item.rewards?.name ?? 'Hadiah EcoSort'}
                    </h2>
                    {item.rewards?.partner ? (
                      <p className="text-xs text-on-surface-variant">Mitra: {item.rewards.partner}</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-on-surface-variant">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                    <time dateTime={item.created_at}>{formatRedemptionDate(item.created_at)}</time>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-outline-variant bg-surface-low px-4 py-2.5 sm:shrink-0">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-on-surface-variant">
                      Kode Redeem
                    </p>
                    <p className="font-mono text-base font-bold tracking-wider text-on-surface">
                      {item.code}
                    </p>
                  </div>

                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => void handleCopyCode(item)}
                    aria-label={`Salin kode ${item.code}`}
                  >
                    {isCopied ? (
                      <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{isCopied ? 'Tersalin' : 'Salin'}</span>
                  </Button>
                </div>
              </MotionCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
