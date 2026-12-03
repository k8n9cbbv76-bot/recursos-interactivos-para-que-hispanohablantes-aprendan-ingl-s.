/** Canal RSS del blog (para lectores de noticias y Feedly): /rss.xml */
import type { APIRoute } from 'astro';
import { SITE } from '../config/site';
import { getCollection } from 'astro:content';
import { sortByDate } from '../lib/blog';

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const GET: APIRoute = async ({ site }) => {
  const base = (site ?? new URL(SITE.url)).href;
  const posts = sortByDate(await getCollection('blog', ({ data }) => !data.draft)).slice(0, 30);
  const items = posts
    .map((p) => {
      const url = new URL(`/blog/${p.id}/`, base).href;
      return `    <item>
      <title>${escape(p.data.heading ?? p.data.title)}</title>
      <link>${url}</link>
      <guid isPermaLink="true">${url}</guid>
      <description>${escape(p.data.description)}</description>
      <pubDate>${p.data.pubDate.toUTCString()}</pubDate>
    </item>`;
    })
    .join('\n');
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${escape(SITE.name)} · Blog</title>
    <link>${new URL('/blog/', base).href}</link>
    <atom:link href="${new URL('/rss.xml', base).href}" rel="self" type="application/rss+xml" />
    <description>${escape(SITE.tagline)}</description>
    <language>es</language>
${items}
  </channel>
</rss>
`;
  return new Response(xml, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
