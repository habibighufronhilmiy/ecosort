import Link from 'next/link';
import { Camera, Gift, History, Trophy } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { ProfileNicknameCard } from '@/features/profile/components/ProfileNicknameCard';

/** Anonymous device profile page for optional nickname customization. */
export default function ProfilePage() {
  return (
    <div className="mx-auto flex w-full max-w-[760px] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col gap-2">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
          Profil perangkat
        </h1>
        <p className="text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
          Atur nickname opsional untuk papan peringkat tanpa perlu membuat akun atau memasukkan data
          pribadi.
        </p>
      </header>

      <ProfileNicknameCard />

      <div className="flex flex-wrap gap-3">
        <Link href="/tukar-poin" className={buttonVariants({ variant: 'primary', size: 'md' })}>
          <Gift className="h-4 w-4" aria-hidden="true" />
          <span>Tukar Poin</span>
        </Link>
        <Link href="/scan" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          <Camera className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Mulai Scan</span>
        </Link>
        <Link href="/leaderboard" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          <Trophy className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Lihat Peringkat</span>
        </Link>
        <Link href="/history" className={buttonVariants({ variant: 'ghost', size: 'md' })}>
          <History className="h-4 w-4" aria-hidden="true" />
          <span>Riwayat Scan</span>
        </Link>
      </div>
    </div>
  );
}
