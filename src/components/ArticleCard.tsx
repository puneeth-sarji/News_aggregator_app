"use client";

import React, { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import { Article } from '@/lib/types';
import { Bookmark, BookmarkCheck, ImageOff } from 'lucide-react';

function getImageUrl(url?: string): string | null {
  if (!url) return null;

  try {
    // Skip data URLs
    if (url.startsWith('data:')) return url;

    // Handle protocol-relative URLs
    const absoluteUrl = url.startsWith('//')
      ? `https:${url}`
      : url.startsWith('http')
        ? url
        : `https://${url}`;

    const parsed = new URL(absoluteUrl);

    // Force HTTPS
    parsed.protocol = 'https:';

    // Handle common CDN optimizations
    if (parsed.hostname === 'ichef.bbci.co.uk' && !parsed.searchParams.has('quality')) {
      parsed.searchParams.set('quality', '85');
      parsed.searchParams.set('webp', 'true');
    }

    // Proxy through internal API to bypass CORS / hot-link restrictions
    return `/api/image?url=${encodeURIComponent(parsed.toString())}`;
  } catch (e) {
    console.warn('Invalid image URL:', url, e);
    return null;
  }
}

import { useBookmarks } from '@/context/BookmarkContext';

type Props = {
  article: Article;
};

export default function ArticleCard({ article }: Props) {
  const { isBookmarked, addBookmark, removeBookmark } = useBookmarks();
  const saved = isBookmarked(article.id);

  const handleToggleSave = () => {
    if (saved) {
      removeBookmark(article.id);
    } else {
      addBookmark(article);
    }
  };
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [currentUrl, setCurrentUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!article.imageUrl) return;
    const proxied = getImageUrl(article.imageUrl);
    setCurrentUrl(proxied);
  }, [article.imageUrl]);

  const handleError = () => {
    if (!currentUrl) return;

    // If proxy failed, try direct image URL once
    if (currentUrl.startsWith('/api/image')) {
      console.warn('Proxy failed, retrying direct URL');
      setCurrentUrl(article.imageUrl ?? null);
      setIsLoading(true);
      return;
    }

    console.warn('Failed to load image:', currentUrl);
    setHasError(true);
    setIsLoading(false);
  };

  const handleLoad = () => {
    setIsLoading(false);
    setHasError(false);
  };
  return (
    <div className="card-hover group relative block rounded-xl border border-gray-200 bg-white p-5 shadow-lg transition-all duration-300 hover:shadow-xl hover:-translate-y-1 dark:border-gray-700 dark:bg-gray-800 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/20 to-purple-50/20 dark:from-indigo-900/10 dark:to-purple-900/10 -z-10"></div>
      <button
        aria-label={saved ? 'Unsave article' : 'Save article'}
        onClick={handleToggleSave}
        className="absolute right-3 top-3 rounded-full bg-gradient-to-r from-indigo-500 to-purple-500 p-2 text-white shadow-md hover:from-indigo-600 hover:to-purple-600 transition-all duration-200 transform hover:scale-105"
      >
        {saved ? <BookmarkCheck size={18} /> : <Bookmark size={18} />}
      </button>
      <a href={article.url} target="_blank" rel="noopener noreferrer" className="block">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="relative h-40 w-full md:w-40 flex-none overflow-hidden rounded-xl bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600">
            {currentUrl && !hasError ? (
              <>
                {isLoading && (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-200 dark:bg-gray-700">
                    <div className="h-8 w-8 animate-spin rounded-full border-2 border-indigo-500 border-t-transparent"></div>
                  </div>
                )}
                <img
                  src={currentUrl ?? undefined}
                  alt={article.title}
                  referrerPolicy="no-referrer"
                  loading="lazy"
                  onError={handleError}
                  onLoad={handleLoad}
                  className="h-full w-full object-cover"
                  style={{
                    opacity: isLoading ? 0 : 1,
                    transition: 'opacity 0.2s ease-in-out',
                  }}
                />
              </>
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 text-gray-400">
                <ImageOff className="h-10 w-10" />
              </div>
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 className="text-lg font-bold text-gray-900 group-hover:text-indigo-600 dark:text-gray-100 dark:group-hover:text-indigo-300 transition-colors duration-200 line-clamp-2">
              {article.title}
            </h3>
            {article.description && (
              <p className="mt-2 line-clamp-3 text-gray-600 dark:text-gray-300">
                {article.description}
              </p>
            )}
            <div className="mt-4 flex items-center justify-between text-xs">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-200">
                {article.sourceName}
              </span>
              {article.publishedAt && (
                <span className="text-gray-500 dark:text-gray-400">
                  {new Date(article.publishedAt).toLocaleDateString()}
                </span>
              )}
            </div>
          </div>
        </div>
      </a>
    </div>
  );
}
