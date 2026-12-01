import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';
import { AdminDropPointsView } from '@/features/admin/components/AdminDropPointsView';

/** Admin drop point management page supporting create, edit, verify, and delete. */
export default function AdminDropPointsPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1040px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="space-y-1.5">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
            Panel Pengelola · Drop Point
          </p>
          <h1 className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
            Kelola Drop Point
          </h1>
          <p className="text-sm text-on-surface-variant">
            Tambah, ubah, verifikasi, atau hapus titik pengumpulan sampah daur ulang.
          </p>
        </div>

        <Link href="/map" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Lihat di Peta</span>
        </Link>
      </header>

      <AdminDropPointsView />
    </div>
  );
}
