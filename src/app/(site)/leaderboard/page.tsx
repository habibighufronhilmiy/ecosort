import Link from 'next/link';
import { Camera } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { LeaderboardView } from '@/features/leaderboard/components/LeaderboardView';

/** Top 10 contributor leaderboard page. */
export default function LeaderboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
            Komunitas EcoSort AI
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
            Papan Peringkat
          </h1>
          <p className="text-sm text-on-surface-variant">
            10 kontributor teratas berdasarkan poin pemilahan sampah (anonim).
          </p>
        </div>

        <Link href="/scan" className={buttonVariants({ variant: 'primary', size: 'md' })}>
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span>Tambah Poin</span>
        </Link>
      </header>

      <LeaderboardView />
    </div>
  );
}
