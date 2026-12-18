import assert from 'node:assert/strict';
import test from 'node:test';
import { filterTocHeadings, getRelatedItems, type RelatedCandidate } from './articles.ts';

test('filterTocHeadings keeps only H2 and H3 and drops short heading lists', () => {
  assert.deepEqual(filterTocHeadings(undefined), []);
  assert.deepEqual(
    filterTocHeadings([
      { depth: 1, slug: 'title', text: 'Title' },
      { depth: 2, slug: 'only-one', text: 'Only One' },
      { depth: 4, slug: 'deep', text: 'Too Deep' },
    ]),
    [],
  );

  const kept = filterTocHeadings([
    { depth: 1, slug: 'title', text: 'Title' },
    { depth: 2, slug: 'context', text: ' Context ' },
    { depth: 3, slug: 'tradeoffs', text: 'Tradeoffs' },
    { depth: 4, slug: 'ignored', text: 'Ignored' },
    { depth: 2, slug: '', text: 'Blank slug' },
  ]);
  assert.deepEqual(kept, [
    { depth: 2, slug: 'context', text: 'Context' },
    { depth: 3, slug: 'tradeoffs', text: 'Tradeoffs' },
  ]);
});

test('getRelatedItems ranks by shared tags, same collection, and recency, excluding self', () => {
  const pool: RelatedCandidate[] = [
    {
      slug: 'self',
      url: '/blog/self',
      title: 'Current Essay',
      date: '2026-12-10',
      tags: ['Go', 'Architecture', 'VPS'],
      lang: 'en',
      kind: 'blog',
    },
    {
      slug: 'best-match',
      url: '/showcase/best-match',
      title: 'Best Match Case Study',
      date: '2026-10-01',
      tags: ['go', 'architecture', 'vps'],
      lang: 'en',
      kind: 'engineering',
    },
    {
      slug: 'same-kind-tie',
      url: '/blog/same-kind-tie',
      title: 'Same Kind Blog Tie',
      date: '2026-09-01',
      tags: ['go', 'vps'],
      lang: 'id',
      kind: 'blog',
    },
    {
      slug: 'diff-kind-tie',
      url: '/decisions/013-vps',
      title: 'Different Kind ADR Tie',
      date: '2026-11-01',
      tags: ['go', 'vps'],
      lang: 'en',
      kind: 'decisions',
    },
    {
      slug: 'one-tag',
      url: '/blog/one-tag',
      title: 'Single Overlap',
      date: '2026-12-15',
      tags: ['architecture'],
      lang: 'en',
      kind: 'blog',
    },
    {
      slug: 'no-overlap',
      url: '/blog/no-overlap',
      title: 'Unrelated',
      date: '2026-12-16',
      tags: ['career'],
      lang: 'id',
      kind: 'blog',
    },
  ];

  const related = getRelatedItems(pool[0], pool, 3);
  assert.deepEqual(
    related.map((r) => r.url),
    ['/showcase/best-match', '/blog/same-kind-tie', '/decisions/013-vps'],
  );
  assert.equal(related[0].kindLabel, 'CASE STUDY');
  assert.deepEqual(related[0].sharedTags, ['go', 'architecture', 'vps']);
  assert.equal(related[1].lang, 'id');
  assert.equal(related[2].kindLabel, 'ADR');
});
