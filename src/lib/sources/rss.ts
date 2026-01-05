
import Parser from 'rss-parser';
import { Article, FetchParams, SourceResult } from '@/lib/types';

const parser = new Parser({
  timeout: 5000,
  customFields: {
    item: [
      ['media:thumbnail', 'mediaThumbnail'],
      ['media:content', 'mediaContent'],
      ['enclosure', 'enclosure'],
    ],
  },
});

function extractImage(item: any): string | undefined {
  // 1) Custom fields from rss-parser configuration
  if (item.mediaThumbnail && item.mediaThumbnail['$'] && item.mediaThumbnail['$'].url) {
    return item.mediaThumbnail['$'].url;
  }
  if (item.mediaThumbnail && item.mediaThumbnail.url) {
    return item.mediaThumbnail.url;
  }

  // media:content might be an object or an array
  if (item.mediaContent) {
    if (Array.isArray(item.mediaContent)) {
      const url = item.mediaContent.find((m: any) => m['$'] && m['$'].url)?.$?.url;
      if (url) return url;
      // Sometimes it's directly in the object in the array?
      const directUrl = item.mediaContent.find((m: any) => m.url)?.url;
      if (directUrl) return directUrl;
    } else {
      if (item.mediaContent['$'] && item.mediaContent['$'].url) {
        return item.mediaContent['$'].url;
      }
      if (item.mediaContent.url) {
        return item.mediaContent.url;
      }
    }
  }

  // 2) Enclosure
  if (item.enclosure && item.enclosure.url) {
    // Check if it's an image
    const type = item.enclosure.type;
    if (!type || type.startsWith('image')) {
      return item.enclosure.url;
    }
  }

  // 3) Fallback: Standard known locations just in case customFields didn't catch them
  if (item['media:content']?.url) return item['media:content'].url as string;
  if (item['media:thumbnail']?.url) return item['media:thumbnail'].url as string;

  // 4) Parse HTML content
  const html: string = item['content:encoded'] || item.content || item.description || '';
  if (html) {
    const m = html.match(/<img[^>]+src=["']([^"']+)["'][^>]*>/i);
    if (m && m[1]) return m[1];
  }

  return undefined;
}

function mapItem(item: any, sourceName: string): Article {
  // Google news items usually have source in the title "Title - Source"
  let title = item.title || '';
  let cleanSource = sourceName;

  const separatorIndex = title.lastIndexOf(' - ');
  if (separatorIndex > 0) {
    cleanSource = title.substring(separatorIndex + 3);
    title = title.substring(0, separatorIndex);
  }

  return {
    id: item.guid || item.link || Math.random().toString(36).substring(7),
    title: title,
    description: item.contentSnippet || item.content || undefined,
    url: item.link,
    sourceName: cleanSource,
    publishedAt: item.isoDate ?? undefined,
    imageUrl: extractImage(item),
    language: undefined,
    country: undefined,
  };
}

/**
 * Generates a dynamic Google News RSS URL based on category, region, and language.
 */
function getGoogleNewsUrl(category?: string, region: string = 'us', language: string = 'en'): string {
  // Map 'uk' to 'GB' for Google News if necessary, though 'uk' often works, standard ISO is 'GB'
  const gl = region.toLowerCase() === 'uk' ? 'GB' : region.toUpperCase();

  // Construct language-region code (e.g., en-US, pt-BR)
  const lang = language.toLowerCase();
  const hl = `${lang}-${gl}`;
  const ceid = `${gl}:${lang}`;

  const queryParams = new URLSearchParams({
    hl: hl,
    gl: gl,
    ceid: ceid
  });

  const baseUrl = 'https://news.google.com/rss';

  // If category is provided, use search
  if (category) {
    queryParams.append('q', category);
    return `${baseUrl}/search?${queryParams.toString()}`;
  }

  // If query 'q' (from FetchParams) was passed as category (it's not, strictly, but conceptually similar) -> handled in main func
  // Default to top stories
  return `${baseUrl}?${queryParams.toString()}`;
}


