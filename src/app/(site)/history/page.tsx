import Link from 'next/link';
import { Camera } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { HistoryList } from '@/features/history/components/HistoryList';

/** Scan history page displaying user's past classifications. */
export default function HistoryPage() {
  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
            Aktivitas Pemilahan
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
            Riwayat Scan
          </h1>
          <p className="text-sm text-on-surface-variant">
            Catatan klasifikasi sampah terbaru beserta hasil koreksi dan akurasinya.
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
