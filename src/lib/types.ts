export type Article = {
  id: string;
  title: string;
  description?: string;
  url: string;
  sourceName: string;
  sourceId?: string;
  author?: string;
  publishedAt?: string; // ISO string
  imageUrl?: string;
  category?: string;
  language?: string;
  country?: string;
};

export type FetchParams = {
  q?: string;
  category?: string;
  page?: number;
  pageSize?: number;
  country?: string; // e.g., 'in'
  language?: string; // e.g., 'en'
  sources?: string[]; // optional
  region?: string; // e.g., 'us', 'uk', 'in'
};

export type SourceResult = {
  articles: Article[];
  total?: number;
};
