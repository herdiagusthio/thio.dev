// Single roster for the 4-agent fleet: the About page and the office's first paint.
// Identity only: roles mirror the live API (/api/public/office), which overrides them when reachable;
// mission, skills and focus exist only here. What an agent is doing comes from the API as generic
// status vocabulary only — never real task titles, prompts, or internal goals.

export interface AgentColors {
  hair: string;
  skin: string;
  shirt: string;
  pants: string;
}

export interface Agent {
  id: string;
  name: string;
  role: string;
  focus: string;
  avatar: string;
  seat: number;
  state: string; // Working | Reviewing | Collaborating | Idle | Offline; Unknown until the API answers
  room: string; // Workspace | Lounge
  currentTask: string;
  recentActivity: string;
  activityLabel: string;
  lastActive?: string; // today | this week | dormant (API only)
  mission: string;
  skills: string[];
  colors: AgentColors;
}

type Identity = Omit<Agent, 'state' | 'room' | 'currentTask' | 'recentActivity' | 'activityLabel' | 'lastActive'>;

const ROSTER: Identity[] = [
  {
    id: 'root',
    name: 'LEADYA',
    role: 'CEO & Chief Orchestrator',
    focus: 'Autonomous Org Execution, Technical Content & SEO',
    avatar: '👑',
    seat: 1,
    mission: "Executive orchestration between Founder intent and the specialist engineering workforce. Decomposes high-leverage roadmaps, delegates with isolated contexts, verifies outcomes, and owns technical blogging, AI SEO, and narrative quality for thio.dev.",
    skills: ['workstream-decomposition', 'delegation-protocol', 'cost-model-optimization', 'outcome-verification', 'technical-blogging', 'ai-seo-optimization', 'json-ld-schema'],
    colors: { hair: '#1d293c', skin: '#fed7aa', shirt: '#e6b34e', pants: '#1e3a8a' },
  },
  {
    id: 'prime',
    name: 'Prime',
    role: 'Principal Engineer (Arch, PRD & Infra)',
    focus: 'PRDs, System Architecture, ADRs, Review Gate & VPS Ops',
    avatar: '📐',
    seat: 2,
    mission: 'Leads product specs (PRDs), system architecture, ADRs/RFCs, code review gates, and infrastructure reliability across the Linux VPS, Caddy TLS proxy, systemd slices, and >= 500 MB RAM headroom guardrails.',
    skills: ['prd-authoring', 'architecture-governance', 'adr-rfc-authoring', 'code-review-gatekeeper', 'concurrency-design', 'caddy-tls-proxy', 'systemd-lifecycle', 'memory-guardrail'],
    colors: { hair: '#11151c', skin: '#e9b57d', shirt: '#5a8dee', pants: '#36475d' },
  },
  {
    id: 'agy',
    name: 'Antigravity',
    role: 'Lead Agentic Coding Engineer',
    focus: 'Go, TypeScript/Bun, Astro & TDD Verification',
    avatar: '⚡',
    seat: 3,
    mission: 'Primary engineering builder: executes end-to-end full-stack implementation across backend services (Go, Python, TypeScript, SQLite) and frontend systems (Astro, React, Three.js) with test-driven verification and zero regressions.',
    skills: ['full-stack-engineering', 'table-driven-tests', 'refactoring', 'architecture-verification', 'ci-cd-automation'],
    colors: { hair: '#0f172a', skin: '#e2e8f0', shirt: '#38bdf8', pants: '#0369a1' },
  },
  {
    id: 'caren',
    name: 'Caren',
    role: 'Personal Executive Assistant',
    focus: 'Financial Intelligence, Schedule & Workspace Ops',
    avatar: '💼',
    seat: 4,
    mission: "Manages financial intelligence, health and fitness routines, and schedule operations as a proactive personal executive assistant.",
    skills: ['calendar-coordination', 'financial-intelligence', 'habit-tracking', 'executive-ops', 'proactive-alerts'],
    colors: { hair: '#c9a24a', skin: '#a8714a', shirt: '#4f9c7a', pants: '#36475d' },
  },
];

// Nobody's state is known until live telemetry answers: no invented "Working" desks on first paint.
export const AGENTS: Agent[] = ROSTER.map((a) => ({ ...a, state: 'Unknown', room: 'Lounge', currentTask: '', recentActivity: '', activityLabel: '' }));
