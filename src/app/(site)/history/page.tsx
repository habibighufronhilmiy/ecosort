import Link from 'next/link';
import { Camera } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { HistoryList } from '@/features/history/components/HistoryList';

/** Scan history page displaying user's past classifications. */
export default function HistoryPage() {
  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            Riwayat scan
          </h1>
          <p className="text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Catatan klasifikasi terbaru, hasil koreksi, dan poin yang kamu kumpulkan.
          </p>
        </div>

        <Link href="/scan" className={buttonVariants({ variant: 'primary', size: 'md' })}>
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span>Scan Baru</span>
        </Link>
      </header>

      <HistoryList />
    </div>
  );
}