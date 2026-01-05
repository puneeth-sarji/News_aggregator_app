"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import ThemeToggle from "@/components/ThemeToggle";

export default function Header() {
    const pathname = usePathname();

    return (
        <header className="mb-8 text-center">
            <div className="inline-block bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 text-transparent bg-clip-text">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
                    News Aggregator
                </h1>
            </div>
            <p className="mt-2 text-lg text-gray-600 dark:text-gray-300">
                Stay updated with the latest news from multiple sources
            </p>

            <div className="mt-6 flex flex-col items-center gap-4">
                <nav className="flex items-center gap-2 rounded-full bg-white/50 p-1 shadow-sm backdrop-blur-sm dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700">
                    <Link
                        href="/"
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${pathname === '/'
                                ? 'bg-indigo-500 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                            }`}
                    >
                        Home
                    </Link>
                    <Link
                        href="/bookmarks"
                        className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${pathname === '/bookmarks'
                                ? 'bg-indigo-500 text-white shadow-md'
                                : 'text-gray-600 hover:bg-gray-100 dark:text-gray-300 dark:hover:bg-gray-700'
                            }`}
                    >
                        Bookmarks
                    </Link>
                </nav>

                <ThemeToggle />
            </div>
        </header>
    );
}
