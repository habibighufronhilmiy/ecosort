import Link from 'next/link';
import { Gift, MapPin } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { AdminRewardsView } from '@/features/admin/components/AdminRewardsView';

/** Admin reward management page for catalog, price, and stock updates. */
export default function AdminRewardsPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            Kelola reward
          </h1>
          <p className="text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Tambah hadiah baru dan perbarui harga poin, stok, atau status tampil di katalog.
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/admin/redemptions"
            className={buttonVariants({ variant: 'outline', size: 'md' })}
          >
            <Gift className="h-4 w-4 text-primary" aria-hidden="true" />
            <span>Kelola Penukaran</span>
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

      <AdminRewardsView />
    </div>
  );
}