// --- DOMAIN GUESSING AND LOGO LOGIC ---
const KNOWN_DOMAINS: Record<string, string> = {
  'The New York Times': 'nytimes.com',
  'Wall Street Journal': 'wsj.com',
  'The Washington Post': 'washingtonpost.com',
  'Los Angeles Times': 'latimes.com',
  'USA Today': 'usatoday.com',
  'BBC News': 'bbc.com',
  'BBC': 'bbc.com',
  'CNN': 'cnn.com',
  'Fox News': 'foxnews.com',
  'NBC News': 'nbcnews.com',
  'ABC News': 'abcnews.go.com',
  'CBS News': 'cbsnews.com',
  'The Guardian': 'theguardian.com',
  'Al Jazeera': 'aljazeera.com',
  'Reuters': 'reuters.com',
  'Bloomberg': 'bloomberg.com',
  'TechCrunch': 'techcrunch.com',
  'The Verge': 'theverge.com',
  'Wired': 'wired.com',
  'Ars Technica': 'arstechnica.com',
  'Polygon': 'polygon.com',
  'IGN': 'ign.com',
  'GameSpot': 'gamespot.com',
  'ESPN': 'espn.com',
  'Bleacher Report': 'bleacherreport.com',
  'Gizmodo': 'gizmodo.com',
  'Engadget': 'engadget.com',
};

function guessDomain(sourceName: string): string {
  if (KNOWN_DOMAINS[sourceName]) return KNOWN_DOMAINS[sourceName];
  // Simple heuristic: remove spaces, lowercase, add .com
  return sourceName.replace(/[^a-zA-Z0-9]/g, '').toLowerCase() + '.com';
}

function getLogoUrl(sourceName: string): string {
  const domain = guessDomain(sourceName);
  // Use Google's favicon service which is high quality and reliable
  return `https://t3.gstatic.com/faviconV2?client=SOCIAL&type=FAVICON&fallback_opts=TYPE,SIZE,URL&url=http://${domain}&size=128`;
}

/**
 * Fetches the OG image for an article. 
 */
async function enrichingImage(article: Article): Promise<Article> {
  // If we already have an image and it's NOT a google placeholder, keep it
  if (article.imageUrl && !article.imageUrl.includes('lh3.googleusercontent.com')) {
    return article;
  }

  // 1. Try to scrape OG image (but avoid Google placeholders)
  // We keep this because some direct RSS feeds might be used later, or sometimes Google might link directly (rarely)
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 1500);

    const res = await fetch(article.url, {
      signal: controller.signal,
      redirect: 'follow',
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)',
      }
    });

    clearTimeout(timeoutId);

    if (res.ok) {
      const html = await res.text();
      const match = html.match(/<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i);
      if (match && match[1]) {
        const img = match[1];
        // Filter out Google placeholder
        if (!img.includes('lh3.googleusercontent.com') && !img.includes('google_logo')) {
          return { ...article, imageUrl: img };
        }
      }
    }
  } catch (e) {
    // Ignore scraping errors
  }

  // 2. Fallback to Source Logo if scraping failed or returned placeholder
  const logo = getLogoUrl(article.sourceName || '');
  return { ...article, imageUrl: logo };
}

export async function fetchFromRss(params: FetchParams): Promise<SourceResult> {
  const category = params.category;
  const region = params.region || 'us';
  const language = params.language || 'en';
  const query = params.q;

  let targetQuery = query;
  if (!targetQuery && category) {
    targetQuery = category;
  }

  const url = getGoogleNewsUrl(targetQuery, region, language);

  try {
    const feed = await parser.parseURL(url);
    const items = (feed.items || []).map((i) => mapItem(i, 'Google News'));

    // Filter duplicates
    const uniqueItems = Array.from(new Map(items.map(item => [item.url, item])).values());

    // Pagination selection BEFORE enrichment to save resources
    const pageSize = params.pageSize ?? 20;
    const page = params.page ?? 1;
    const start = (page - 1) * pageSize;
    const end = start + pageSize;

    const slicedItems = uniqueItems.slice(start, end);

    // Enrich with images in parallel
    const enrichedItems = await Promise.all(slicedItems.map(item => enrichingImage(item)));

    return {
      articles: enrichedItems,
      total: uniqueItems.length
    };

  } catch (error) {
    console.error(`Error fetching RSS feed from ${url}:`, error);
    return { articles: [], total: 0 };
  }
}
