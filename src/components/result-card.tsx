'use client';

import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Camera,
  Check,
  CheckCircle2,
  Edit3,
  Info,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Button } from '@/components/ui/button';
import { MotionCard } from '@/components/ui/motion-primitives';
import { cn } from '@/lib/cn';
import {
  getWasteClassMeta,
  MIN_SCAN_CONFIDENCE,
  WASTE_CLASS_META,
  WASTE_CLASS_VALUES,
  type WasteClass,
} from '@/lib/waste-classes';

export interface ScanResultDisplay {
  predicted_class: WasteClass;
  final_class: WasteClass;
  confidence: number;
  advice: string;
  disposal: string;
  source: string;
}

export interface ResultCardProps {
  result: ScanResultDisplay;
  pointsAwarded?: number | null;
  corrected?: boolean;
  isCorrecting?: boolean;
  onCorrectClass?: (nextClass: WasteClass) => Promise<void> | void;
  onRetakePhoto?: () => void;
}

const SOURCE_LABELS: Record<string, string> = {
  gemini: 'Gemini AI',
  fallback: 'Bantuan Lokal',
};

const PANEL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Displays waste classification output, disposal guidance, points, and animated optional correction. */
export function ResultCard({
  result,
  pointsAwarded,
  corrected = false,
  isCorrecting = false,
  onCorrectClass,
  onRetakePhoto,
}: ResultCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedClass, setSelectedClass] = useState<WasteClass>(result.final_class);

  const isFallback = result.source === 'fallback';
  const isUnrecognized =
    isFallback || result.final_class === 'unknown' || result.confidence < MIN_SCAN_CONFIDENCE;
  const activeMeta = isUnrecognized
    ? WASTE_CLASS_META.unknown
    : getWasteClassMeta(result.final_class);
  const confidencePct = Math.round(result.confidence * 100);
  const sourceLabel = SOURCE_LABELS[result.source] ?? result.source;
  const canCorrect = Boolean(onCorrectClass) && !isUnrecognized;

  const handleSaveCorrection = async () => {
    if (!onCorrectClass || !canCorrect) return;
    await onCorrectClass(selectedClass);
    setIsEditing(false);
  };

  return (
    <MotionCard aboveFold className="overflow-hidden">
      <div className="border-b border-outline-variant bg-surface-low px-5 py-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-0.5 text-xs font-semibold text-on-surface-variant">
              <Sparkles className="h-3 w-3 text-primary" aria-hidden="true" />
              {sourceLabel}
            </span>
            {corrected && !isUnrecognized ? (
              <span className="inline-flex items-center rounded-full border border-clay/40 bg-clay/10 px-2.5 py-0.5 text-xs font-semibold text-clay">
                Dikoreksi pengguna
              </span>
            ) : null}
          </div>

          {typeof pointsAwarded === 'number' && pointsAwarded > 0 && !isUnrecognized ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.18, ease: PANEL_EASE }}
              className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-xs font-semibold tabular-nums text-on-primary"
            >
              <Award className="h-3.5 w-3.5" aria-hidden="true" />
              +{pointsAwarded} poin
            </motion.div>
          ) : null}
        </div>

        <motion.div
          key={isUnrecognized ? 'unknown' : result.final_class}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: PANEL_EASE }}
          className="mt-4"
        >
          <p className="font-mono text-[11px] uppercase tracking-wider text-on-surface-variant">
            {isUnrecognized ? 'Status' : 'Terdeteksi'}
          </p>
          <div className="mt-1 flex items-baseline justify-between gap-3">
            <h2
              className={cn(
                'font-display text-3xl font-semibold leading-none',
                isUnrecognized ? 'text-on-surface' : 'text-primary'
              )}
            >
              {activeMeta.label}
            </h2>
            <span className="font-mono text-xs tabular-nums text-on-surface-variant">
              {isUnrecognized ? 'Perlu foto ulang' : `${confidencePct}%`}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-lowest">
            <div
              className={cn(
                'h-full rounded-full transition-[width] duration-500',
                isUnrecognized ? 'bg-clay' : 'bg-primary'
              )}
              style={{ width: `${isUnrecognized ? 12 : Math.max(8, confidencePct)}%` }}
            />
          </div>
        </motion.div>
      </div>

      <div className="space-y-4 p-5">
        <div
          className={cn(
            'rounded-xl border p-4',
            isUnrecognized
              ? 'border-clay/35 bg-clay/10'
              : 'border-outline-variant bg-surface'
          )}
        >
          <p
            className={cn(
              'font-mono text-[11px] font-medium uppercase tracking-wider',
              isUnrecognized ? 'text-clay' : 'text-primary'
            )}
          >
            {isUnrecognized ? 'Langkah Berikutnya' : 'Cara Pembuangan'}
          </p>
          <p className="mt-1 flex items-start gap-2 text-sm font-medium leading-relaxed text-on-surface">
            {isUnrecognized ? (
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-clay" aria-hidden="true" />
            ) : (
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            )}
            <span>{isUnrecognized ? activeMeta.disposalGuide : result.disposal}</span>
          </p>
          {isUnrecognized && onRetakePhoto ? (
            <div className="mt-3">
              <Button variant="primary" size="sm" onClick={onRetakePhoto}>
                <Camera className="h-4 w-4" aria-hidden="true" />
                <span>Foto Ulang</span>
              </Button>
            </div>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isUnrecognized ? 'Keterangan' : 'Panduan & Dampak'}</span>
          </p>
          <p className="text-sm leading-relaxed text-on-surface-variant">
            {isUnrecognized ? activeMeta.adviceGuide : result.advice}
          </p>
        </div>

        {canCorrect ? (
          <div className="border-t border-outline-variant pt-4">
            <AnimatePresence mode="wait" initial={false}>
              {!isEditing ? (
                <motion.div
                  key="correct-prompt"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.32, ease: PANEL_EASE }}
                  className="flex flex-wrap items-center justify-between gap-2"
                >
                  <p className="text-xs text-on-surface-variant">
                    Hasil kurang tepat? Bantu perbaiki klasifikasi.
                  </p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSelectedClass(result.final_class);
                      setIsEditing(true);
                    }}
                  >
                    <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Koreksi</span>
                  </Button>
                </motion.div>
              ) : (
                <motion.div
                  key="correct-drawer"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.38, ease: PANEL_EASE }}
                  className="space-y-3"
                >
                  <p className="text-xs font-semibold text-on-surface">
                    Pilih kategori sampah yang benar:
                  </p>
                  <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                    {WASTE_CLASS_VALUES.map((item) => {
                      const meta = WASTE_CLASS_META[item];
                      const isSelected = selectedClass === item;
                      return (
                        <button
                          key={item}
                          type="button"
                          onClick={() => setSelectedClass(item)}
                          className={cn(
                            'flex min-h-11 items-center justify-center rounded-xl border px-3 py-2 text-xs font-semibold transition-colors',
                            'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
                            isSelected
                              ? 'border-primary bg-secondary-container text-primary'
                              : 'border-outline-variant bg-surface-lowest text-on-surface-variant hover:bg-surface-low'
                          )}
                        >
                          {meta.label}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setIsEditing(false)}
                      disabled={isCorrecting}
                    >
                      Batal
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={handleSaveCorrection}
                      disabled={isCorrecting}
                    >
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{isCorrecting ? 'Menyimpan...' : 'Simpan Koreksi'}</span>
                    </Button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        ) : null}
      </div>
    </MotionCard>
  );
}
