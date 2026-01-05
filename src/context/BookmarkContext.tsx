"use client";

import React, { createContext, useContext, useEffect, useState } from 'react';
import { Article } from '@/lib/types';

type BookmarkContextType = {
    bookmarks: Article[];
    addBookmark: (article: Article) => void;
    removeBookmark: (id: string) => void;
    isBookmarked: (id: string) => boolean;
};

const BookmarkContext = createContext<BookmarkContextType | undefined>(undefined);

const STORAGE_KEY = 'saved_articles_v2';

export function BookmarkProvider({ children }: { children: React.ReactNode }) {
    const [bookmarks, setBookmarks] = useState<Article[]>([]);
    const [isInitialized, setIsInitialized] = useState(false);

    useEffect(() => {
        // Load from local storage
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                setBookmarks(JSON.parse(stored));
            }
        } catch (e) {
            console.error('Failed to load bookmarks', e);
        }
        setIsInitialized(true);
    }, []);

    useEffect(() => {
        if (!isInitialized) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(bookmarks));
        } catch (e) {
            console.error('Failed to save bookmarks', e);
        }
    }, [bookmarks, isInitialized]);

    const addBookmark = (article: Article) => {
        setBookmarks((prev) => {
            if (prev.some((a) => a.id === article.id)) return prev;
            return [...prev, article];
        });
    };

    const removeBookmark = (id: string) => {
        setBookmarks((prev) => prev.filter((a) => a.id !== id));
    };

    const isBookmarked = (id: string) => {
        return bookmarks.some((a) => a.id === id);
    };

    return (
        <BookmarkContext.Provider value={{ bookmarks, addBookmark, removeBookmark, isBookmarked }}>
            {children}
        </BookmarkContext.Provider>
    );
}

export function useBookmarks() {
    const context = useContext(BookmarkContext);
    if (context === undefined) {
        throw new Error('useBookmarks must be used within a BookmarkProvider');
    }
    return context;
}
