import assert from 'node:assert/strict';
import test from 'node:test';
import { buildOgSvg, escapeXml, ogImagePath, wrapOgLines } from './og.ts';

test('ogImagePath maps collections to canonical /og/<section>/<slug>.png paths', () => {
  assert.equal(ogImagePath('blog', 'arsitektur-membosankan'), '/og/blog/arsitektur-membosankan.png');
  assert.equal(ogImagePath('engineering', 'flight-agg'), '/og/showcase/flight-agg.png');
  assert.equal(ogImagePath('decisions', '018-opsec'), '/og/decisions/018-opsec.png');
});

test('escapeXml escapes special XML entities cleanly', () => {
  assert.equal(escapeXml('A & B <T> "ok" \'now\''), 'A &amp; B &lt;T&gt; &quot;ok&quot; &#39;now&#39;');
});

test('wrapOgLines splits long titles cleanly and adds ellipsis when exceeding maxLines', () => {
  const lines = wrapOgLines(
    'Building Fault-Tolerant Distributed Systems and Autonomous Multi-Agent Engineering Organizations on One Small VPS',
    30,
    3,
  );
  assert.equal(lines.length, 3);
  assert.ok(lines[2].endsWith('…'));
  for (const line of lines) {
    assert.ok(line.length <= 32, `line too long: ${line}`);
  }
});

test('buildOgSvg outputs valid 1200x630 XML with escaped title, tags, and ID badge', () => {
  const svg = buildOgSvg({
    title: 'Go <Concurrency> & Boring Architecture',
    summary: 'Lessons from operating high-throughput services on a 1.9 GB RAM VPS.',
    date: '2026-12-19',
    tags: ['Go', 'Architecture', 'VPS', 'ExtraTag'],
    kind: 'blog',
    lang: 'id',
  });

  assert.match(svg, /^<svg xmlns="http:\/\/www\.w3\.org\/2000\/svg" width="1200" height="630"/);
  assert.match(svg, /\[ ESSAY \]/);
  assert.match(svg, /\[ ID \]/);
  assert.match(svg, /Go &lt;Concurrency&gt; &amp; Boring/);
  assert.match(svg, /#go\s+#architecture\s+#vps/);
  assert.doesNotMatch(svg, /#extratag/);
  assert.match(svg, /thio\.dev/);
});
