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
  category: 'pemilahan' | 'daur-ulang' | 'b3';
  minutes: number;
  updated: string;
  sections: ArticleSection[];
  sources: ArticleSource[];
};