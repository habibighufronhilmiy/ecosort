import Link from 'next/link';
import { ArrowLeft, Gift } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { RedemptionHistoryView } from '@/features/rewards/components/RedemptionHistoryView';

/** User redemption history page showing codes and fulfillment status. */
export default function TukarPoinRiwayatPage() {
  return (
    <div className="mx-auto flex w-full max-w-[960px] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <Link
            href="/tukar-poin"
            className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-primary hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Kembali ke Katalog Tukar Poin</span>
          </Link>
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            Riwayat penukaran poin
          </h1>
          <p className="text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Daftar kode redeem yang pernah kamu buat beserta status verifikasi admin.
          </p>
        </div>

        <Link href="/tukar-poin" className={buttonVariants({ variant: 'primary', size: 'md' })}>
          <Gift className="h-4 w-4" aria-hidden="true" />
          <span>Tukar Poin Lagi</span>
        </Link>
      </header>

      <RedemptionHistoryView />
    </div>
  );
}
