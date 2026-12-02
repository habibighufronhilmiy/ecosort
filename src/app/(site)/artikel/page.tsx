import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { ARTICLES } from '@/features/education/articles';
import { CATEGORY_LABEL, SITE_URL } from '@/features/education/constants';

const TITLE = 'Artikel Edukasi - EcoSort AI';
const DESCRIPTION =
  'Panduan praktis memilah sampah, mendaur ulang plastik, dan menangani sampah B3 rumah tangga.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: { canonical: `${SITE_URL}/artikel` },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    url: `${SITE_URL}/artikel`,
    siteName: 'EcoSort AI',
    locale: 'id_ID',
    type: 'website',
  },
};

export default function ArtikelPage() {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="mb-10 max-w-2xl">
        <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
          Cara pilah dan daur ulang
        </h1>
        <p className="mt-3 text-pretty text-base leading-relaxed text-on-surface-variant">
          Panduan singkat yang bisa langsung dipraktikkan di rumah. Setiap artikel dilengkapi sumber
          rujukan, jadi kamu bisa memeriksa sendiri klaim yang tidak sesuai dengan kondisi daerahmu.
        </p>
      </header>

      <ul className="divide-y divide-outline-variant border-y border-outline-variant">
        {ARTICLES.map((article) => (
          <li key={article.slug}>
            <Link
              href={`/artikel/${article.slug}`}
              className="group flex flex-col gap-2 py-5 transition-colors hover:bg-surface-low/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 sm:px-3"
            >
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-secondary-container px-2.5 py-0.5 font-medium text-on-secondary-container">
                  {CATEGORY_LABEL[article.category]}
                </span>
                <span className="text-on-surface-variant">{article.minutes} menit baca</span>
              </div>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-on-surface">{article.title}</h2>
                  <p className="mt-1 text-sm leading-relaxed text-on-surface-variant">{article.summary}</p>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-primary transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
              </div>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10 rounded-xl border border-outline-variant bg-surface-low p-4 text-sm leading-relaxed text-on-surface-variant">
        Pemilahan yang benar tetap bergantung pada kebijakan daerah masing-masing. Sebelum
        menyerahkan sampah B3, pastikan dulu fasilitas setempat memang menerimanya.
      </p>
    </main>
  );
}