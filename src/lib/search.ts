export type SearchKind = 'blog' | 'engineering' | 'decisions';

export interface SearchSourceItem {
  title: string;
  url: string;
  summaryText: string;
  tags: readonly string[];
  kind: SearchKind;
  date: string;
  lang: 'en' | 'id';
}

export interface SearchEntry {
  title: string;
  url: string;
  summary: string;
  tags: string[];
  kind: SearchKind;
  date: string;
  lang: 'en' | 'id';
}

export const SEARCH_KIND_LABEL: Record<SearchKind, string> = {
  blog: 'BLOG',
  engineering: 'SHOWCASE',
  decisions: 'ADR',
};

/**
 * Project public site items into a compact, newest-first search index payload.
 */
export function buildSearchIndex(items: readonly SearchSourceItem[]): SearchEntry[] {
  return [...items]
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return a.title.localeCompare(b.title);
    })
    .map((item) => ({
      title: item.title.trim(),
      url: item.url,
      summary: item.summaryText.trim().slice(0, 200),
      tags: item.tags.map((t) => t.trim().toLowerCase()).filter(Boolean),
      kind: item.kind,
      date: item.date,
      lang: item.lang,
    }));
}

/**
 * Score and filter search index entries across title, tags, summary, and kind.
 * Supports multi-term AND matching; an empty query returns the newest entries for `kindFilter`.
 */
export function searchEntries(
  entries: readonly SearchEntry[],
  rawQuery: string,
  kindFilter: 'all' | SearchKind = 'all',
  limit = 12,
): SearchEntry[] {
  if (limit <= 0) return [];
  const filteredByKind =
    kindFilter === 'all' ? entries : entries.filter((entry) => entry.kind === kindFilter);

  const terms = rawQuery
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);

  if (terms.length === 0) {
    return filteredByKind.slice(0, limit);
  }

  const scored: Array<{ entry: SearchEntry; score: number }> = [];

  for (const entry of filteredByKind) {
    const titleLower = entry.title.toLowerCase();
    const summaryLower = entry.summary.toLowerCase();
    const kindLabel = SEARCH_KIND_LABEL[entry.kind].toLowerCase();
    const tagsLower = entry.tags.map((t) => t.toLowerCase());

    let score = 0;
    let allMatched = true;

    for (const term of terms) {
      const cleanTerm = term.startsWith('#') ? term.slice(1) : term;
      if (!cleanTerm) continue;

      let termScore = 0;
      const titleWords = titleLower.split(/[^a-z0-9]+/).filter(Boolean);
      if (titleWords.includes(cleanTerm)) termScore += 12;
      else if (titleLower.startsWith(cleanTerm)) termScore += 9;
      else if (titleLower.includes(cleanTerm)) termScore += 6;

      if (tagsLower.includes(cleanTerm)) termScore += 5;
      else if (tagsLower.some((t) => t.includes(cleanTerm))) termScore += 3;

      if (summaryLower.includes(cleanTerm)) termScore += 2;
      if (kindLabel === cleanTerm || entry.kind === cleanTerm || entry.lang === cleanTerm) {
        termScore += 2;
      }

      if (termScore === 0) {
        allMatched = false;
        break;
      }
      score += termScore;
    }

    if (allMatched && score > 0) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.entry.date !== a.entry.date) return b.entry.date.localeCompare(a.entry.date);
    return a.entry.title.localeCompare(b.entry.title);
  });

  return scored.slice(0, limit).map((s) => s.entry);
}
