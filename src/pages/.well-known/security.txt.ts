// /.well-known/security.txt (RFC 9116, docs/SEO-ANALYTICS.md): where to report a vulnerability in
// the site or in one of the open source libraries. Expires is a year after each build.
import type { APIRoute } from 'astro';
import { site } from '../../config/site';
import { securityTxt } from '../../lib/security-txt';

export const GET: APIRoute = () =>
  new Response(securityTxt(new Date(), site.url), {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
