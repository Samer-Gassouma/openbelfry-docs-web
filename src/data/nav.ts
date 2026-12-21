export type SectionId =
  | 'overview'
  | 'run-locally'
  | 'sign-in'
  | 'nip46'
  | 'mcp-agents'
  | 'contributing'
  | 'architecture'
  | 'api-reference';

export interface NavSection {
  id: SectionId;
  num: string;
  label: string;
  short: string;
  blurb: string;
}

export interface NavGroup {
  label: string;
  items: NavSection[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: 'Getting Started',
    items: [
      {
        id: 'overview',
        num: '01',
        label: 'Overview',
        short: 'Overview',
        blurb: 'What OpenBelfry is and the fastest paths from zero to a running integration.',
      },
      {
        id: 'run-locally',
        num: '02',
        label: 'Run Locally (Docker & Podman)',
        short: 'Run Locally',
        blurb: 'Run openbelfry-local-container locally with Docker or Podman — rootless, zero .env, dev@belfry.local.',
      },
    ],
  },
  {
    label: 'Authentication',
    items: [
      {
        id: 'sign-in',
        num: '03',
        label: 'Sign in with Belfry',
        short: 'Sign in with Belfry',
        blurb: 'OAuth 2.0 + PKCE, headless sessions, admin approval and the Next.js starter.',
      },
      {
        id: 'nip46',
        num: '04',
        label: 'NIP-46 & Bunker Protocol',
        short: 'NIP-46 & Bunker',
        blurb: 'bunker:// URLs, remote signing methods, BunkerSigner and NIP-98 without a private key.',
      },
    ],
  },
  {
    label: 'Developer Tools',
    items: [
      {
        id: 'mcp-agents',
        num: '05',
        label: 'MCP Server (openbelfry-mcp)',
        short: 'MCP Server',
        blurb: 'One-command setup for Claude Code, Codex, Cursor and VS Code plus all 10 tools.',
      },
      {
        id: 'contributing',
        num: '06',
        label: 'Contributor Guide & SKILL.md',
        short: 'Contributor Guide',
        blurb: 'Recipes for onboarding endpoints and chat screens, tests, invariants and skill files.',
      },
    ],
  },
  {
    label: 'Reference',
    items: [
      {
        id: 'architecture',
        num: '07',
        label: 'Architecture & Monorepo',
        short: 'Architecture',
        blurb: 'Services, ports, Caddy subdomains, data stores, repo map and Format 3 E2EE.',
      },
      {
        id: 'api-reference',
        num: '08',
        label: 'API & Endpoints',
        short: 'API & Endpoints',
        blurb: 'belfry.json, nostr.json, the verified /api/v1 catalog and /connect endpoints.',
      },
    ],
  },
];

export const NAV_SECTIONS: NavSection[] = NAV_GROUPS.flatMap((group) => group.items);

export const SECTION_IDS: SectionId[] = NAV_SECTIONS.map((s) => s.id);

export function isSectionId(value: string): value is SectionId {
  return (SECTION_IDS as string[]).includes(value);
}

/** Resolve a hash target (page id or heading anchor) to its page section. */
export function resolveHash(rawHash: string): { section: SectionId; anchor: string | null } {
  const raw = rawHash.replace(/^#\/?/, '').split('?')[0];
  if (isSectionId(raw)) return { section: raw, anchor: null };
  if (!raw) return { section: 'overview', anchor: null };

  if (raw.startsWith('nextjs-')) return { section: 'sign-in', anchor: raw };
  if (raw === 'sign-in-nip46' || raw === 'sign-in-methods') return { section: 'nip46', anchor: raw };
  if (raw.startsWith('sign-in-')) return { section: 'sign-in', anchor: raw };
  if (raw.startsWith('nip46-')) return { section: 'nip46', anchor: raw };
  if (raw.startsWith('run-locally-')) return { section: 'run-locally', anchor: raw };
  if (raw.startsWith('mcp-')) return { section: 'mcp-agents', anchor: raw };
  if (raw.startsWith('contributing-')) return { section: 'contributing', anchor: raw };
  if (raw.startsWith('architecture-')) return { section: 'architecture', anchor: raw };
  if (raw.startsWith('api-')) return { section: 'api-reference', anchor: raw };
  if (raw.startsWith('overview-')) return { section: 'overview', anchor: raw };

  return { section: 'overview', anchor: null };
}
