import type { APIContext } from 'astro';
import { getAllEntries } from '../lib/content';
import { buildSearchIndex } from '../lib/search';

export async function GET(_context: APIContext) {
  const entries = await getAllEntries();
  const payload = buildSearchIndex(entries);
  return new Response(JSON.stringify(payload), {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
    },
  });
}
