import { NextRequest, NextResponse } from 'next/server';
import { aggregateNews } from '@/lib/aggregate';

export const revalidate = 300; // cache for 5 minutes

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const q = searchParams.get('q') || undefined;
    const page = parseInt(searchParams.get('page') || '1', 10);
    const pageSize = parseInt(searchParams.get('pageSize') || '20', 10);
    const category = searchParams.get('category') || undefined;
    const country = searchParams.get('country') || 'in';
    const language = searchParams.get('language') || 'en';
    const sourcesParam = searchParams.get('sources') || '';
    const sources = sourcesParam
      ? sourcesParam.split(',').map((s) => s.trim()).filter(Boolean)
      : undefined;
    
    const region = searchParams.get('region') || undefined;

    const result = await aggregateNews({ q, page, pageSize, category, country, language, sources, region });
    return NextResponse.json(result, { status: 200 });
  } catch (e: any) {
    return NextResponse.json({ articles: [], error: e?.message || 'Failed to fetch news' }, { status: 500 });
  }
}
