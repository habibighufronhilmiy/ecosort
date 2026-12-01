import type { Metadata } from 'next';
import Link from 'next/link';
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
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <header className="mb-10">
        <p className="mb-2 font-mono text-xs uppercase tracking-wider text-green-700">
          Artikel Edukasi
        </p>
        <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
          Cara Pilah &amp; Daur Ulang
        </h1>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-neutral-600">
          Panduan singkat yang bisa langsung dipraktikkan di rumah. Setiap artikel dilengkapi
          sumber rujukan, jadi kamu bisa memeriksa sendiri klaim yang tidak sesuai dengan
          kondisi di daerahmu.
        </p>
      </header>

      <ul className="space-y-4">
        {ARTICLES.map((article) => (
          <li key={article.slug}>
            <Link
              href={`/artikel/${article.slug}`}
              className="block rounded-xl border border-neutral-200 p-5 transition hover:border-green-600 hover:bg-green-50/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
            >
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-green-100 px-2.5 py-1 font-medium text-green-800">
                  {CATEGORY_LABEL[article.category]}
                </span>
                <span className="text-neutral-500">{article.minutes} menit baca</span>
              </div>
              <h2 className="text-xl font-semibold text-neutral-900">{article.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-neutral-600">{article.summary}</p>
            </Link>
          </li>
        ))}
      </ul>

      <p className="mt-10 rounded-xl bg-neutral-100 p-4 text-sm leading-relaxed text-neutral-600">
        Pemilahan yang benar tetap bergantung pada kebijakan daerah masing-masing. Sebelum
        menyerahkan sampah B3, pastikan dulu fasilitas setempat memang menerimanya.
      </p>
    </main>
  );
}