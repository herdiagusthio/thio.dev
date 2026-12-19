// Pure formatter for /llms.txt (kept free of astro:* imports so node:test can import directly).

export interface LlmsEntry {
  title: string;
  url: string;
  date: string;
  lang: 'en' | 'id';
  summaryText: string;
  status?: string;
}

export interface LlmsCollections {
  blog: LlmsEntry[];
  engineering: LlmsEntry[];
  decisions: LlmsEntry[];
}

function cleanLine(text: string): string {
  return text.replace(/\s+/g, ' ').trim();
}

function formatSection(origin: string, heading: string, items: LlmsEntry[]): string[] {
  if (!items.length) return [];
  const base = origin.replace(/\/$/, '');
  const out = [`## ${heading}`, ''];
  for (const item of items) {
    const langTag = item.lang === 'id' ? ' [ID]' : '';
    const statusTag = item.status && item.status !== 'published' ? ` [${item.status}]` : '';
    const summary = cleanLine(item.summaryText).slice(0, 220);
    const fullUrl = `${base}${item.url.startsWith('/') ? item.url : `/${item.url}`}`;
    out.push(`- [${cleanLine(item.title)}](${fullUrl}) (${item.date}${langTag}${statusTag}): ${summary}`);
  }
  out.push('');
  return out;
}

export function buildLlmsTxt(origin: string, collections: LlmsCollections): string {
  const base = origin.replace(/\/$/, '');
  const lines: string[] = [
    '# thio.dev — Herdi Agusthio (Thio)',
    '',
    '> Engineering lab notebook and systems architecture portfolio by Herdi Agusthio (Software Engineer & Systems Architect). Covers Go systems engineering, single-VPS production reliability, security hardening, and multi-agent AI orchestration.',
    '',
    '## Core Pages',
    '',
    `- [Home](${base}/): Engineering thesis, featured systems, and recent entries`,
    `- [Engineering Blog](${base}/blog): Long-form essays and production post-mortems (EN & ID)`,
    `- [Systems Showcase](${base}/showcase): Architecture case studies and deep dives`,
    `- [Architecture Decision Records](${base}/decisions): Accepted and superseded technical ADRs`,
    `- [Infrastructure](${base}/infrastructure): Public topology of live applications and services`,
    `- [Live Agent Office](${base}/office): Real-time 2D/3D telemetry of the Hermes AI organization`,
    `- [Now](${base}/now): What Herdi Agusthio is actively building and exploring right now`,
    `- [About](${base}/about): Background, engineering principles, and agent roster`,
    `- [RSS Feed](${base}/rss.xml): Syndicated engineering blog feed`,
    `- [Sitemap](${base}/sitemap-index.xml): Full canonical URL index`,
    '',
    ...formatSection(base, 'Systems Case Studies', collections.engineering),
    ...formatSection(base, 'Engineering Blog', collections.blog),
    ...formatSection(base, 'Architecture Decision Records (ADRs)', collections.decisions),
  ];
  return lines.join('\n').trimEnd() + '\n';
}
