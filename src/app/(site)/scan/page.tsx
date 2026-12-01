import { ScanWorkspace } from '@/features/scan/components/ScanWorkspace';

/** Waste scanning page hosting camera/upload classification workflow. */
export default function ScanPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
      <header className="mx-auto w-full max-w-[540px] space-y-1.5">
        <p className="font-mono text-xs font-medium uppercase tracking-wider text-primary">
          AI Waste Classifier
        </p>
        <h1 className="font-display text-2xl font-semibold tracking-tight text-on-surface sm:text-3xl">
          Scan Sampah
        </h1>
        <p className="text-sm text-on-surface-variant">
          Arahkan kamera atau unggah foto untuk mengetahui jenis sampah dan panduan pembuangannya.
        </p>
      </header>

      <ScanWorkspace />
    </div>
  );
}
