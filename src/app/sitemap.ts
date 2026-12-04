import type { MetadataRoute } from 'next';
import { ARTICLES } from '@/features/education/articles';
import { getSiteUrl } from '@/lib/site-url';

const STATIC_ROUTES = [
  { path: '', changeFrequency: 'weekly' as const, priority: 1 },
  { path: '/scan', changeFrequency: 'weekly' as const, priority: 0.9 },
  { path: '/map', changeFrequency: 'weekly' as const, priority: 0.9 },
  { path: '/history', changeFrequency: 'weekly' as const, priority: 0.6 },
  { path: '/leaderboard', changeFrequency: 'daily' as const, priority: 0.7 },
  { path: '/tukar-poin', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/artikel', changeFrequency: 'weekly' as const, priority: 0.8 },
  { path: '/tentang', changeFrequency: 'monthly' as const, priority: 0.7 },
];

const SITE_LAST_UPDATED = new Date('2026-12-04T00:00:00.000Z');

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();

  const mainEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((route) => ({
    url: `${siteUrl}${route.path}`,
    lastModified: SITE_LAST_UPDATED,
    changeFrequency: route.changeFrequency,
    priority: route.priority,
  }));

  const articleEntries: MetadataRoute.Sitemap = ARTICLES.map((article) => ({
    url: `${siteUrl}/artikel/${article.slug}`,
    lastModified: new Date(`${article.updated}T00:00:00.000Z`),
    changeFrequency: 'monthly',
    priority: 0.7,
  }));

  return [...mainEntries, ...articleEntries];
}
