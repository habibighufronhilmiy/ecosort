import { describe, it, expect } from 'vitest';
import { ARTICLES, getArticle, getRelatedArticles } from '../../../src/features/education/articles';

describe('education articles', () => {
  it('has at least three articles', () => {
    expect(ARTICLES.length).toBeGreaterThanOrEqual(3);
  });

  it('uses unique slugs', () => {
    const slugs = ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it('uses url-safe english slugs', () => {
    for (const article of ARTICLES) {
      expect(article.slug, article.title).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    }
  });

  it('fills every required field', () => {
    for (const article of ARTICLES) {
      expect(article.title.trim().length, article.slug).toBeGreaterThan(0);
      expect(article.summary.trim().length, article.slug).toBeGreaterThan(20);
      expect(article.sections.length, article.slug).toBeGreaterThan(0);
      expect(article.sources.length, article.slug).toBeGreaterThan(0);
      expect(article.minutes, article.slug).toBeGreaterThan(0);
      expect(article.updated, article.slug).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    }
  });

  it('gives every section a heading and body', () => {
    for (const article of ARTICLES) {
      for (const section of article.sections) {
        expect(section.heading.trim().length, `${article.slug} section heading`).toBeGreaterThan(0);
        const hasContent = section.paragraphs.length > 0 || (section.steps?.length ?? 0) > 0;
        expect(hasContent, `${article.slug} / ${section.heading}`).toBe(true);
      }
    }
  });

  it('never repeats a heading inside one article', () => {
    for (const article of ARTICLES) {
      const headings = article.sections.map((s) => s.heading);
      expect(new Set(headings).size, article.slug).toBe(headings.length);
    }
  });

  it('does not cite a source without a label', () => {
    for (const article of ARTICLES) {
      for (const source of article.sources) {
        expect(source.label.trim().length, article.slug).toBeGreaterThan(0);
      }
    }
  });

  it('finds an article by slug and rejects unknown slugs', () => {
    expect(getArticle(ARTICLES[0].slug)?.title).toBe(ARTICLES[0].title);
    expect(getArticle('tidak-ada')).toBeUndefined();
  });

  it('suggests related articles without returning the current one', () => {
    for (const article of ARTICLES) {
      const related = getRelatedArticles(article.slug);
      expect(related.map((r) => r.slug)).not.toContain(article.slug);
      expect(related.length).toBeLessThanOrEqual(2);
    }
  });

  it('returns no related articles for an unknown slug', () => {
    expect(getRelatedArticles('tidak-ada')).toEqual([]);
  });
});