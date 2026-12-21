# OpenBelfry Docs

A complete, production-ready static documentation site for OpenBelfry, built with **Vite + React + TypeScript** and styled with the Belfry dark forest-green visual identity.

## What is inside

Seven navigable sections, each with its own shareable URL hash:

| Hash | Section |
| --- | --- |
| `#overview` | Overview & Quickstart |
| `#architecture` | Architecture & Repo Map — services, ports, Caddy subdomains, data stores, repos, Format 3 E2EE |
| `#sign-in` | Sign in with Belfry — OAuth 2.0 + PKCE, NIP-46 `bunker://` remote signing, headless `/api/v1/session` & NIP-17 DM, admin approval at `belfry.<domain>/apps` |
| `#nextjs-starter` | Next.js Starter & Data Export — setup, env vars, auth flow, routes, CSV/JSON export |
| `#mcp-agents` | MCP Server & Agent Setup — one-command setup for Claude Code, Cursor, Codex and OpenCode, fixed port 43123 browser flow, `--silent`, all 10 MCP tools |
| `#contributing` | Contributor Guide & SKILL.md — endpoint and chat recipes, invariants, tests, and interactive View/Copy/Download of the full `SKILL.md` and `AGENTS.md` |
| `#api-reference` | API & Well-Known Reference — `/.well-known/belfry.json`, `/.well-known/nostr.json`, NIP-98, `/connect/*`, and a filterable 48-endpoint catalog |

## Features

- **Instant search** — open with `/`, `Cmd+K` or `Ctrl+K`, or the sidebar/topbar search button. Searches sections, headings, endpoints, MCP tools and text, with `ArrowUp` / `ArrowDown` / `Enter` / `Escape` keyboard navigation.
- **One-click copy** — every code block, command and agent config snippet has a Copy button with "Copied" feedback.
- **Self-hosted fonts** — real `.woff2` files for Source Serif 4, Inter and JetBrains Mono live in `public/fonts/` and load via `@font-face`; there are zero external font or network dependencies.
- **Belfry identity** — dark forest palette (`--bg: #1a231d`, `--surface: #2b3a31`, `--surface-2: #33453a`, `--accent: #d6ff52`, `--orange: #f89b0e`, `--danger: #ff7a6b`), arms-shield SVG mark in the header and `public/favicon.svg`.
- **Responsive** — sticky desktop sidebar, mobile topbar with slide-over drawer, section prev/next pager, hash routing.
- **Verified content** — every endpoint, CLI flag, env var and behavior is synthesized from the actual OpenBelfry repositories and dev-kit sources. `SKILL.md` and `AGENTS.md` are embedded byte-for-byte from `src/content/` for copy and download.

## Development

```bash
npm install
npm run dev          # Vite dev server on http://127.0.0.1:5173
npm run typecheck    # tsc --noEmit
npm run build        # tsc --noEmit && vite build → dist/
npm run preview      # serve dist/ locally
```

Requires Node.js 20+ (built and tested on Node 25 with npm 11).

## Docker

Multi-stage build (`node:22-alpine` → `nginx:1.27-alpine`) with gzip, static asset caching, SPA fallback and a `/health` endpoint that returns `200 ok`.

```bash
docker build -t openbelfry-docs-web .
docker run --rm -p 8080:80 openbelfry-docs-web
curl -sS -i http://127.0.0.1:8080/health   # HTTP 200, body "ok"
```

The Nginx config serves `dist/` from `/usr/share/nginx/html`, applies immutable caching to `/assets/` and `/fonts/`, and falls back to `index.html` for unknown paths.

## Project structure

```text
openbelfry-docs-web/
├── Dockerfile
├── nginx.conf
├── .dockerignore
├── .gitignore
├── index.html
├── package.json
├── tsconfig.json
├── vite.config.ts
├── README.md
├── ORCH_LOG.md
├── public/
│   ├── favicon.svg
│   └── fonts/                  # Source Serif 4, Inter, JetBrains Mono (.woff2)
└── src/
    ├── main.tsx
    ├── App.tsx                 # shell, hash routing, drawer, search trigger, pager
    ├── styles.css              # Belfry tokens, @font-face, responsive layout
    ├── components/
    │   ├── BrandMark.tsx
    │   ├── Callout.tsx
    │   ├── CodeBlock.tsx
    │   ├── CopyButton.tsx
    │   ├── PageHeader.tsx
    │   ├── Pill.tsx
    │   ├── SearchModal.tsx
    │   └── SkillViewer.tsx
    ├── content/
    │   ├── SKILL.md            # verified openbelfry-contributor skill
    │   └── AGENTS.md           # verified repo-root agent instructions
    ├── data/
    │   ├── nav.ts
    │   ├── architecture.ts
    │   ├── starter.ts
    │   ├── mcp.ts
    │   ├── api.ts
    │   └── search.ts
    └── sections/
        ├── Overview.tsx
        ├── Architecture.tsx
        ├── SignIn.tsx
        ├── NextjsStarter.tsx
        ├── McpAgents.tsx
        ├── Contributing.tsx
        └── ApiReference.tsx
```

## Content sources

- `openbelfry-docs-skill/ARCHITECTURE.md`, `CONTRIBUTING.md`, `SKILL.md`, `AGENTS.md`
- `openbelfry-nextjs-starter/README.md`, `.env.example`
- `openbelfry-mcp/README.md`, `src/cli.ts`, `src/server.ts`, `src/tools/`, `src/auth/`, `src/utils/csv.ts`, `data/index.json`
- `server/skills/belfry-app/SKILL.md`
- `server/services/onboarding/belfry_onboarding/discovery.py`, `sessions.py`, `connect.py`
- `chat/src/styles.css` and the belfry theme (`theme.css`, `logo.svg`, `favicon.svg`, `fonts/`) for visual tokens

## Deployment notes

- The site is fully static: deploy `dist/` behind any static host or the included Nginx image.
- Routing is hash-based, so deep links such as `/docs/#architecture` work without server rewrites; `nginx.conf` also provides an SPA fallback.
- No external requests are made at runtime: fonts and the favicon are served from the same origin.
