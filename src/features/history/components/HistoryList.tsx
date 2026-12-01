'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { AlertCircle, Camera, Clock, History, Loader2, RefreshCw } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MotionCard, MotionReveal } from '@/components/ui/motion-primitives';
import { cn } from '@/lib/cn';
import { getWasteClassMeta, WASTE_CLASS_META, WASTE_CLASS_VALUES } from '@/lib/waste-classes';
import { fetchScanHistory } from '@/features/history/history-api';
import {
  filterHistoryItems,
  formatHistoryDate,
  summarizeHistory,
} from '@/features/history/history-utils';
import type { HistoryScanItem } from '@/features/history/types';

/** Interactive scan history view with loading, empty, error, filter, and summary states. */
export function HistoryList() {
  const [items, setItems] = useState<HistoryScanItem[]>([]);
  const [requiresAuthConfig, setRequiresAuthConfig] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [filterClass, setFilterClass] = useState<string>('all');

  const [reloadNonce, setReloadNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;

    fetchScanHistory()
      .then((result) => {
        if (cancelled) return;
        setItems(result.items);
        setRequiresAuthConfig(result.requiresAuthConfig);
        setErrorMessage(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Gagal memuat riwayat scan.';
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

  const summary = useMemo(() => summarizeHistory(items), [items]);
  const filteredItems = useMemo(
    () => filterHistoryItems(items, filterClass),
    [items, filterClass]
  );

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-outline-variant bg-surface-lowest py-16 text-center shadow-sm">
        <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
        <p className="text-sm font-medium text-on-surface-variant">Memuat riwayat scan...</p>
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
              <History className="h-7 w-7" aria-hidden="true" />
            </span>
            <div className="max-w-sm space-y-1.5">
              <h2 className="font-display text-xl font-semibold text-on-surface">
                Belum ada riwayat scan. Yuk mulai scan!
              </h2>
              <p className="text-sm text-on-surface-variant">
                Setiap foto sampah yang kamu klasifikasi akan tercatat di sini beserta poin
                kontribusinya.
              </p>
              {requiresAuthConfig ? (
                <p className="pt-2 text-xs text-on-surface-variant">
                  Catatan: sesi anonim Supabase belum aktif di lingkungan lokal ini.
                </p>
              ) : null}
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

  const topMeta = summary.topClass ? getWasteClassMeta(summary.topClass) : null;

  return (
    <div className="space-y-6">
      {/* Summary Strip */}
      <dl className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4 shadow-sm">
          <dt className="font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
            Total Scan
          </dt>
          <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-on-surface">
            {summary.totalScans}
          </dd>
        </div>
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4 shadow-sm">
          <dt className="font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
            Kategori Terbanyak
          </dt>
          <dd className="mt-1 font-display text-2xl font-semibold text-primary">
            {topMeta ? topMeta.label : '—'}
          </dd>
        </div>
        <div className="rounded-xl border border-outline-variant bg-surface-lowest p-4 shadow-sm">
          <dt className="font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
            Koreksi Pengguna
          </dt>
          <dd className="mt-1 font-display text-2xl font-semibold tabular-nums text-on-surface">
            {summary.correctedCount}
          </dd>
        </div>
      </dl>

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter kategori">
        <button
          type="button"
          onClick={() => setFilterClass('all')}
          className={cn(
            'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
            filterClass === 'all'
              ? 'border-primary bg-primary text-on-primary'
              : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
          )}
        >
          Semua ({items.length})
        </button>
        {WASTE_CLASS_VALUES.map((value) => {
          const meta = WASTE_CLASS_META[value];
          const isActive = filterClass === value;
          return (
            <button
              key={value}
              type="button"
              onClick={() => setFilterClass(value)}
              className={cn(
                'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                isActive
                  ? 'border-primary bg-secondary-container text-primary'
                  : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
              )}
            >
              {meta.label}
            </button>
          );
        })}
      </div>

      {/* History List */}
      {filteredItems.length === 0 ? (
        <Card>
          <CardContent className="py-10 text-center text-sm text-on-surface-variant">
            Tidak ada riwayat scan untuk kategori ini.
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-3">
          {filteredItems.map((item, idx) => {
            const meta = getWasteClassMeta(item.final_class);
            const isCorrected = item.predicted_class !== item.final_class;
            const confidencePct = Math.round(item.confidence * 100);

            return (
              <MotionCard
                key={item.id}
                delay={Math.min(idx * 0.04, 0.24)}
                aboveFold={idx < 4}
                className="flex flex-col justify-between gap-3 p-4 sm:flex-row sm:items-center sm:p-5"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={meta.badgeVariant}>{meta.label}</Badge>
                    {isCorrected ? <Badge variant="warning">Dikoreksi</Badge> : null}
                    <span className="font-mono text-xs tabular-nums text-on-surface-variant">
                      {item.confidence > 0 ? `${confidencePct}% akurat` : 'Cek manual'}
                    </span>
                  </div>
                  <p className="text-sm font-medium text-on-surface">{meta.shortHint}</p>
                  {isCorrected ? (
                    <p className="text-xs text-on-surface-variant">
                      Prediksi awal: {getWasteClassMeta(item.predicted_class).label}
                    </p>
                  ) : null}
                </div>

                <div className="flex items-center gap-1.5 text-xs text-on-surface-variant sm:shrink-0">
                  <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                  <time dateTime={item.created_at}>{formatHistoryDate(item.created_at)}</time>
                </div>
              </MotionCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
