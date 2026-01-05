import { Article, FetchParams, SourceResult } from '@/lib/types';
import { fetchFromRss } from '@/lib/sources/rss';

function normalizeAndSort(articles: Article[]): Article[] {
  const withDate = articles.map((a) => ({
    ...a,
    publishedAt: a.publishedAt || new Date(0).toISOString(),
  }));
  return withDate.sort((a, b) => {
    const da = new Date(a.publishedAt!).getTime();
    const db = new Date(b.publishedAt!).getTime();
    return db - da;
  });
}

function dedupe(articles: Article[]): Article[] {
  const seen = new Set<string>();
  const out: Article[] = [];
  for (const a of articles) {
    const key = (a.url || a.title).toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(a);
  }
  return out;
}

const SOURCE_MAP = {
  rss: fetchFromRss,
} as const;

type SourceKey = keyof typeof SOURCE_MAP;

function resolveSources(requested?: string[]): SourceKey[] {
  const all: SourceKey[] = ['rss'];
  if (!requested || requested.length === 0) return all;
  const set = new Set(requested.map((s) => s.toLowerCase()));
  return all.filter((s) => set.has(s));
}

export async function aggregateNews(params: FetchParams): Promise<SourceResult> {
  const enabled = resolveSources(params.sources as any);
  const tasks = enabled.map((k) => {
    const fn = SOURCE_MAP[k];
    return fn(params);
  });
  const settled = await Promise.allSettled(tasks);

  let all: Article[] = [];
  for (const r of settled) {
    if (r.status === 'fulfilled') all = all.concat(r.value.articles);
  }

  const deduped = dedupe(all);
  const sorted = normalizeAndSort(deduped);

  const pageSize = params.pageSize ?? 20;
  const page = params.page ?? 1;
  const start = (page - 1) * pageSize;
  const end = start + pageSize;

  return { articles: sorted.slice(start, end), total: sorted.length };
}
