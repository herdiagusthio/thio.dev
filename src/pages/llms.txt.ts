import type { APIRoute } from 'astro';
import { getEntries } from '../lib/content';
import { buildLlmsTxt } from '../lib/llms';

export const GET: APIRoute = async ({ site }) => {
  const [blog, engineering, decisions] = await Promise.all([
    getEntries('blog'),
    getEntries('engineering'),
    getEntries('decisions'),
  ]);
  const origin = (site ?? new URL('https://thio.103.217.144.64.nip.io')).origin;
  const body = buildLlmsTxt(origin, { blog, engineering, decisions });
  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
};
