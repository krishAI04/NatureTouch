import type { APIRoute } from 'astro';
// robots.txt points crawlers at the sitemap on whatever domain astro.config.mjs names
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site)}\n`, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
