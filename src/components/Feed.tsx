"use client";

import React, { useEffect, useMemo, useRef, useState } from 'react';
import ArticleCard from '@/components/ArticleCard';
import type { Article } from '@/lib/types';
import { useDebounce } from '@/hooks/useDebounce';

const SOURCE_OPTIONS = [
  { key: 'rss', label: 'RSS' },
] as const;

const CATEGORIES = ['business', 'entertainment', 'general', 'health', 'science', 'sports', 'technology'] as const;

export default function Feed() {
  const [q, setQ] = useState('');
  const debouncedQ = useDebounce(q, 500);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [articles, setArticles] = useState<Article[]>([]);
  const [total, setTotal] = useState(0);
  const [sources, setSources] = useState<string[]>(['rss']);
  const [language, setLanguage] = useState<string>('en');
  const [region, setRegion] = useState<string>('in');
  const [category, setCategory] = useState<string>('');
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const pageSize = 20;

  const params = useMemo(() => {
    const sp = new URLSearchParams();
    if (debouncedQ) sp.set('q', debouncedQ);
    sp.set('page', String(page));
    sp.set('pageSize', String(pageSize));
    sp.set('country', region);
    sp.set('language', language);
    if (sources.length) sp.set('sources', sources.join(','));
    if (category) sp.set('category', category);
    sp.set('region', region);
    return sp.toString();
  }, [debouncedQ, page, sources, category, language, region]);

  useEffect(() => {
    let cancelled = false;
    async function run() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(`/api/news?${params}`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        if (!cancelled) {
          setArticles((prev) => page === 1 ? (data.articles || []) : prev.concat(data.articles || []));
          setTotal(data.total || 0);
        }
      } catch (e: any) {
        if (!cancelled) setError(e?.message || 'Failed to load');
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    run();
    return () => { cancelled = true; };
  }, [params]);

  // Reset to page 1 on filter change - REMOVED useEffect to prevent double fetch
  // Instead, we reset page manually in handlers

  // Infinite scroll
  useEffect(() => {
    const el = sentinelRef.current;
    if (!el) return;
    const observer = new IntersectionObserver((entries) => {
      const first = entries[0];
      const totalPages = Math.max(1, Math.ceil(total / pageSize));
      if (first.isIntersecting && !loading && page < totalPages) {
        setPage((p) => p + 1);
      }
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [loading, page, total]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setQ(e.target.value);
    setPage(1);
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setCategory(e.target.value);
    setPage(1);
  };

  const handleLanguageChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setLanguage(e.target.value);
    setPage(1);
  };

  const handleRegionChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setRegion(e.target.value);
    setPage(1);
  };

  return (
    <div className="w-full">
      <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-gray-800 dark:to-gray-700 shadow-lg">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-8">
          <div className="sm:col-span-4">
            <input
              value={q}
              onChange={handleSearchChange}
              placeholder="Search news..."
              className="w-full rounded-lg border border-indigo-200 bg-white px-4 py-3 text-sm outline-none ring-2 ring-indigo-100 focus:ring-2 focus:ring-indigo-500 dark:border-gray-700 dark:bg-gray-800 dark:ring-gray-700 dark:focus:ring-indigo-500 transition-all duration-200"
            />
          </div>
          <div className="sm:col-span-2">
            <select
              value={category}
              onChange={handleCategoryChange}
              className="w-full rounded-lg border border-indigo-200 bg-white px-4 py-3 text-sm dark:border-gray-700 dark:bg-gray-800 transition-all duration-200"
            >
              <option value="">All categories</option>
              {CATEGORIES.map((c) => (
                <option key={c} value={c} className="capitalize">{c}</option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-1">
            <select
              value={language}
              onChange={handleLanguageChange}
              className="w-full rounded-lg border border-indigo-200 bg-white px-4 py-3 text-sm dark:border-gray-700 dark:bg-gray-800 transition-all duration-200"
            >
              <option value="en">English</option>
              <option value="es">Spanish</option>
              <option value="fr">French</option>
              <option value="de">German</option>
              <option value="ja">Japanese</option>
              <option value="zh">Chinese</option>
              <option value="pt">Portuguese</option>
              <option value="it">Italian</option>
              <option value="ru">Russian</option>
              <option value="nl">Dutch</option>
            </select>
          </div>
          <div className="sm:col-span-1">
            <select
              value={region}
              onChange={handleRegionChange}
              className="w-full rounded-lg border border-indigo-200 bg-white px-4 py-3 text-sm dark:border-gray-700 dark:bg-gray-800 transition-all duration-200"
            >
              <option value="us">United States</option>
              <option value="gb">United Kingdom</option>
              <option value="in">India</option>
              <option value="ca">Canada</option>
              <option value="au">Australia</option>
              <option value="de">Germany</option>
              <option value="fr">France</option>
              <option value="jp">Japan</option>
              <option value="br">Brazil</option>
              <option value="cn">China</option>
              <option value="it">Italy</option>
              <option value="mx">Mexico</option>
              <option value="za">South Africa</option>
              <option value="kr">South Korea</option>
              <option value="ru">Russia</option>
              <option value="sg">Singapore</option>
              <option value="nl">Netherlands</option>
              <option value="se">Sweden</option>
              <option value="no">Norway</option>
              <option value="dk">Denmark</option>
            </select>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-900/10 dark:text-red-300">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {articles.map((a) => (
          <ArticleCard key={a.id} article={a} />
        ))}
      </div>

      <div ref={sentinelRef} className="h-10 w-full" />

      {loading && (
        <div className="py-6 text-center text-sm text-zinc-500 dark:text-zinc-400">Loading…</div>
      )}

      <div className="mt-4 text-center text-xs text-zinc-500 dark:text-zinc-400">
        Page {page} / {totalPages}
      </div>
    </div>
  );
}
