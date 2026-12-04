'use client';

import { useEffect } from 'react';
import { Gift, Loader2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import type { RewardItem } from '@/features/rewards/types';

export interface ConfirmRedeemModalProps {
  reward: RewardItem | null;
  currentPoints: number;
  isSubmitting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

/** Accessible confirmation dialog asking "Tukar X poin?" before redeeming. */
export function ConfirmRedeemModal({
  reward,
  currentPoints,
  isSubmitting,
  onCancel,
  onConfirm,
}: ConfirmRedeemModalProps) {
  useEffect(() => {
    if (!reward) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !isSubmitting) {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [reward, isSubmitting, onCancel]);

  if (!reward) return null;

  const remainingPoints = Math.max(0, currentPoints - reward.cost_points);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      onClick={() => {
        if (!isSubmitting) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-redeem-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl border border-outline-variant bg-surface-lowest p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary-container text-primary">
              <Gift className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="confirm-redeem-title"
                className="font-display text-xl font-semibold text-on-surface"
              >
                Tukar {reward.cost_points} poin?
              </h2>
              <p className="text-xs text-on-surface-variant">{reward.name}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            aria-label="Tutup konfirmasi"
            className="flex h-9 w-9 items-center justify-center rounded-full text-on-surface-variant transition-colors hover:bg-surface-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <dl className="mt-5 space-y-2 rounded-xl border border-outline-variant bg-surface-low p-4 text-sm">
          <div className="flex items-center justify-between gap-2">
            <dt className="text-on-surface-variant">Hadiah</dt>
            <dd className="font-semibold text-on-surface">{reward.name}</dd>
          </div>
          {reward.partner ? (
            <div className="flex items-center justify-between gap-2">
              <dt className="text-on-surface-variant">Mitra</dt>
              <dd className="text-on-surface">{reward.partner}</dd>
            </div>
          ) : null}
          <div className="flex items-center justify-between gap-2 border-t border-outline-variant pt-2">
            <dt className="text-on-surface-variant">Poin terpotong</dt>
            <dd className="font-mono font-semibold tabular-nums text-primary">
              -{reward.cost_points} poin
            </dd>
          </div>
          <div className="flex items-center justify-between gap-2">
            <dt className="text-on-surface-variant">Sisa saldo nanti</dt>
            <dd className="font-mono font-semibold tabular-nums text-on-surface">
              {remainingPoints} poin
            </dd>
          </div>
        </dl>

        <p className="mt-3 text-xs leading-relaxed text-on-surface-variant">
          Setelah ditukar, poin langsung terpotong dan penukaran tidak dapat dibatalkan sendiri.
          Kamu akan mendapat kode unik untuk verifikasi pengambilan hadiah.
        </p>

        <div className="mt-6 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <Button
            variant="ghost"
            size="md"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Batal
          </Button>
          <Button
            variant="primary"
            size="md"
            onClick={onConfirm}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Gift className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{isSubmitting ? 'Memproses...' : 'Ya, Tukar Poin'}</span>
          </Button>
        </div>
      </div>
    </div>
  );
}
