import Link from 'next/link';
import { Camera, Gift } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { LeaderboardView } from '@/features/leaderboard/components/LeaderboardView';
import { ProfileNicknameCard } from '@/features/profile/components/ProfileNicknameCard';

/** Top 10 contributor leaderboard page. */
export default function LeaderboardPage() {
  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            Papan peringkat
          </h1>
          <p className="text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
            10 kontributor teratas berdasarkan poin pemilahan sampah.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link href="/tukar-poin" className={buttonVariants({ variant: 'outline', size: 'md' })}>
            <Gift className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Tukar Poin</span>
          </Link>
          <Link href="/scan" className={buttonVariants({ variant: 'primary', size: 'md' })}>
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>Tambah Poin</span>
          </Link>
        </div>
      </header>

      <ProfileNicknameCard />

      <LeaderboardView />
    </div>
  );
}