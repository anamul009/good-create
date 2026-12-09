// sitemap.xml for search engines: every public page in both languages, with hreflang pairs.
import type { APIRoute } from 'astro';
import { getContent } from '../data/site';

const paths = (): string[] => {
  const { solutions, news } = getContent('ja');
  return [
    '/', '/technology/', '/solutions/', ...solutions.map((s) => `/solutions/${s.slug}/`), '/solutions/atcreator/', '/solutions/web/',
    '/company/', '/news/', ...news.map((n) => `/news/${n.slug}/`), '/trust/', '/contact/', '/privacy/', '/sitemap/',
  ];
};

export const GET: APIRoute = ({ site }) => {
  const abs = (p: string) => new URL(p, site).href;
  const urls = paths().flatMap((p) => {
    const ja = abs(p), en = abs(`/en${p}`);
    const alt = `<xhtml:link rel="alternate" hreflang="ja" href="${ja}"/><xhtml:link rel="alternate" hreflang="en" href="${en}"/><xhtml:link rel="alternate" hreflang="x-default" href="${ja}"/>`;
    return [`<url><loc>${ja}</loc>${alt}</url>`, `<url><loc>${en}</loc>${alt}</url>`];
  });
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`;
  return new Response(xml, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
