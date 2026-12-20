import { SITE, type BlogPost } from './site';

const decodeXmlEntities = (value: string): string =>
  value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'");

const estimateReadingTime = (rawHtml: string): string | undefined => {
  const plain = decodeXmlEntities(rawHtml)
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!plain) return undefined;
  const words = plain.split(' ').filter(Boolean).length;
  const minutes = Math.max(1, Math.round(words / 200));
  return `${minutes} min read`;
};

const shortDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const longDateFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

let cachedPosts: Promise<BlogPost[]> | null = null;

export const getBlogPosts = async (limit?: number): Promise<BlogPost[]> => {
  if (!cachedPosts) {
    cachedPosts = (async () => {
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 5000);

      try {
        const response = await fetch(SITE.blogRssUrl, { signal: controller.signal });
        if (!response.ok) return SITE.fallbackPosts;

        const xml = await response.text();
        const items = Array.from(xml.matchAll(/<item>([\s\S]*?)<\/item>/g));
        const parsed: BlogPost[] = [];

        for (const match of items) {
          const block = match[1];
          const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
          const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
          const pubDateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
          const descMatch = block.match(/<description>([\s\S]*?)<\/description>/);
          if (!titleMatch || !linkMatch) continue;

          const title = decodeXmlEntities(titleMatch[1].trim());
          const url = decodeXmlEntities(linkMatch[1].trim());
          const rawDate = pubDateMatch ? new Date(pubDateMatch[1].trim()) : null;
          const validDate = rawDate && !Number.isNaN(rawDate.getTime()) ? rawDate : null;
          const readingTime = descMatch ? estimateReadingTime(descMatch[1]) : undefined;

          parsed.push({
            title,
            url,
            date: validDate ? shortDateFormatter.format(validDate) : 'Recent',
            dateLabel: validDate ? longDateFormatter.format(validDate) : 'Recent post',
            readingTime,
          });
        }

        return parsed.length > 0 ? parsed : SITE.fallbackPosts;
      } catch {
        return SITE.fallbackPosts;
      } finally {
        clearTimeout(timeout);
      }
    })();
  }

  const all = await cachedPosts;
  return typeof limit === 'number' ? all.slice(0, limit) : all;
};
