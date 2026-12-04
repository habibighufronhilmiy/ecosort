import Link from 'next/link';
import { Gift, MapPin } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { AdminRedemptionsView } from '@/features/admin/components/AdminRedemptionsView';

/** Admin redemption verification page for inspecting codes and updating status. */
export default function AdminRedemptionsPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            Kelola penukaran poin
          </h1>
          <p className="text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Verifikasi kode redeem warga dan tandai status serah terima hadiah sebagai selesai atau
            dibatalkan.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/rewards"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            <Gift className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Kelola Reward</span>
          </Link>
          <Link
            href="/admin/drop-points"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Kelola Drop Point</span>
          </Link>
        </div>
      </header>

      <AdminRedemptionsView />
    </div>
  );
}
