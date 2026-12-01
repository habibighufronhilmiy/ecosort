'use client';

import { useState } from 'react';
import { Award, Check, CheckCircle2, Edit3, Info, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { MotionCard } from '@/components/ui/motion-primitives';
import { cn } from '@/lib/cn';
import {
  getWasteClassMeta,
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
}

const SOURCE_LABELS: Record<string, string> = {
  gemini: 'Gemini AI',
  groq: 'Groq AI',
  fallback: 'Fallback Lokal',
};

const PANEL_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/** Displays waste classification output, disposal guidance, points, and animated optional correction. */
export function ResultCard({
  result,
  pointsAwarded,
  corrected = false,
  isCorrecting = false,
  onCorrectClass,
}: ResultCardProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [selectedClass, setSelectedClass] = useState<WasteClass>(result.final_class);

  const activeMeta = getWasteClassMeta(result.final_class);
  const confidencePct = Math.round(result.confidence * 100);
  const isFallback = result.source === 'fallback' || result.confidence <= 0;
  const sourceLabel = SOURCE_LABELS[result.source] ?? result.source;

  const handleSaveCorrection = async () => {
    if (!onCorrectClass) return;
    await onCorrectClass(selectedClass);
    setIsEditing(false);
  };

  return (
    <MotionCard aboveFold className="overflow-hidden">
      <div className="border-b border-outline-variant bg-surface-low px-5 py-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={activeMeta.badgeVariant}>{activeMeta.label}</Badge>
            <Badge variant="neutral" className="font-mono">
              <Sparkles className="h-3 w-3" aria-hidden="true" />
              <span>{sourceLabel}</span>
            </Badge>
            {corrected ? <Badge variant="warning">Dikoreksi pengguna</Badge> : null}
          </div>

          {typeof pointsAwarded === 'number' && pointsAwarded > 0 ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.88 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.48, delay: 0.18, ease: PANEL_EASE }}
            >
              <Badge variant="default" className="font-mono tabular-nums">
                <Award className="h-3.5 w-3.5" aria-hidden="true" />
                <span>+{pointsAwarded} poin</span>
              </Badge>
            </motion.div>
          ) : null}
        </div>

        <motion.div
          key={result.final_class}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.42, ease: PANEL_EASE }}
          className="mt-3 flex items-baseline justify-between gap-3"
        >
          <h2 className="font-display text-2xl font-semibold text-on-surface">
            {activeMeta.label}
          </h2>
          <span className="font-mono text-xs font-medium tabular-nums text-on-surface-variant">
            {isFallback ? 'Perlu cek manual' : `${confidencePct}% akurat`}
          </span>
        </motion.div>
      </div>

      <div className="space-y-4 p-5">
        <div className="rounded-xl border border-outline-variant bg-surface p-4">
          <p className="font-mono text-[11px] font-medium uppercase tracking-wider text-primary">
            Cara Pembuangan
          </p>
          <p className="mt-1 flex items-start gap-2 text-sm font-medium leading-relaxed text-on-surface">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
            <span>{result.disposal}</span>
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="flex items-center gap-1.5 font-mono text-[11px] font-medium uppercase tracking-wider text-on-surface-variant">
            <Info className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Panduan &amp; Dampak</span>
          </p>
          <p className="text-sm leading-relaxed text-on-surface-variant">{result.advice}</p>
        </div>

        {onCorrectClass ? (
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
