import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { buildLlmsTxt } from './llms.ts';

describe('buildLlmsTxt', () => {
  it('formats core pages, case studies, blog posts, and ADRs with canonical URLs', () => {
    const out = buildLlmsTxt('https://thio.dev/', {
      engineering: [
        {
          title: 'Autonomous Agent Office',
          url: '/showcase/autonomous-agent-office',
          date: '2026-10-02',
          lang: 'en',
          summaryText: 'Live 2D/3D telemetry for specialist agents.',
          status: 'published',
        },
      ],
      blog: [
        {
          title: 'Bedah Arsitektur Cockpit',
          url: '/blog/cockpit',
          date: '2026-10-17',
          lang: 'id',
          summaryText: 'Refactoring\n  zero-dependency   Bun dashboard.',
          status: 'published',
        },
      ],
      decisions: [
        {
          title: 'ADR-016 Deterministic Harness',
          url: '/decisions/016-harness',
          date: '2026-10-12',
          lang: 'en',
          summaryText: 'Enforce deterministic gates.',
          status: 'accepted',
        },
      ],
    });

    assert.match(out, /^# thio\.dev — Herdi Agusthio \(Thio\)/);
    assert.match(out, /\[Home\]\(https:\/\/thio\.dev\/\)/);
    assert.match(out, /\[Autonomous Agent Office\]\(https:\/\/thio\.dev\/showcase\/autonomous-agent-office\) \(2026-10-02\): Live 2D\/3D telemetry/);
    assert.match(out, /\[Bedah Arsitektur Cockpit\]\(https:\/\/thio\.dev\/blog\/cockpit\) \(2026-10-17 \[ID\]\): Refactoring zero-dependency Bun dashboard\./);
    assert.match(out, /\[ADR-016 Deterministic Harness\]\(https:\/\/thio\.dev\/decisions\/016-harness\) \(2026-10-12 \[accepted\]\): Enforce deterministic gates\./);
  });

  it('omits empty collection sections cleanly', () => {
    const out = buildLlmsTxt('https://thio.dev', { blog: [], engineering: [], decisions: [] });
    assert.ok(out.includes('## Core Pages'));
    assert.ok(!out.includes('## Engineering Blog'));
    assert.ok(!out.includes('## Systems Case Studies'));
  });
});
