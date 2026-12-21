# OpenBelfry Docs Web — Build Log

Date: 2026-12-21

## Scope

Built a static-exportable Vite + React + TypeScript documentation site for OpenBelfry in `openbelfry-docs-web`, matching the Belfry dark forest-green visual identity and covering seven sections with verified technical content.

## Completed

1. **Visual identity**
   - Read `chat/src/styles.css` (forest palette), `belfry_onboarding/themes/belfry/theme.css`, `logo.svg` and `favicon.svg`.
   - Set root tokens: `--bg: #1a231d`, `--surface: #2b3a31`, `--surface-2: #33453a`, `--line: rgba(255,255,255,0.1)`, `--text: #f3f6f1`, `--muted`, `--faint`, `--accent: #d6ff52`, `--on-accent: #1a231d`, `--orange: #f89b0e`, `--danger: #ff7a6b`, `--radius: 14px`.
   - Copied five real `.woff2` files (Source Serif 4 latin + latin-ext, Inter latin + latin-ext, JetBrains Mono latin) into `public/fonts/` and loaded them via `@font-face` with the theme's unicode ranges.
   - Copied the real `favicon.svg` to `public/favicon.svg` and rendered the arms-shield mark inline in the sidebar and mobile topbar.

2. **Verified content**
   - Read `ARCHITECTURE.md`, `CONTRIBUTING.md`, `SKILL.md`, `AGENTS.md`, Next.js starter `README.md` and `.env.example`, MCP `README.md`, `src/cli.ts`, all MCP source files (10 tools and inputs), MCP `data/index.json` (48 endpoints, 27 subdomains, recipes, auth/encryption model), `server/skills/belfry-app/SKILL.md`, and onboarding `discovery.py`, `sessions.py`, `connect.py`.
   - Structured into `src/data/` modules and seven section components: Overview, Architecture, Sign in with Belfry, Next.js Starter & Data Export, MCP Server & Agent Setup, Contributor Guide & SKILL.md, API & Well-Known Reference.
   - Copied the full verified `SKILL.md` and `AGENTS.md` into `src/content/` and imported them as raw strings. The contributor page provides tabs to view each file, Copy, and Download as real `.md` files.

3. **UX**
   - Search modal triggered by `/`, `Cmd+K`, `Ctrl+K`, and sidebar/topbar buttons. Index covers sections, headings, endpoints, MCP tools and body text; supports ArrowUp/ArrowDown/Home/End/Enter/Escape.
   - Copy buttons on every code block and config snippet with "Copied" feedback.
   - Sticky desktop sidebar, mobile slide-over drawer, prev/next pager, hash routes for all seven sections.
   - Filterable endpoint catalog on the API reference page.

4. **Deployment & repo files**
   - `Dockerfile` (multi-stage `node:22-alpine` → `nginx:1.27-alpine`), `nginx.conf` (gzip, SPA fallback, immutable caching for `/assets/` and `/fonts/`, `/health` → `200 ok`), `.dockerignore`, `.gitignore`, `README.md`, `ORCH_LOG.md`.
   - `package.json` includes `"typecheck": "tsc --noEmit"`.

## Verification

- `npm install` — completed, exit 0.
- `npm run typecheck` — `tsc --noEmit`, exit 0.
- `npm run build` — `tsc --noEmit && vite build`, exit 0. Output: `dist/index.html`, `dist/assets/index-*.css`, `dist/assets/index-*.js`.
- Local smoke test: served `dist/` with `npx vite preview --port 4173 --host 127.0.0.1`, requested `/` plus the built JS and CSS asset paths from `index.html`, confirmed HTTP 200 and non-empty responses, then stopped the preview server.

## Git

- Initialized repository on branch `main` with local `user.name` "Samer Gassouma" and `user.email` "samer.samm12@gmail.com".
- Committed source and deployment files only; `node_modules/` and `dist/` are ignored.

## Milestone — Documentation Site Upgrade (2026-12-21)

