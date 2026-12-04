'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  AlertCircle,
  Award,
  Camera,
  Check,
  CheckCircle2,
  Copy,
  Gift,
  History,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button, buttonVariants } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { MotionCard, MotionReveal } from '@/components/ui/motion-primitives';
import { useToast } from '@/components/ui/toast';
import { cn } from '@/lib/cn';
import { ConfirmRedeemModal } from '@/features/rewards/components/ConfirmRedeemModal';
import {
  applyRedemptionToCatalog,
  getRedeemEligibility,
  getRedemptionStatusMeta,
  getRewardKindMeta,
  REWARD_TERMS,
  type LatestRedemptionBanner,
} from '@/features/rewards/reward-utils';
import { fetchRewardsOverview, redeemRewardById } from '@/features/rewards/rewards-api';
import type { RewardItem } from '@/features/rewards/types';

const KIND_FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'donation', label: 'Donasi' },
  { value: 'merchandise', label: 'Merchandise' },
  { value: 'voucher', label: 'Voucher' },
] as const;

/** Points balance + active rewards catalog with modal confirmation and instant state update. */
export function RewardsCatalogView() {
  const { showToast } = useToast();

  const [rewards, setRewards] = useState<RewardItem[]>([]);
  const [points, setPoints] = useState(0);
  const [hasActiveSession, setHasActiveSession] = useState(false);
  const [isPreviewFallback, setIsPreviewFallback] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadNonce, setReloadNonce] = useState(0);

  const [kindFilter, setKindFilter] = useState<string>('all');
  const [confirmReward, setConfirmReward] = useState<RewardItem | null>(null);
  const [isRedeeming, setIsRedeeming] = useState(false);
  const [latestRedemption, setLatestRedemption] = useState<LatestRedemptionBanner | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetchRewardsOverview()
      .then((result) => {
        if (cancelled) return;
        setRewards(result.rewards);
        setPoints(result.points);
        setHasActiveSession(result.hasActiveSession);
        setIsPreviewFallback(result.isPreviewFallback);
        setErrorMessage(null);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        const message = err instanceof Error ? err.message : 'Gagal memuat katalog hadiah.';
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

  const filteredRewards = useMemo(() => {
    if (kindFilter === 'all') return rewards;
    return rewards.filter((item) => item.kind === kindFilter);
  }, [rewards, kindFilter]);

  const handleConfirmRedeem = async () => {
    if (!confirmReward) return;
    setIsRedeeming(true);
    const targetReward = confirmReward;

    try {
      const redeemed = await redeemRewardById(targetReward.id);
      setPoints((prev) => Math.max(0, prev - redeemed.cost_points));
      setRewards((prev) => applyRedemptionToCatalog(prev, targetReward.id));
      setLatestRedemption({
        ...redeemed,
        rewardName: targetReward.name,
      });
      setCopiedCode(false);
      setConfirmReward(null);
      window.dispatchEvent(new CustomEvent('ecosort:profile-updated'));
      showToast({
        title: 'Penukaran berhasil',
        description: `Kode redeem: ${redeemed.code}`,
        variant: 'success',
      });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Gagal menukar poin.';
      showToast({
        title: 'Penukaran gagal',
        description: message,
        variant: 'error',
      });
      setConfirmReward(null);
      setReloadNonce((n) => n + 1);
    } finally {
      setIsRedeeming(false);
    }
  };

  const handleCopyCode = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(true);
      showToast({ title: 'Kode redeem disalin', variant: 'success' });
    } catch {
      showToast({
        title: 'Tidak dapat menyalin otomatis',
        description: `Salin manual kode: ${code}`,
        variant: 'info',
      });
    }
  };

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 rounded-xl border border-outline-variant bg-surface-lowest py-16 text-center shadow-sm">
        <Loader2 className="h-7 w-7 animate-spin text-primary" aria-hidden="true" />
        <p className="text-sm font-medium text-on-surface-variant">Memuat katalog hadiah...</p>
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
            <p className="text-base font-semibold text-on-surface">Gagal memuat katalog hadiah</p>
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

  return (
    <div className="space-y-6">
      {isPreviewFallback ? (
        <p className="rounded-xl border border-outline-variant bg-surface-low px-4 py-3 text-xs text-on-surface-variant">
          Menampilkan contoh katalog hadiah. Penukaran aktif setelah layanan poin tersedia.
        </p>
      ) : null}

      {/* Balance Strip */}
      <MotionReveal aboveFold>
        <Card className="border-primary/25 bg-secondary-container/25">
          <CardContent className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center sm:p-6">
            <div className="flex items-center gap-4">
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary text-on-primary">
                <Award className="h-6 w-6" aria-hidden="true" />
              </span>
              <div>
                <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
                  Saldo Poin Kamu
                </p>
                <p className="font-display text-3xl font-semibold tabular-nums text-primary">
                  {points}{' '}
                  <span className="font-sans text-sm font-medium text-on-surface-variant">
                    poin
                  </span>
                </p>
                {!hasActiveSession ? (
                  <p className="mt-1 text-xs text-on-surface-variant">
                    Mulai scan sampah agar saldo poin perangkatmu tercatat otomatis.
                  </p>
                ) : null}
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5">
              <Link href="/scan" className={buttonVariants({ variant: 'outline', size: 'sm' })}>
                <Camera className="h-4 w-4 text-primary" aria-hidden="true" />
                <span>Tambah Poin</span>
              </Link>
              <Link
                href="/tukar-poin/riwayat"
                className={buttonVariants({ variant: 'primary', size: 'sm' })}
              >
                <History className="h-4 w-4" aria-hidden="true" />
                <span>Riwayat Penukaran</span>
              </Link>
            </div>
          </CardContent>
        </Card>
      </MotionReveal>

      {/* Immediate Success Banner after Redemption */}
      {latestRedemption ? (
        <MotionReveal aboveFold>
          <Card className="border-primary bg-surface-lowest">
            <CardContent className="space-y-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary-container text-primary">
                    <CheckCircle2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-on-surface">
                      Penukaran {latestRedemption.rewardName} berhasil
                    </p>
                    <p className="text-xs text-on-surface-variant">
                      Simpan atau tunjukkan kode berikut ke admin untuk serah terima hadiah.
                    </p>
                  </div>
                </div>

                <Badge variant={getRedemptionStatusMeta(latestRedemption.status).variant}>
                  {getRedemptionStatusMeta(latestRedemption.status).label}
                </Badge>
              </div>

              <div className="flex flex-col justify-between gap-3 rounded-xl border border-outline-variant bg-surface-low px-4 py-3 sm:flex-row sm:items-center">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                    Kode Redeem
                  </p>
                  <p className="font-mono text-xl font-bold tracking-wider text-primary">
                    {latestRedemption.code}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => void handleCopyCode(latestRedemption.code)}
                  >
                    {copiedCode ? (
                      <Check className="h-4 w-4 text-primary" aria-hidden="true" />
                    ) : (
                      <Copy className="h-4 w-4" aria-hidden="true" />
                    )}
                    <span>{copiedCode ? 'Tersalin' : 'Salin Kode'}</span>
                  </Button>
                  <Link
                    href="/tukar-poin/riwayat"
                    className={buttonVariants({ variant: 'ghost', size: 'sm' })}
                  >
                    <span>Lihat Riwayat</span>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>
        </MotionReveal>
      ) : null}

      {/* Kind Filter Pills */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter jenis hadiah">
        {KIND_FILTERS.map((filter) => {
          const isActive = kindFilter === filter.value;
          return (
            <button
              key={filter.value}
              type="button"
              onClick={() => setKindFilter(filter.value)}
              aria-pressed={isActive}
              className={cn(
                'min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                isActive
                  ? 'border-primary bg-primary text-on-primary'
                  : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
              )}
            >
              {filter.label}
            </button>
          );
        })}
      </div>

      {/* Rewards Grid */}
      {filteredRewards.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <Gift className="h-8 w-8 text-primary" aria-hidden="true" />
            <p className="text-sm font-semibold text-on-surface">
              Belum ada hadiah pada kategori ini
            </p>
            <Button variant="outline" size="sm" onClick={() => setKindFilter('all')}>
              Lihat Semua Hadiah
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredRewards.map((reward, idx) => {
            const kindMeta = getRewardKindMeta(reward.kind);
            const eligibility = getRedeemEligibility(reward, points, hasActiveSession);

            return (
              <MotionCard
                key={reward.id}
                aboveFold={idx < 6}
                delay={Math.min(idx * 0.04, 0.2)}
                className="flex flex-col justify-between gap-4 p-5"
              >
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Badge variant={kindMeta.variant}>{kindMeta.label}</Badge>
                    <Badge variant={reward.stock > 0 ? 'neutral' : 'danger'}>
                      {reward.stock > 0 ? `Stok: ${reward.stock}` : 'Stok habis'}
                    </Badge>
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-on-surface">{reward.name}</h2>
                    {reward.description ? (
                      <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">
                        {reward.description}
                      </p>
                    ) : null}
                  </div>

                  {reward.partner ? (
                    <p className="text-xs text-on-surface-variant">
                      Mitra: <span className="font-medium text-on-surface">{reward.partner}</span>
                    </p>
                  ) : null}
                </div>

                <div className="space-y-3 border-t border-outline-variant pt-4">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
                      Nilai Tukar
                    </span>
                    <span className="font-display text-2xl font-semibold tabular-nums text-primary">
                      {reward.cost_points}{' '}
                      <span className="font-sans text-xs font-medium text-on-surface-variant">
                        poin
                      </span>
                    </span>
                  </div>

                  <Button
                    variant={eligibility.canRedeem ? 'primary' : 'outline'}
                    size="md"
                    disabled={!eligibility.canRedeem}
                    onClick={() => setConfirmReward(reward)}
                    className="w-full"
                  >
                    <Gift className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {eligibility.canRedeem ? 'Tukar Poin' : (eligibility.reason ?? 'Tidak tersedia')}
                    </span>
                  </Button>
                </div>
              </MotionCard>
            );
          })}
        </div>
      )}

      {/* Terms */}
      <Card>
        <CardContent className="space-y-2.5 p-5">
          <h2 className="text-sm font-semibold text-on-surface">Ketentuan Penukaran Poin</h2>
          <ul className="list-disc space-y-1.5 pl-4 text-xs leading-relaxed text-on-surface-variant">
            {REWARD_TERMS.map((term) => (
              <li key={term}>{term}</li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <ConfirmRedeemModal
        reward={confirmReward}
        currentPoints={points}
        isSubmitting={isRedeeming}
        onCancel={() => setConfirmReward(null)}
        onConfirm={() => void handleConfirmRedeem()}
      />
    </div>
  );
}
