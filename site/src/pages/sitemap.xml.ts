import type { APIRoute } from 'astro';
import { projects } from '../content/site';
// every indexable page, home first; built from the same list the pages come from, so new projects appear on their own
export const GET: APIRoute = ({ site }) => {
  const paths = ['/', '/projects/', '/services/', '/nursery/', '/about/', '/contact/', ...projects.map((p) => `/projects/${p.slug}/`)];
  const today = new Date().toISOString().slice(0, 10);
  const body = paths.map((p) => `  <url><loc>${new URL(p, site)}</loc><lastmod>${today}</lastmod><priority>${p === '/' ? '1.0' : p.split('/').length > 3 ? '0.7' : '0.8'}</priority></url>`).join('\n');
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${body}\n</urlset>\n`, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
