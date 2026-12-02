import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { ARTICLES, getArticle, getRelatedArticles } from '@/features/education/articles';
import { CATEGORY_LABEL, SITE_URL } from '@/features/education/constants';

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return ARTICLES.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) return { title: 'Artikel tidak ditemukan - EcoSort AI' };

  const url = `${SITE_URL}/artikel/${article.slug}`;
  return {
    title: `${article.title} - EcoSort AI`,
    description: article.summary,
    alternates: { canonical: url },
    openGraph: {
      title: article.title,
      description: article.summary,
      url,
      siteName: 'EcoSort AI',
      locale: 'id_ID',
      type: 'article',
    },
  };
}

export default async function ArtikelDetailPage({ params }: Props) {
  const { slug } = await params;
  const article = getArticle(slug);
  if (!article) notFound();

  const related = getRelatedArticles(article.slug);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-10 sm:px-6 lg:py-14">
      <nav className="mb-8 text-sm">
        <Link
          href="/artikel"
          className="inline-flex min-h-11 items-center gap-1.5 font-medium text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Semua artikel
        </Link>
      </nav>

      <article>
        <header className="mb-9 border-b border-outline-variant pb-7">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-secondary-container px-2.5 py-0.5 font-medium text-on-secondary-container">
              {CATEGORY_LABEL[article.category]}
            </span>
            <span className="text-on-surface-variant">{article.minutes} menit baca</span>
            <span className="text-outline">/</span>
            <span className="text-on-surface-variant">
              Diperbarui{' '}
              <time dateTime={article.updated}>
                {new Date(article.updated).toLocaleDateString('id-ID', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </time>
            </span>
          </div>
          <h1 className="text-balance font-display text-3xl font-semibold tracking-tight text-on-surface sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-pretty text-base leading-relaxed text-on-surface-variant">
            {article.summary}
          </p>
        </header>

        <div className="space-y-8">
          {article.sections.map((section) => (
            <section key={section.heading}>
              <h2 className="mb-3 font-display text-xl font-semibold text-on-surface">
                {section.heading}
              </h2>
              {section.paragraphs.map((paragraph) => (
                <p key={paragraph} className="mb-3 text-[15px] leading-7 text-on-surface-variant">
                  {paragraph}
                </p>
              ))}
              {section.steps && section.steps.length > 0 && (
                <ol className="mt-4 list-decimal space-y-2 pl-5 text-[15px] leading-7 text-on-surface-variant">
                  {section.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              )}
            </section>
          ))}
        </div>
      </article>

      <footer className="mt-12 rounded-2xl border border-outline-variant bg-surface-low p-5">
        <h2 className="mb-2 text-sm font-semibold text-on-surface">Sumber</h2>
        <ul className="space-y-1 text-sm leading-relaxed text-on-surface-variant">
          {article.sources.map((source) => (
            <li key={source.label}>
              {source.url ? (
                <a
                  href={source.url}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="underline underline-offset-4 hover:text-primary"
                >
                  {source.label}
                </a>
              ) : (
                source.label
              )}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-on-surface-variant">
          Aturan pengelolaan sampah berbeda tiap daerah. Informasi di sini bersifat panduan umum,
          bukan pengganti ketentuan resmi setempat.
        </p>
      </footer>

      {related.length > 0 && (
        <aside className="mt-10">
          <h2 className="mb-3 text-sm font-semibold text-on-surface">Baca juga</h2>
          <ul className="space-y-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/artikel/${item.slug}`}
                  className="text-sm text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                >
                  {item.title}
                </Link>
              </li>
            ))}
          </ul>
        </aside>
      )}
    </main>
  );
}