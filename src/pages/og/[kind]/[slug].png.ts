import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { getAllEntries, type Item } from '../../../lib/content';
import { buildOgSvg, ogRouteKind } from '../../../lib/og';

export const getStaticPaths: GetStaticPaths = async () => {
  const entries = await getAllEntries();
  return entries.map((item) => ({
    params: {
      kind: ogRouteKind(item.kind),
      slug: item.slug,
    },
    props: { item },
  }));
};

export const GET: APIRoute = async ({ props }) => {
  const { item } = props as { item: Item };
  const svg = buildOgSvg({
    title: item.title,
    summary: item.summaryText,
    date: item.date,
    tags: item.tags,
    kind: item.kind,
    lang: item.lang,
  });

  const png = await sharp(Buffer.from(svg))
    .png({ compressionLevel: 9, palette: true })
    .toBuffer();

  return new Response(new Uint8Array(png), {
    headers: {
      'Content-Type': 'image/png',
    },
  });
};
