export type ArticleCategory = 'pemilahan' | 'daur-ulang' | 'b3';

export type ArticleSection = {
  heading: string;
  paragraphs: string[];
  steps?: string[];
};

export type ArticleSource = {
  label: string;
  url?: string;
};

export type Article = {
  slug: string;
  title: string;
  summary: string;
  category: ArticleCategory;
  minutes: number;
  updated: string;
  sections: ArticleSection[];
  sources: ArticleSource[];
};