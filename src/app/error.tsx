'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { AlertCircle, Home, RefreshCw } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';

/** Route-segment error boundary with recovery action in Indonesian. */
export default function AppError({
  error,
  retry,
  reset,
}: {
  error: unknown;
  retry?: () => void;
  reset?: () => void;
}) {
  useEffect(() => {
    console.error('[app-error]', error);
  }, [error]);

  const handleRecover = () => {
    if (retry) {
      retry();
      return;
    }
    reset?.();
  };

  return (
    <main className="mx-auto flex min-h-[75vh] w-full max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-error-container text-on-error-container">
        <AlertCircle className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight text-on-surface">
        Terjadi gangguan sementara
      </h1>
      <p className="mt-3 text-sm leading-relaxed text-on-surface-variant sm:text-base">
        Halaman gagal dimuat dengan sempurna. Coba muat ulang bagian ini atau kembali ke beranda.
      </p>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Button variant="primary" size="md" onClick={handleRecover}>
          <RefreshCw className="h-4 w-4" aria-hidden="true" />
          <span>Coba Lagi</span>
        </Button>
        <Link href="/" className={buttonVariants({ variant: 'outline', size: 'md' })}>
          <Home className="h-4 w-4" aria-hidden="true" />
          <span>Ke Beranda</span>
        </Link>
      </div>
    </main>
  );
}
