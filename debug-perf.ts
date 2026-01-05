
import Parser from 'rss-parser';

const parser = new Parser({
    timeout: 3000,
});

const feeds = [
    // Spanish (New)
    'https://cnnespanol.cnn.com/feed',
    'https://www.clarin.com/rss/',
    'https://elpais.com/rss/elpais/portada.xml',
    'https://www.elmundo.es/rss/portada.xml',
    // Technology
    'https://www.theverge.com/rss/index.xml',
    'https://www.theverge.com/rss/tech/index.xml',
    'https://techcrunch.com/feed/',
    'https://feeds.bbci.co.uk/news/technology/rss.xml',
    'https://www.wired.com/feed/rss',
];

async function checkFeed(url: string) {
    const start = Date.now();
    try {
        await parser.parseURL(url);
        const duration = Date.now() - start;
        console.log(`[SUCCESS] ${duration}ms - ${url}`);
    } catch (e: any) {
        const duration = Date.now() - start;
        console.log(`[FAILED] ${duration}ms - ${url}: ${e.message}`);
    }
}

async function run() {
    console.log('Testing optimized feeds...');
    await Promise.all(feeds.map(checkFeed));
}

run();
