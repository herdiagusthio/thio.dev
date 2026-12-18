export type EntryKind = 'blog' | 'engineering' | 'decisions';

export interface TocHeading {
  depth: number;
  slug: string;
  text: string;
}

export interface RelatedCandidate {
  slug: string;
  url: string;
  title: string;
  date: string;
  tags: readonly string[];
  lang: 'en' | 'id';
  kind: EntryKind;
}

export interface RelatedEntry {
  url: string;
  title: string;
  date: string;
  lang: 'en' | 'id';
  kind: EntryKind;
  kindLabel: string;
  sharedTags: string[];
}

export const KIND_LABEL: Record<EntryKind, string> = {
  blog: 'ESSAY',
  engineering: 'CASE STUDY',
  decisions: 'ADR',
};

/**
 * Keep H2 and H3 headings with valid slugs for the article Table of Contents.
 * Returns an empty list if fewer than `minCount` headings exist so short pages skip the TOC.
 */
export function filterTocHeadings(
  headings: readonly TocHeading[] | undefined,
  minCount = 2,
): TocHeading[] {
  if (!headings || headings.length === 0) return [];
  const filtered = headings
    .filter(
      (h) =>
        (h.depth === 2 || h.depth === 3) &&
        typeof h.slug === 'string' &&
        h.slug.trim().length > 0 &&
        typeof h.text === 'string' &&
        h.text.trim().length > 0,
    )
    .map((h) => ({
      depth: h.depth,
      slug: h.slug.trim(),
      text: h.text.trim(),
    }));
  return filtered.length >= minCount ? filtered : [];
}

function normalizeTags(tags: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of tags) {
    const t = raw.trim().toLowerCase();
    if (t && !seen.has(t)) {
      seen.add(t);
      out.push(t);
    }
  }
  return out;
}

/**
 * Return up to `limit` related entries sharing at least one tag with `current`.
 * Ranked by: shared tag count (desc), same collection kind, publish date (desc), title (asc).
 */
export function getRelatedItems(
  current: Pick<RelatedCandidate, 'url' | 'tags' | 'kind'>,
  pool: readonly RelatedCandidate[],
  limit = 3,
): RelatedEntry[] {
  if (limit <= 0) return [];
  const currentTags = new Set(normalizeTags(current.tags));
  if (currentTags.size === 0) return [];

  const seenUrls = new Set<string>([current.url]);
  const scored: Array<{ entry: RelatedEntry; sameKind: number }> = [];

  for (const candidate of pool) {
    if (!candidate.url || seenUrls.has(candidate.url)) continue;
    seenUrls.add(candidate.url);

    const sharedTags = normalizeTags(candidate.tags).filter((t) => currentTags.has(t));
    if (sharedTags.length === 0) continue;

    scored.push({
      sameKind: candidate.kind === current.kind ? 1 : 0,
      entry: {
        url: candidate.url,
        title: candidate.title,
        date: candidate.date,
        lang: candidate.lang,
        kind: candidate.kind,
        kindLabel: KIND_LABEL[candidate.kind],
        sharedTags,
      },
    });
  }

  scored.sort((a, b) => {
    if (b.entry.sharedTags.length !== a.entry.sharedTags.length) {
      return b.entry.sharedTags.length - a.entry.sharedTags.length;
    }
    if (b.sameKind !== a.sameKind) return b.sameKind - a.sameKind;
    if (b.entry.date !== a.entry.date) return b.entry.date.localeCompare(a.entry.date);
    return a.entry.title.localeCompare(b.entry.title);
  });

  return scored.slice(0, limit).map((s) => s.entry);
}
