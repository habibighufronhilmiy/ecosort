import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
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
      <nav className="mb-6 text-sm">
        <Link
          href="/artikel"
          className="text-green-700 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
        >
          &lt;- Semua artikel
        </Link>
      </nav>

      <article>
        <header className="mb-8 border-b border-neutral-200 pb-6">
          <div className="mb-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="rounded-full bg-green-100 px-2.5 py-1 font-medium text-green-800">
              {CATEGORY_LABEL[article.category]}
            </span>
            <span className="text-neutral-500">{article.minutes} menit baca</span>
            <span className="text-neutral-400">/</span>
            <span className="text-neutral-500">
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
          <h1 className="text-3xl font-semibold tracking-tight text-neutral-900 sm:text-4xl">
            {article.title}
          </h1>
          <p className="mt-3 text-base leading-relaxed text-neutral-600">{article.summary}</p>
        </header>

        {article.sections.map((section) => (
          <section key={section.heading} className="mb-8">
            <h2 className="mb-3 text-xl font-semibold text-neutral-900">{section.heading}</h2>
            {section.paragraphs.map((paragraph) => (
              <p key={paragraph} className="mb-3 leading-relaxed text-neutral-700">
                {paragraph}
              </p>
            ))}
            {section.steps && section.steps.length > 0 && (
              <ol className="mt-4 list-decimal space-y-2 pl-5 leading-relaxed text-neutral-700">
                {section.steps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
          </section>
        ))}
      </article>

      <footer className="mt-10 rounded-xl bg-neutral-100 p-5">
        <h2 className="mb-2 text-sm font-semibold uppercase tracking-wide text-neutral-700">
          Sumber
        </h2>
        <ul className="space-y-1 text-sm leading-relaxed text-neutral-600">
          {article.sources.map((source) => (
            <li key={source.label}>
              {source.url ? (
                <a
                  href={source.url}
                  rel="noopener noreferrer"
                  target="_blank"
                  className="underline underline-offset-4 hover:text-green-700"
                >
                  {source.label}
                </a>
              ) : (
                source.label
              )}
            </li>
          ))}
        </ul>
        <p className="mt-4 text-xs leading-relaxed text-neutral-500">
          Aturan pengelolaan sampah berbeda tiap daerah. Informasi di sini bersifat panduan
          umum, bukan pengganti ketentuan resmi setempat.
        </p>
      </footer>

      {related.length > 0 && (
        <aside className="mt-10">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-neutral-700">
            Baca juga
          </h2>
          <ul className="space-y-2">
            {related.map((item) => (
              <li key={item.slug}>
                <Link
                  href={`/artikel/${item.slug}`}
                  className="text-green-700 underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600"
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