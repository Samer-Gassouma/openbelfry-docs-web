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
