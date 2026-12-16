export interface VerifiedProject {
  name: string;
  kind: string;
  description: string;
  href: string;
  evidence?: string;
}

export interface TimelineEntry {
  label: string;
  title: string;
  description: string;
}

export const verifiedProjects: VerifiedProject[] = [
  {
    name: 'Hermes AI Organization',
    kind: 'multi-agent systems',
    description: 'A specialist agent organization with explicit roles, orchestration, live 2D/3D telemetry, and deterministic operational guardrails on a 1.9 GB RAM VPS.',
    href: '/showcase/autonomous-agent-office',
    evidence: '/office',
  },
  {
    name: 'Zero-Dependency VPS & AI Cockpit',
    kind: 'observability & control',
    description: 'Native Bun control plane with parallel systemd cgroup telemetry, Kanban orchestration, and strict loopback security under tight memory headroom.',
    href: '/blog/refactoring-ai-agent-cockpit-zero-dependency-bun-dan-ui-ux-overhaul',
    evidence: '/infrastructure',
  },
  {
    name: 'Fault-Tolerant Go Systems',
    kind: 'distributed engineering',
    description: 'Scatter-gather aggregation with per-provider timeouts, panic isolation, hexagonal ports, and multi-axis state machines verified with chaos tests.',
    href: '/showcase/gold-standard-flight-aggregation',
    evidence: '/showcase/multi-axis-state-machines',
  },
];

export const engineeringPrinciples = [
  'Make boundaries explicit before making systems bigger.',
  'Prefer boring primitives that remain observable under failure.',
  'Treat verification, security, and memory limits as design inputs.',
];

export const timeline: TimelineEntry[] = [
  { label: '01', title: 'Server', description: 'Operating reliable services and infrastructure under real constraints.' },
  { label: '02', title: 'AI agent', description: 'Turning repeatable engineering work into bounded, inspectable tools.' },
  { label: '03', title: 'Multi-agent organization', description: 'Coordinating specialist agents with roles, evidence, and human review.' },
];
