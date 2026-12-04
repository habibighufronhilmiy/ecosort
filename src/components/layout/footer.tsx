import Link from 'next/link';
import Image from 'next/image';
import { Leaf } from 'lucide-react';

const EXPLORE_LINKS = [
  { href: '/scan', label: 'Scan Sampah' },
  { href: '/map', label: 'Peta Drop Point' },
  { href: '/history', label: 'Riwayat' },
  { href: '/leaderboard', label: 'Peringkat' },
  { href: '/tukar-poin', label: 'Tukar Poin' },
];

const INFO_LINKS = [
  { href: '/artikel', label: 'Artikel Edukasi' },
  { href: '/tentang', label: 'Tentang Proyek' },
  { href: '/tentang#metodologi-ai', label: 'Metodologi AI' },
  { href: '/tentang#sumber-data', label: 'Sumber Data' },
];

/** Tidy four-column footer with a full-width, uncropped Jakarta illustration. */
export function Footer() {
  return (
    <footer className="border-t border-[#2D4E4B] bg-[#162E2E] text-[#F4F3E6]">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-12">
          {/* Brand */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#6A9356] text-[#F4F3E6]">
                <Leaf className="h-4 w-4" aria-hidden="true" />
              </span>
              <span className="text-lg font-semibold tracking-tight">
                EcoSort <span className="text-[#D9A75A]">AI</span>
              </span>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-[#9EB0A6]">
              Klasifikasi sampah otomatis berbasis AI dengan panduan pemilahan, peta drop point
              daur ulang, dan papan peringkat.
            </p>
          </div>

          {/* Explore */}
          <div className="flex flex-col gap-2 lg:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#D9A75A]">
              Jelajahi
            </p>
            <ul className="space-y-1">
              {EXPLORE_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-9 items-center text-xs font-medium text-[#9EB0A6] transition-colors hover:text-[#F4F3E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A75A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#162E2E]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info */}
          <div className="flex flex-col gap-2 lg:col-span-3">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#D9A75A]">
              Informasi
            </p>
            <ul className="space-y-1">
              {INFO_LINKS.map((item) => (
                <li key={item.label}>
                  <Link
                    href={item.href}
                    className="inline-flex min-h-9 items-center text-xs font-medium text-[#9EB0A6] transition-colors hover:text-[#F4F3E6] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9A75A] focus-visible:ring-offset-2 focus-visible:ring-offset-[#162E2E]"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Competition */}
          <div className="flex flex-col gap-2 lg:col-span-2">
            <p className="font-mono text-[11px] uppercase tracking-wider text-[#D9A75A]">
              Kompetisi
            </p>
            <ul className="space-y-1.5 text-xs leading-relaxed text-[#9EB0A6]">
              <li>IT Competition 2026</li>
              <li>HIMATIF Polindra</li>
              <li>Lingkungan &amp; Keberlanjutan</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Full-width illustration, displayed without cropping */}
      <div className="relative w-full overflow-hidden">
        <Image
          src="/images/footer-jakarta.webp"
          alt="Ilustrasi skyline Jakarta dengan Monas, pepohonan, dan sungai"
          width={1200}
          height={514}
          sizes="100vw"
          className="h-auto w-full"
        />
        <div className="absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-[#162E2E] to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-10 bg-gradient-to-t from-[#162E2E] to-transparent" />
      </div>

      <div className="mx-auto w-full max-w-[1200px] px-4 py-4 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-2 border-t border-[#2D4E4B] pt-4 text-[11px] leading-relaxed text-[#9EB0A6] sm:flex-row sm:items-center">
          <p>© 2026 EcoSort AI. Dibuat untuk kompetisi.</p>
          <p>Ilustrasi Jakarta: tim EcoSort AI. Data peta: OpenStreetMap.</p>
        </div>
      </div>
    </footer>
  );
}