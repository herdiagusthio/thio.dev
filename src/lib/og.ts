export type OgEntryKind = 'blog' | 'engineering' | 'decisions';
export type OgRouteKind = 'blog' | 'showcase' | 'decisions';

export interface OgCardInput {
  title: string;
  summary: string;
  date: string;
  tags: readonly string[];
  kind: OgEntryKind;
  lang?: 'en' | 'id';
}

const ROUTE_KIND: Record<OgEntryKind, OgRouteKind> = {
  blog: 'blog',
  engineering: 'showcase',
  decisions: 'decisions',
};

const EYEBROW_LABEL: Record<OgEntryKind, string> = {
  blog: 'ESSAY',
  engineering: 'CASE STUDY',
  decisions: 'DECISION RECORD',
};

const ACCENT_COLOR: Record<OgEntryKind, string> = {
  blog: '#38bdf8',
  engineering: '#10b981',
  decisions: '#a78bfa',
};

export function ogRouteKind(kind: OgEntryKind): OgRouteKind {
  return ROUTE_KIND[kind];
}

export function ogImagePath(kind: OgEntryKind, slug: string): string {
  return `/og/${ROUTE_KIND[kind]}/${slug}.png`;
}

export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Wrap text into at most `maxLines` lines of roughly `maxChars` characters,
 * appending an ellipsis if truncated.
 */
export function wrapOgLines(raw: string, maxChars: number, maxLines: number): string[] {
  const words = raw.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (words.length === 0 || maxLines <= 0) return [];

  const lines: string[] = [];
  let current = '';

  for (let i = 0; i < words.length; i++) {
    const word = words[i];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
      if (lines.length === maxLines) {
        const last = lines[maxLines - 1];
        lines[maxLines - 1] =
          last.length >= maxChars ? `${last.slice(0, maxChars - 1).trimEnd()}…` : `${last}…`;
        return lines;
      }
      current = word.length > maxChars ? `${word.slice(0, maxChars - 1)}…` : word;
    } else {
      current = `${word.slice(0, maxChars - 1)}…`;
    }
  }

  if (current) lines.push(current);
  return lines.slice(0, maxLines);
}

/**
 * Render a 1200x630 dark-console OpenGraph SVG card ready for rasterization via sharp.
 */
export function buildOgSvg(input: OgCardInput): string {
  const accent = ACCENT_COLOR[input.kind];
  const eyebrow = EYEBROW_LABEL[input.kind];
  const titleLines = wrapOgLines(input.title, 34, 3);
  const summaryLines = wrapOgLines(input.summary, 66, 2);
  const displayTags = input.tags
    .map((t) => `#${t.trim().toLowerCase()}`)
    .filter((t) => t.length > 1)
    .slice(0, 3);

  const metaParts = [`[ ${eyebrow} ]`];
  if (input.date) metaParts.push(`[ ${input.date} ]`);
  if (input.lang === 'id') metaParts.push('[ ID ]');
  const metaLine = escapeXml(metaParts.join('   '));

  const titleStartY = 205;
  const titleLineHeight = 66;
  const titleSvg = titleLines
    .map(
      (line, idx) =>
        `<text x="76" y="${titleStartY + idx * titleLineHeight}" fill="#f8fafc" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="50" font-weight="700">${escapeXml(line)}</text>`,
    )
    .join('\n  ');

  const summaryStartY = titleStartY + titleLines.length * titleLineHeight + 28;
  const summarySvg = summaryLines
    .map(
      (line, idx) =>
        `<text x="76" y="${summaryStartY + idx * 36}" fill="#94a3b8" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="24" font-weight="400">${escapeXml(line)}</text>`,
    )
    .join('\n  ');

  const tagsText = escapeXml(displayTags.join('   '));

  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="topBar" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#10b981"/>
      <stop offset="100%" stop-color="${accent}"/>
    </linearGradient>
    <linearGradient id="bgGlow" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0a1622"/>
      <stop offset="55%" stop-color="#05070a"/>
      <stop offset="100%" stop-color="#020305"/>
    </linearGradient>
  </defs>

  <rect width="1200" height="630" fill="url(#bgGlow)"/>
  <rect x="0" y="0" width="1200" height="8" fill="url(#topBar)"/>
  <rect x="36" y="36" width="1128" height="558" fill="none" stroke="#1e293b" stroke-width="2"/>

  <!-- Eyebrow & Date -->
  <text x="76" y="114" fill="${accent}" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="22" font-weight="700">${metaLine}</text>

  <!-- Title -->
  ${titleSvg}

  <!-- Summary -->
  ${summarySvg}

  <!-- Bottom Divider & Footer -->
  <line x1="76" y1="518" x2="1124" y2="518" stroke="#1e293b" stroke-width="1.5" stroke-dasharray="6 6"/>
  <text x="76" y="562" fill="#64748b" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="20">${tagsText}</text>

  <circle cx="806" cy="555" r="6" fill="#10b981"/>
  <text x="824" y="562" fill="#e2e8f0" font-family="DejaVu Sans Mono, Liberation Mono, monospace" font-size="22" font-weight="700">thio.dev</text>
  <text x="944" y="562" fill="#64748b" font-family="DejaVu Sans, Liberation Sans, sans-serif" font-size="20">· Herdi Agusthio</text>
</svg>`;
}
