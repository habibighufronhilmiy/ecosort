import { Camera, ScanLine, Save } from 'lucide-react';
import { ScanWorkspace } from '@/features/scan/components/ScanWorkspace';

const FLOW = [
  { label: 'Foto', icon: Camera },
  { label: 'Klasifikasi', icon: ScanLine },
  { label: 'Simpan', icon: Save },
];

/** Waste scanning page hosting camera/upload classification workflow. */
export default function ScanPage() {
  return (
    <div className="mx-auto flex w-full max-w-[1200px] flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <header className="mx-auto flex w-full max-w-[620px] flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            Scan sampah
          </h1>
          <p className="max-w-lg text-pretty text-sm leading-relaxed text-on-surface-variant sm:text-base">
            Ambil foto dengan cahaya cukup. AI akan menyebut jenis sampah, panduan pembuangan, dan
            poin yang kamu dapat.
          </p>
        </div>

        <ol className="flex items-center gap-2 text-xs text-on-surface-variant">
          {FLOW.map((item, index) => {
            const Icon = item.icon;
            return (
              <li key={item.label} className="flex items-center gap-2">
                <span className={index === 0 ? 'hidden' : 'h-px w-5 bg-outline-variant'} aria-hidden="true" />
                <span className="inline-flex items-center gap-1.5 rounded-full border border-outline-variant bg-surface-lowest px-2.5 py-1">
                  <Icon className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
                  <span>{item.label}</span>
                </span>
              </li>
            );
          })}
        </ol>
      </header>

      <ScanWorkspace />
    </div>
  );
}