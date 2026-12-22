export interface VideoChapterInfo {
  label: string;
  seconds: number;
}

export interface VideoWalkthroughInfo {
  id: string;
  title: string;
  subtitle: string;
  duration: string;
  src: string;
  filename: string;
  sectionId: 'sign-in' | 'contributing' | 'mcp-agents';
  sectionHref: string;
  sectionLabel: string;
  chapters: VideoChapterInfo[];
}

export const VIDEO_WALKTHROUGHS: VideoWalkthroughInfo[] = [
  {
    id: 'video-signin',
    title: 'Sign in with Belfry + Next.js Starter + CSV/JSON Export',
    subtitle:
      'Discovery, PKCE S256 authorize and token exchange, the bunker:// session, dashboard and RFC 4180 export.',
    duration: '52.5s',
    src: '/videos/01-belfry-signin-csv-export.mp4',
    filename: '01-belfry-signin-csv-export.mp4',
    sectionId: 'sign-in',
    sectionHref: '#sign-in',
    sectionLabel: 'Sign in with Belfry',
    chapters: [
      { label: 'Overview', seconds: 0 },
      { label: 'Belfry Discovery & PKCE', seconds: 8 },
      { label: 'Sign-In & Session', seconds: 20 },
      { label: 'Dashboard & RFC 4180 CSV/JSON Export', seconds: 34 },
    ],
  },
  {
    id: 'video-contributor',
    title: 'Contributing to OpenBelfry + SKILL.md & AGENTS.md',
    subtitle:
      'Monorepo layout, every service and port, the contributor skill and agent files, tests and the PR workflow.',
    duration: '48.9s',
    src: '/videos/02-openbelfry-contributor-skill-mcp.mp4',
    filename: '02-openbelfry-contributor-skill-mcp.mp4',
    sectionId: 'contributing',
    sectionHref: '#contributing',
    sectionLabel: 'Contributing',
    chapters: [
      { label: 'Monorepo Layout', seconds: 0 },
      { label: 'Services & Ports', seconds: 12 },
      { label: 'SKILL.md & AGENTS.md', seconds: 24 },
      { label: 'Testing & PR Workflow', seconds: 36 },
    ],
  },
  {
    id: 'video-mcp',
    title: 'openbelfry-mcp Setup on Port 43123 + All 10 MCP Tools',
    subtitle:
      'Browser auth on the fixed callback port, fail-closed session storage, and all 6 context + 4 auth tools.',
    duration: '44.0s',
    src: '/videos/03-openbelfry-mcp-setup-and-tools.mp4',
    filename: '03-openbelfry-mcp-setup-and-tools.mp4',
    sectionId: 'mcp-agents',
    sectionHref: '#mcp-agents',
    sectionLabel: 'MCP Server & Agent Setup',
    chapters: [
      { label: 'Overview', seconds: 0 },
      { label: 'Setup on Port 43123 & Browser Auth', seconds: 6 },
      { label: 'Architecture & Docs Tools', seconds: 17 },
      { label: 'Identity & RFC 4180 CSV Export', seconds: 27 },
      { label: 'All 10 Tools Summary', seconds: 37 },
    ],
  },
];

export function videoBySection(
  sectionId: VideoWalkthroughInfo['sectionId'],
): VideoWalkthroughInfo {
  const found = VIDEO_WALKTHROUGHS.find((video) => video.sectionId === sectionId);
  if (!found) throw new Error(`No walkthrough video registered for section ${sectionId}`);
  return found;
}
