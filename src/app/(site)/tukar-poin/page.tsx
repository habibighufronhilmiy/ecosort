import Link from 'next/link';
import { History } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { RewardsCatalogView } from '@/features/rewards/components/RewardsCatalogView';

/** Reward catalog and point redemption page. */
export default function TukarPoinPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1100px] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            Tukar poin
          </h1>
          <p className="max-w-2xl text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Tukarkan poin hasil pemilahan sampah dengan donasi, merchandise, atau voucher mitra.
            Penukaran langsung menghasilkan kode unik untuk serah terima hadiah.
          </p>
        </div>

        <Link
          href="/tukar-poin/riwayat"
          className={buttonVariants({ variant: 'outline', size: 'md' })}
        >
          <History className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Riwayat Redeem</span>
        </Link>
      </header>

      <RewardsCatalogView />
    </div>
  );
}
