import Link from 'next/link';
import { Camera, Home, MapPin } from 'lucide-react';
import { buttonVariants } from '@/components/ui/button';

/** Global 404 page in Indonesian when a route is not found. */
export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <p className="rounded-full border border-outline-variant bg-surface-lowest px-3 py-1 font-mono text-xs font-medium text-primary">
        404 · Halaman tidak ditemukan
      </p>
      <h1 className="mt-4 font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
        Halaman yang kamu cari tidak tersedia
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-on-surface-variant sm:text-base">
        Alamat URL mungkin berubah atau salah ketik. Kamu bisa kembali ke beranda, mulai scan
        sampah, atau buka peta drop point.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link href="/" className={buttonVariants({ variant: 'primary', size: 'md' })}>
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Ke Beranda</span>
        </Link>
        <Link href="/scan" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          <Camera className="h-4 w-4" aria-hidden="true" />
          <span>Mulai Scan</span>
        </Link>
        <Link href="/map" className={buttonVariants({ variant: 'ghost', size: 'md' })}>
          <MapPin className="h-4 w-4 text-primary" aria-hidden="true" />
          <span>Peta Drop Point</span>
        </Link>
      </div>
    </main>
  );
}
