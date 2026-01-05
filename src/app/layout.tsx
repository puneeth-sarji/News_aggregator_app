import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import ThemeProvider from "@/components/ThemeProvider";
import { BookmarkProvider } from "@/context/BookmarkContext";
import Header from "@/components/Header";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "News Aggregator",
  description: "A modern, colorful news aggregator application that fetches and displays news from multiple RSS sources including The Verge and Times of India. Features include language and region selection, category filtering, and a responsive UI with dark/light mode support.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`} suppressHydrationWarning>
        {/* Set theme before hydration to avoid FOUC and ensure dark variant works */}
        <script
          dangerouslySetInnerHTML={{
            __html: `(() => { try { const k='theme_v1'; const s=localStorage.getItem(k); const m=window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches; const dark = s ? s==='dark' : m; document.documentElement.classList.toggle('dark', dark); } catch(e){} })();`,
          }}
        />
        <ThemeProvider>
          <BookmarkProvider>
            <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-100 font-sans dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">
              <main className="mx-auto max-w-5xl px-4 py-8 md:py-10">
                <Header />
                {children}
              </main>
            </div>
          </BookmarkProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
