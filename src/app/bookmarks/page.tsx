"use client";

import React from 'react';
import { useBookmarks } from '@/context/BookmarkContext';
import ArticleCard from '@/components/ArticleCard';
import { Bookmark } from 'lucide-react';
import Link from 'next/link';

export default function BookmarksPage() {
    const { bookmarks } = useBookmarks();

    if (bookmarks.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="mb-6 rounded-full bg-indigo-50 p-6 dark:bg-gray-800">
                    <Bookmark className="h-12 w-12 text-indigo-400" />
                </div>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">No bookmarks yet</h2>
                <p className="mt-2 max-w-sm text-gray-600 dark:text-gray-400">
                    Save articles you want to read later by clicking the bookmark icon on any news card.
                </p>
                <Link
                    href="/"
                    className="mt-8 rounded-full bg-indigo-500 px-6 py-2.5 text-sm font-semibold text-white shadow-md hover:bg-indigo-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-500"
                >
                    Browse News
                </Link>
            </div>
        );
    }

    return (
        <div>
            <div className="mb-8 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                    Saved Articles <span className="ml-2 text-sm font-normal text-gray-500">({bookmarks.length})</span>
                </h2>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {bookmarks.map((article) => (
                    <ArticleCard key={article.id} article={article} />
                ))}
            </div>
        </div>
    );
}
