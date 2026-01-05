News Aggregator

A modern, colorful news aggregator application built with Next.js that fetches and displays news from multiple RSS sources including The Verge and Times of India. The application features language and region selection, category filtering, and a responsive UI with dark/light mode support.

## Features

- **Multi-source RSS feeds**: Aggregates news from various sources including The Verge, Times of India, BBC, CNN, and more
- **Language Selection**: Choose news in English, Spanish, French, German, Japanese, or Chinese
- **Region Selection**: Filter news by region (US, UK, India, Canada, Australia, Germany, France, Japan, Brazil, China, Italy, Mexico, South Africa, South Korea, Russia, Singapore, Netherlands, Sweden, Norway, Denmark)
- **Category Filtering**: Browse news by category (Business, Entertainment, Technology, Sports, Health, Science, General)
- **Search Functionality**: Search through news articles by keywords
- **Responsive Design**: Works on mobile, tablet, and desktop devices
- **Dark/Light Mode**: Toggle between color themes
- **Dynamic Google News Source**: Generates news feeds on-the-fly for almost any Region + Language combination.
- **Source Logo Fallback**: Automatically fetches official source logos to ensure every article has a high-quality image.
- **Image Proxy**: Securely loads and displays article images
- **Prioritized Sources**: Enhanced support for The Verge and Times of India content

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