1. **Walkthrough videos**
   - Added 3 H.264 MP4 walkthrough videos in `public/videos/`: `01-belfry-signin-csv-export.mp4` (52.5s), `02-openbelfry-contributor-skill-mcp.mp4` (48.9s), and `03-openbelfry-mcp-setup-and-tools.mp4` (44.0s).
   - Added reusable `<VideoWalkthrough />` player with interactive chapter timestamps and direct download links across Overview, Sign in with Belfry, Contributing & SKILL.md, and MCP Server & Agent Setup.

2. **Technical documentation**
   - Deepened content across all 7 sections: TypeScript PKCE S256, NIP-46 BunkerSigner + NIP-98, headless `/api/v1/session` & NIP-17 DM, `prompt=none` 403 / admin approval / fixed port 43123 troubleshooting, RFC 4180 CSV/JSON export, complete monorepo service/port table, Format 3 E2EE, feature recipes, `SKILL.md`/`AGENTS.md` Cursor & Claude Code install paths, tabbed MCP configs + all 10 tool cards with example JSON, and a filterable 48-endpoint API reference with cURL examples.

3. **Navigation & delivery**
   - Added sticky right-hand "On this page" TOC (`<OnThisPage />`) with scroll spy.
   - Updated `nginx.conf` for `/videos/*.mp4` delivery (`sendfile`, `video/mp4` MIME, `Accept-Ranges`).

4. **Verification**
   - Verified `npm run typecheck`, `npm run build`, and HTTP 200 smoke test across `/`, assets, fonts, and all 3 `/videos/*.mp4` files.

## Milestone — Three-Column Developer Docs Redesign (2026-12-21)

1. **Theme & palette**
   - Replaced the dark forest-green theme and removed every raw hex swatch/palette display from the UI.
   - Added a neutral dark default (`#09090b` background, `#111113` surfaces, `#27272a` borders, `#f4f4f5` text, `#a1a1aa` muted, `#4ade80` accent) plus a light theme with a header toggle persisted in `localStorage` (`openbelfry-theme`).
   - Rewrote `styles.css` around CSS variables; updated `index.html` theme-color/pre-paint theme script and theme-aware `BrandMark`.

2. **Layout**
   - Sticky 56px header with OpenBelfry Docs brand, small badge, `Search docs... ⌘K` trigger, and theme toggle.
   - Sticky 256px grouped left sidebar (Getting Started, Authentication, Developer Tools, Reference) with subtle left-border active indicator and mobile drawer.
   - Center column capped at 780px with uppercase eyebrow, h1, lead, hover `#` heading anchors, left-accent callouts, clean tables, code blocks with language label + Copy, and a shared `Tabs` component.
   - Right sticky 220px "On this page" TOC hidden below 1280px with scroll-spy indicator; prev/next pager on every page; hash routing supports page ids and heading anchors.

3. **Content**
   - Split NIP-46 & Bunker Protocol into its own page; added Run Locally (Docker & Podman) page with clearly marked placeholder commands and a coming-soon note for verified commands/ports.
   - Updated all `openbelfry-mcp` setup/login commands to the zero-flag default (auto-connects to `valleyofthecommons.com`, `--belfry <domain>` optional override).
   - MCP client tabs now cover Claude Code, Codex, Cursor and VS Code (`.vscode/mcp.json` with `"servers"`); kept Next.js starter content on the Sign in page and all three walkthrough videos wired with 16:9 player and caption.

4. **Verification**
   - `npm run typecheck` and `npm run build` exit 0.
   - `grep -riE '1a231d|2b3a31|33453a|f89b0e|d6ff52|f3f6f1' src` returns nothing.
   - Smoke-tested in browser: three-column layout, theme toggle persistence, page routing, tabs, search modal, and video wiring.

## 2026-12-21 23:29 RunLocally verified container commands
- RunLocally page, search and nav updated with verified openbelfry-local-container (ffe108f) Docker/Podman commands and endpoints. typecheck+build pass. Docs container served on 127.0.0.1:8181.
