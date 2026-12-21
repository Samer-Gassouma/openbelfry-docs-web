export type SectionId =
  | 'overview'
  | 'architecture'
  | 'sign-in'
  | 'nextjs-starter'
  | 'mcp-agents'
  | 'contributing'
  | 'api-reference';

export interface NavSection {
  id: SectionId;
  num: string;
  label: string;
  short: string;
  blurb: string;
}

export const NAV_SECTIONS: NavSection[] = [
  {
    id: 'overview',
    num: '01',
    label: 'Overview & Quickstart',
    short: 'Overview',
    blurb: 'What OpenBelfry is and the fastest paths from zero to a running integration.',
  },
  {
    id: 'architecture',
    num: '02',
    label: 'Architecture & Repo Map',
    short: 'Architecture',
    blurb: 'Services, ports, Caddy subdomains, data stores, repo map and Format 3 E2EE.',
  },
  {
    id: 'sign-in',
    num: '03',
    label: 'Sign in with Belfry',
    short: 'Sign in',
    blurb: 'OAuth 2.0 + PKCE, NIP-46 bunker sessions, headless sign-in and admin approval.',
  },
  {
    id: 'nextjs-starter',
    num: '04',
    label: 'Next.js Starter & Data Export',
    short: 'Next.js Starter',
    blurb: 'Run the starter, configure env vars, trace auth routes and export CSV/JSON.',
  },
  {
    id: 'mcp-agents',
    num: '05',
    label: 'MCP Server & Agent Setup',
    short: 'MCP & Agents',
    blurb: 'One-command setup for Claude Code, Cursor, Codex and OpenCode plus all 10 tools.',
  },
  {
    id: 'contributing',
    num: '06',
    label: 'Contributor Guide & SKILL.md',
    short: 'Contributing',
    blurb: 'Recipes for onboarding endpoints and chat screens, tests, invariants and skill files.',
  },
  {
    id: 'api-reference',
    num: '07',
    label: 'API & Well-Known Reference',
    short: 'API Reference',
    blurb: 'belfry.json, nostr.json, the verified /api/v1 catalog and /connect endpoints.',
  },
];

export const SECTION_IDS: SectionId[] = NAV_SECTIONS.map((s) => s.id);

export function isSectionId(value: string): value is SectionId {
  return (SECTION_IDS as string[]).includes(value);
}
