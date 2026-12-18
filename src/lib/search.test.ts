import assert from 'node:assert/strict';
import test from 'node:test';
import { buildSearchIndex, searchEntries, type SearchSourceItem } from './search.ts';

const SAMPLE_ITEMS: SearchSourceItem[] = [
  {
    title: 'Concurrency in Go Under the Hood',
    url: '/blog/concurrency-in-go',
    summaryText: 'How goroutines, channels, and the GMP scheduler stay fast under load.',
    tags: ['Go', 'Concurrency'],
    kind: 'blog',
    date: '2026-10-12',
    lang: 'en',
  },
  {
    title: 'VPS Hardening & Cgroup Memory Guards',
    url: '/decisions/013-vps-hardening',
    summaryText: 'BBR congestion control, 127.0.0.1 loopback binding, and 500 MB RAM headroom.',
    tags: ['vps', 'security'],
    kind: 'decisions',
    date: '2026-11-04',
    lang: 'en',
  },
  {
    title: 'Arsitektur Membosankan',
    url: '/blog/arsitektur-membosankan',
    summaryText: 'Kenapa memilih teknologi membosankan menyelamatkan produksi.',
    tags: ['architecture', 'engineering'],
    kind: 'blog',
    date: '2026-12-01',
    lang: 'id',
  },
  {
    title: 'Gold Standard Flight Aggregation',
    url: '/showcase/flight-aggregation',
    summaryText: 'Scatter-gather Go providers with per-provider timeouts and panic isolation.',
    tags: ['go', 'distributed-systems'],
    kind: 'engineering',
    date: '2026-09-20',
    lang: 'en',
  },
];

test('buildSearchIndex sorts newest first and trims long summaries', () => {
  const longSummary = 'x'.repeat(300);
  const index = buildSearchIndex([
    ...SAMPLE_ITEMS,
    {
      title: 'Long Note',
      url: '/blog/long',
      summaryText: longSummary,
      tags: ['Test'],
      kind: 'blog',
      date: '2026-08-01',
      lang: 'en',
    },
  ]);

  assert.equal(index[0].url, '/blog/arsitektur-membosankan');
  assert.equal(index[1].url, '/decisions/013-vps-hardening');
  assert.equal(index.at(-1)?.summary.length, 200);
  assert.deepEqual(index.at(-1)?.tags, ['test']);
});

test('searchEntries ranks title matches ahead of summary matches and supports kind & multi-term filters', () => {
  const index = buildSearchIndex(SAMPLE_ITEMS);

  // Empty query returns newest entries filtered by kind
  assert.deepEqual(
    searchEntries(index, '', 'blog').map((e) => e.url),
    ['/blog/arsitektur-membosankan', '/blog/concurrency-in-go'],
  );

  // Title/tag match for "go" puts Go essay and Go case study first
  const goResults = searchEntries(index, 'go');
  assert.equal(goResults.length, 2);
  assert.equal(goResults[0].url, '/blog/concurrency-in-go');
  assert.equal(goResults[1].url, '/showcase/flight-aggregation');

  // Multi-term AND query with #tag syntax
  const vpsResults = searchEntries(index, '#security loopback');
  assert.deepEqual(
    vpsResults.map((e) => e.url),
    ['/decisions/013-vps-hardening'],
  );

  // Kind filter narrows results cleanly
  const onlyAdrs = searchEntries(index, 'vps', 'decisions');
  assert.equal(onlyAdrs.length, 1);
  assert.equal(onlyAdrs[0].kind, 'decisions');

  // No match returns empty array
  assert.deepEqual(searchEntries(index, 'nonexistent-keyword-xyz'), []);
});
