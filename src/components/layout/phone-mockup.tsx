'use client';

import Image from 'next/image';
import {
  Camera,
  CheckCircle2,
  Home,
  MapPin,
  Recycle,
  Trophy,
} from 'lucide-react';
import { cn } from '@/lib/cn';

type PhoneVariant = 'scan' | 'map' | 'leaderboard';

export interface PhoneMockupProps {
  variant: PhoneVariant;
  className?: string;
}

const SCREEN_LABELS: Record<PhoneVariant, string> = {
  scan: 'Scan Sampah',
  map: 'Peta Drop Point',
  leaderboard: 'Papan Peringkat',
};

/** Stylized phone frame with a simplified EcoSort screen. */
export function PhoneMockup({ variant, className }: PhoneMockupProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        'relative w-[260px] rounded-[2.25rem] border border-outline-variant bg-surface-lowest p-2 shadow-[0_1px_2px_rgba(18,33,26,0.06),0_16px_32px_-18px_rgba(18,33,26,0.18)]',
        className
      )}
    >
      <div className="absolute left-1/2 top-2 h-1.5 w-16 -translate-x-1/2 rounded-full bg-on-surface/10" />
      <div className="h-[460px] overflow-hidden rounded-[1.9rem] border border-outline-variant bg-surface">
        <div className="flex h-8 items-center justify-between border-b border-outline-variant px-4 text-[9px] font-medium text-on-surface-variant">
          <span>EcoSort AI</span>
          <span>{SCREEN_LABELS[variant]}</span>
        </div>

        {variant === 'scan' ? (
          <div className="flex h-[428px] flex-col gap-3 p-3">
            <div className="relative h-40 overflow-hidden rounded-xl border border-outline-variant">
              <Image
                src="/images/hero-recyclables.jpg"
                alt="Pratinjau foto sampah yang diklasifikasi"
                fill
                sizes="260px"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-primary/10" />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-lowest px-3 py-2">
              <div className="flex items-center gap-1.5">
                <Recycle className="h-3 w-3 text-primary" aria-hidden="true" />
                <span className="text-[11px] font-semibold text-primary">Kaca</span>
              </div>
              <span className="text-[10px] font-medium tabular-nums text-on-surface-variant">
                98%
              </span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-surface-low">
              <div className="h-full w-[98%] rounded-full bg-primary" />
            </div>
            <div className="flex-1 space-y-2 rounded-xl border border-outline-variant bg-surface-lowest p-3">
              <p className="flex items-center gap-1.5 text-[10px] font-medium text-on-surface-variant">
                <CheckCircle2 className="h-3 w-3 text-primary" aria-hidden="true" />
                Buang sisa isi dan bilas sekali.
              </p>
              <p className="flex items-center gap-1.5 text-[10px] font-medium text-on-surface-variant">
                <CheckCircle2 className="h-3 w-3 text-primary" aria-hidden="true" />
                Pisahkan tutup logam dari badan kaca.
              </p>
              <p className="flex items-center gap-1.5 text-[10px] font-medium text-on-surface-variant">
                <CheckCircle2 className="h-3 w-3 text-primary" aria-hidden="true" />
                Setor ke bank sampah atau TPS 3R.
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-[10px] font-semibold text-on-primary">
              <Camera className="h-3 w-3" aria-hidden="true" />
              Scan Sekarang
            </div>
          </div>
        ) : null}

        {variant === 'map' ? (
          <div className="flex h-[428px] flex-col gap-3 p-3">
            <div className="relative flex-1 overflow-hidden rounded-xl border border-outline-variant bg-secondary-container">
              <div className="absolute inset-0 opacity-60 [background-image:linear-gradient(rgba(27,94,63,0.15)_1px,transparent_1px),linear-gradient(90deg,rgba(27,94,63,0.15)_1px,transparent_1px)] [background-size:18px_18px]" />
              <div className="absolute left-6 top-8 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-on-primary">
                <MapPin className="h-3 w-3" aria-hidden="true" />
              </div>
              <div className="absolute right-8 top-20 flex h-7 w-7 items-center justify-center rounded-full bg-primary text-on-primary">
                <MapPin className="h-3 w-3" aria-hidden="true" />
              </div>
              <div className="absolute bottom-10 left-1/2 flex h-7 w-7 -translate-x-1/2 items-center justify-center rounded-full bg-primary text-on-primary">
                <MapPin className="h-3 w-3" aria-hidden="true" />
              </div>
            </div>
            <div className="space-y-2 rounded-xl border border-outline-variant bg-surface-lowest p-3">
              <p className="text-[10px] font-semibold text-on-surface">Drop point terdekat</p>
              <p className="text-[10px] text-on-surface-variant">
                Bank Sampah Induk Berlian
              </p>
              <p className="text-[10px] text-on-surface-variant">TPS 3R Desa Ilir</p>
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-[10px] font-semibold text-on-primary">
              <MapPin className="h-3 w-3" aria-hidden="true" />
              Buka Peta
            </div>
          </div>
        ) : null}

        {variant === 'leaderboard' ? (
          <div className="flex h-[428px] flex-col gap-3 p-3">
            <div className="flex items-center justify-between rounded-xl border border-outline-variant bg-surface-lowest px-3 py-2">
              <div className="flex items-center gap-1.5">
                <Trophy className="h-3 w-3 text-primary" aria-hidden="true" />
                <span className="text-[10px] font-semibold text-on-surface">Peringkat</span>
              </div>
              <span className="text-[10px] font-medium text-on-surface-variant">Top 10</span>
            </div>
            <div className="flex-1 space-y-2 rounded-xl border border-outline-variant bg-surface-lowest p-3">
              {['Habibi', 'Rafli', 'Radit'].map((name, idx) => (
                <div
                  key={name}
                  className="flex items-center justify-between rounded-lg bg-surface-low px-2 py-2"
                >
                  <span className="text-[10px] font-semibold text-on-surface">
                    {idx + 1}. {name}
                  </span>
                  <span className="text-[10px] font-medium tabular-nums text-primary">
                    {(idx + 1) * 12} poin
                  </span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-center gap-2 rounded-xl bg-primary px-3 py-2 text-[10px] font-semibold text-on-primary">
              <Home className="h-3 w-3" aria-hidden="true" />
              Kembali ke Beranda
            </div>
          </div>
        ) : null}
      </div>
    </div>
  );
}