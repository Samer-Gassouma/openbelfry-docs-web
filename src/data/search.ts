import { VERIFIED_ENDPOINTS } from './api';
import { MCP_TOOLS } from './mcp';
import type { SectionId } from './nav';

export interface SearchEntry {
  section: SectionId;
  anchor?: string;
  title: string;
  subtitle: string;
  kind: 'Section' | 'Guide' | 'Endpoint' | 'MCP tool' | 'Concept' | 'Reference' | 'Video' | 'Troubleshooting';
  text: string;
}

const NEW_ENTRIES: SearchEntry[] = [
  {
    section: 'run-locally',
    anchor: 'run-locally-quickstart',
    title: 'Run Locally (Docker & Podman)',
    subtitle: 'openbelfry-local-container: Docker and Podman tabs, run.sh helper, local endpoints on 127.0.0.1:8180',
    kind: 'Guide',
    text: 'Run OpenBelfry locally with openbelfry-local-container: rootless-safe USER 1000:0, zero .env or external DB/SMTP required; bundles real Rust belfry-signer and Python belfry-onboarding on SQLite, built-in aiosmtpd dev mail catcher, auto-seeded admin dev@belfry.local. Docker: docker compose up -d --build; docker build -t openbelfry-local . && docker run -d --name openbelfry-local -p 8180:8100 -v belfry-data:/data openbelfry-local; docker logs -f openbelfry-local. Podman equivalents. Auto-detect helper ./run.sh up down logs status reset. Live local endpoints: http://127.0.0.1:8180/ Home, /.well-known/belfry.json Discovery, /connect/authorize Sign in OAuth PKCE, /console Admin Console, /apps App Approvals, /health Health. Test sign-in with dev@belfry.local zero SMTP, 6-digit code in container logs, approve local apps at http://127.0.0.1:8180/apps. OPENBELFRY_ORIGIN=http://127.0.0.1:8180 node dist/cli.js setup.',
  },
  {
    section: 'nip46',
    anchor: 'sign-in-nip46',
    title: 'NIP-46 & Bunker Protocol',
    subtitle: 'bunker:// URL, BunkerSigner, signer methods, NIP-98 signing without a private key',
    kind: 'Guide',
    text: 'NIP-46 bunker remote signing over wss://bunker.<domain>. bunker://<connection pubkey>?relay=...&secret=...; fresh client key; BunkerSigner from nostr-tools/nip46; methods connect get_public_key sign_event nip44_encrypt nip44_decrypt nip04_encrypt nip04_decrypt ping get_relays switch_relays derive_secret; NIP-98 kind 27235.',
  },
  {
    section: 'overview',
    anchor: 'overview-videos',
    title: 'Video Walkthroughs',
    subtitle: 'Three inline video previews: Sign in, Contributing, MCP setup',
    kind: 'Video',
    text: 'Video 1 /videos/01-belfry-signin-csv-export.mp4 52.5s — Sign in with Belfry + Next.js Starter + CSV/JSON Export. Chapters: 0:00 Overview, 0:08 Belfry Discovery & PKCE, 0:20 Sign-In & Session, 0:34 Dashboard & RFC 4180 CSV/JSON Export. Jump to #sign-in. Download MP4.',
  },
  {
    section: 'overview',
    anchor: 'overview-videos',
    title: 'Video 2 — Contributing to OpenBelfry + SKILL.md & AGENTS.md',
    subtitle: '48.9s · Monorepo Layout, Services & Ports, SKILL.md & AGENTS.md, Testing & PR Workflow',
    kind: 'Video',
    text: '/videos/02-openbelfry-contributor-skill-mcp.mp4 48.9s walkthrough. Chapters: 0:00 Monorepo Layout, 0:12 Services & Ports, 0:24 SKILL.md & AGENTS.md, 0:36 Testing & PR Workflow. Jump to #contributing. Download MP4.',
  },
  {
    section: 'overview',
    anchor: 'overview-videos',
    title: 'Video 3 — openbelfry-mcp Setup on Port 43123 + All 10 MCP Tools',
    subtitle: '44.0s · Browser auth, architecture/docs tools, identity/CSV export, all 10 tools',
    kind: 'Video',
    text: '/videos/03-openbelfry-mcp-setup-and-tools.mp4 44.0s walkthrough. Chapters: 0:00 Overview, 0:06 Setup on Port 43123 & Browser Auth, 0:17 Architecture & Docs Tools, 0:27 Identity & RFC 4180 CSV Export, 0:37 All 10 Tools Summary. Jump to #mcp-agents. Download MP4.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-oauth',
    title: 'PKCE S256 TypeScript helper (code_verifier, SHA-256 base64url, state)',
    subtitle: 'Copy-pasteable generateCodeVerifier / generateCodeChallenge / generateState + authorize URL',
    kind: 'Guide',
    text: 'Complete TypeScript PKCE helper using crypto.getRandomValues and crypto.subtle.digest SHA-256 base64url. 48 random bytes -> 64 chars code_verifier; 24 random bytes state CSRF; code_challenge = BASE64URL(SHA256(ASCII(verifier))); code_challenge_method=S256; buildBelfryAuthorizeUrl.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-oauth',
    title: 'Exact /connect/authorize parameters and /connect/token request/response',
    subtitle: 'client_id, redirect_uri, state, code_challenge, S256, bunker_url JSON, token error envelope',
    kind: 'Reference',
    text: 'GET /connect/authorize query parameters: client_id, redirect_uri exact, state, code_challenge >=43 chars, code_challenge_method=S256, optional prompt=none. POST /connect/token JSON grant_type=authorization_code code client_id redirect_uri code_verifier client_pubkey optional. Response bunker_url token_type bunker pubkey npub. Errors invalid_grant app_not_approved own_key key_taken invalid_request.',
  },
  {
    section: 'nip46',
    anchor: 'sign-in-nip46',
    title: 'BunkerSigner (nostr-tools) + NIP-98 signing without a private key',
    subtitle: 'parseBunkerInput, new BunkerSigner, signEvent kind 27235, Authorization Nostr header',
    kind: 'Guide',
    text: 'Complete TypeScript snippet importing BunkerSigner and parseBunkerInput from nostr-tools/nip46, generateSecretKey from nostr-tools. connect(), getPublicKey(), signer.signEvent({pubkey, kind:27235, created_at, tags:[u,method,payload], content:""}) then base64 event in Authorization: Nostr header. signer.close(). Never touches member private key.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-dm',
    title: 'NIP-17 DM sign-in TypeScript (wrapEvent) and conversation replies',
    subtitle: 'nostr-tools/nip17 wrapEvent, belfry code_sent/open/bunker replies',
    kind: 'Guide',
    text: 'NIP-17 gift wrap TypeScript using generateSecretKey, getPublicKey and wrapEvent from nostr-tools/nip17 with discovery.sign_in.sessions.pubkey and relays. JSON body nip05 app client. Replies belfry code_sent, belfry open, bunker bunker://, nip05. Error codes unknown app_address too_many wrong_code expired own_key app_not_approved.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-https',
    title: 'Headless HTTPS NIP-98 TypeScript snippet for /api/v1/session',
    subtitle: 'finalizeEvent kind 27235 payload SHA-256; session and verify responses',
    kind: 'Guide',
    text: 'Complete headless TypeScript client signing NIP-98 with a fresh session key: finalizeEvent kind 27235 tags u method payload; POST /api/v1/session {"nip05","app","client"} -> code_sent; POST /api/v1/session/verify {"code"} -> open bunker_url pubkey npub nip05. Error codes 404 unknown 403 app_not_approved 409 no_email own_key mismatch key_taken 410 expired 422 invalid wrong_code 429 too_many 503 signer.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-troubleshoot-none',
    title: 'Troubleshooting: prompt=none returns HTTP 403 before redirect_uri approval',
    subtitle: 'connect.py:594 — unapproved address never redirected, not even an error',
    kind: 'Troubleshooting',
    text: 'Why prompt=none returns HTTP 403 before the app/redirect_uri is approved: connect.py lines 589-603 discards the flow and serves a 403 HTML page instead of redirecting to an unapproved address (open redirect protection). Approved app + signed-out browser gets 302 error=login_required&state. openbelfry-mcp uses normal authorize page by default and --silent falls back on login_required.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-troubleshoot-approval',
    title: 'Troubleshooting: admin approval at belfry.<domain>/apps and kinds 8550/8551/8552',
    subtitle: 'Approval request 8550, approved 8551, withdrawn 8552, tags r/client/p/alt/e',
    kind: 'Troubleshooting',
    text: 'How admin approval works: Nostr events kind 8550 request signed by member, 8551 approved signed by admin, 8552 withdrawn signed by admin, tags r app address, client name, p belfry pubkey, alt NIP-31; 8551 e tags name requests answered. Latest 8551/8552 by current admins decides. Admins approve at https://belfry.<domain>/apps; log at belfry.<domain>/monitor. Exact app URI only; localhost does not approve production.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-troubleshoot-port',
    title: 'Troubleshooting: why fixed port 43123 avoids re-approval across runs',
    subtitle: 'http://127.0.0.1:43123/callback approved once; port busy falls back to ephemeral',
    kind: 'Troubleshooting',
    text: 'openbelfry-mcp setup/login defaults its callback server to fixed port 43123 so redirect_uri http://127.0.0.1:43123/callback is approved once at https://belfry.<domain>/apps and reused every run. If port 43123 is busy (EADDRINUSE) it falls back to an ephemeral port logged to stderr that needs its own approval; --port <n> or --port 0 configures it.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-env-local',
    title: 'Full .env.local example',
    subtitle: 'NEXT_PUBLIC_BELFRY_DOMAIN, NEXT_PUBLIC_APP_URL, BELFRY_CLIENT_ID, SESSION_SECRET, demo mode',
    kind: 'Guide',
    text: 'Complete .env.local example for local development and production notes: NEXT_PUBLIC_BELFRY_DOMAIN=valleyofthecommons.com, NEXT_PUBLIC_APP_URL=http://localhost:3000, BELFRY_CLIENT_ID=openbelfry-nextjs-starter, BELFRY_API_URL=, SESSION_SECRET from openssl rand -hex 32, NEXT_PUBLIC_BELFRY_DEMO_MODE=true; production HTTPS origin and demo false.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-pkce-code',
    title: 'Starter PKCE / authorize / token exchange TypeScript (Node crypto)',
    subtitle: 'generateCodeVerifier 43 chars, createHash S256, buildAuthorizeUrl, exchangeAuthorizationCode',
    kind: 'Guide',
    text: 'Next.js starter src/lib/belfry-auth.ts core functions using node:crypto randomBytes 32 base64url code_verifier, createHash sha256 ascii base64url code_challenge, randomBytes 24 state, buildAuthorizeUrl URLSearchParams, exchangeAuthorizationCode POST fetch JSON grant_type authorization_code.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-login-code',
    title: 'App Router handler GET /api/auth/login (full code)',
    subtitle: 'Discovery, PKCE, sealed belfry_oauth_tx cookie, redirect to /connect/authorize',
    kind: 'Guide',
    text: 'Full Next.js App Router route handler src/app/api/auth/login/route.ts: getBelfryDomain getCallbackUrl getClientId isSecureAppUrl, discoverBelfry, generateState codeVerifier codeChallenge, buildAuthorizeUrl, sealOAuthTransaction cookie belfry_oauth_tx oauthTransactionCookieOptions, 302 redirect, Cache-Control no-store, failureRedirect config_error.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-callback-code',
    title: 'App Router handler GET /api/auth/callback (full code)',
    subtitle: 'State check, token exchange, signed belfry_session cookie, /dashboard redirect',
    kind: 'Guide',
    text: 'Full Next.js route handler src/app/api/auth/callback/route.ts: sanitizeErrorCode, unsealOAuthTransaction, safeEqualString state, discoverBelfry, exchangeAuthorizationCode, sealSession with compactDiscovery, clear transaction cookie, set belfry_session cookie, 303 redirect /dashboard, error redirects missing_transaction invalid_request invalid_state token_exchange_failed config_error.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-export-code',
    title: 'App Router handler GET /api/belfry/export with optional /api/export alias',
    subtitle: 'format csv|json, dataset passes|profile|all, fields, attachment headers',
    kind: 'Guide',
    text: 'Full Next.js exporter route src/app/api/belfry/export/route.ts and optional alias src/app/api/export/route.ts re-export. getActiveSession, 401 unauthenticated, invalid_format invalid_dataset invalid_fields, flattenSessionForExport pickExportFields resolveSelectedFields buildExportFilename toCsv toJson, Content-Type text/csv or application/json, Content-Disposition attachment, Cache-Control no-store X-Content-Type-Options nosniff.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-export-lib-code',
    title: 'RFC 4180 CSV + JSON export implementation code',
    subtitle: 'escapeCsvCell, toCsv CRLF, toJson, buildExportFilename, flattenSessionForExport',
    kind: 'Guide',
    text: 'Full RFC 4180 export helpers: escapeCsvCell quotes commas double quotes CR LF and doubles embedded quotes, null empty, objects arrays compact JSON, Date ISO. toCsv header row CRLF trailing CRLF. toJson pretty two spaces. buildExportFilename belfry-<dataset>-<UTC timestamp>.csv/json. flattenSessionForExport passes profile all. bunkerUrl never included.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-ports',
    title: 'Complete service & port table',
    subtitle: 'onboarding 8100, blossom-gate 3100, mint 3338, chat 3300, groups-relay 3190, groups 3150, git 3170, calendar 3200, wallet 3400, vote 3500, village 3600-3900, mail-in 2525',
    kind: 'Reference',
    text: 'Complete host port mappings: onboarding 8100:8100; signer 8200 internal; chat 3300:80; relay 3090:8080; groups-relay 3190:3334; bunker relay 3080:8080; blossom-gate 3100:80 -> blossom:3000; git 3170:7334; mint 3338:8085; groups 3150:80; calendar 3200:80; wallet 3400:80; vote 3500:8080; village people/market/photos/programme 3600/3700/3800/3900; mail-in 2525:2525; mailpit 8025:8025; push-gateway no host port 8200 internal; apps 3000:3000; issuer 7005; verifier 7004; odoo 8069; authentik 9000; postgres 5432 redis 6379 internal.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-monorepo',
    title: 'Monorepo directory map',
    subtitle: 'server/, chat/, openbelfry-dev-kit/ verified directory tree',
    kind: 'Reference',
    text: 'Full monorepo directory tree: open-belfry/server docs/requirements encrypted.md services/onboarding/belfry_onboarding app.py connect.py apps.py appsignin.py sessions.py discovery.py holder_invites.py retries.py wallet_tokens.py passlogin.py register.py guardrails.py tests/ services/signer src/ infra/docker-compose.yml docker-compose.prod.yml proxy/Caddyfile shipped-apps/chat skills/belfry-app; chat src/config.ts src/core/ src/ui/ vectors/ tools/vectors/check.mjs; dev-kit openbelfry-docs-skill nextjs-starter mcp docs-web.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-e2ee-keys',
    title: 'Format 3 keys: device keys, conversation key pair and NIP-44',
    subtitle: 'Kind 8570 device lists, NIP-44 conv() encryption, group key K/k, belfry signer identity keys do not decrypt',
    kind: 'Concept',
    text: 'Format 3 E2EE deep dive: every device makes its own device key at sign-in; belfry publishes kind 8570 device lists signed by belfry key with tags p account, n counter, prev chain, device pubkeys; current list highest n. Sending device makes conversation key pair K/k; k encrypted once per participant device with NIP-44 nip44(conv(makerSecret, devicePub), key_rumor); messages encrypted with nip44(conv(deviceSecret, K), rumor). Signer identity keys cannot decrypt.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-e2ee-envelopes',
    title: 'Format 3 envelopes (8571) and messages (8572)',
    subtitle: 'd alias sha256("belfry:key:"+K+":"+account), seal kind 13, private group h tag, NIP-44',
    kind: 'Concept',
    text: 'Kind 8571 key envelopes: key rumor JSON kind 8571 content k hex tags K p list h; people envelope one per person on community relay with d alias sha256 belfry:key:K:account and content map device pubkey -> nip44(conv(E secret, device pub), seal kind 13 JSON). Private group envelope on groups relay tags h group d K plus maker. Kind 8572 messages: seal kind 13 signed by sending device, rumor kinds 14/15/7/5/1301, outer one-time key, silent=1 on sender copy; private group outer pubkey account through signer, tags h d K; ephemeral typing 28572.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-e2ee-channels',
    title: 'Format 3 encrypted channels: people conversations vs private groups',
    subtitle: 'p tags + author, NIP-29 private group kind 39002 member list, groups relay hides events',
    kind: 'Concept',
    text: 'Encrypted channels: people conversation is set of accounts in rumor p tags plus author (Notes to myself = one person); device set is union of current 8570 lists of people; 1-100 devices encrypted, over 100 no lock. Private group is NIP-29 group with private metadata; people from group member list kind 39002 on groups relay; every group event encrypted with group conversation key; relay hides private-group events from non-members. Lazy rotation when device list changed or key 30 days old.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-e2ee-lifecycle',
    title: 'Format 3 new devices, key packs 8573, asks 8574, answers 8575, limits and privacy',
    subtitle: 'Share earlier messages, revoke device, 20/100/1000 device limits, AES-256-GCM files',
    kind: 'Concept',
    text: 'New device asks with kind 8574; older device shares keys in 8573 key packs up to 40000 bytes each or removes device; answer kind 8575 shared|removed. Removal writes new list, removed device revoked, deletes messages/keys next online. Limits 20 devices/person, 100 people conversation, 1000 private group (envelopes up to 200 entries each; refuses above 1000). Files AES-256-GCM encrypted on device before Blossom. Metadata not hidden; dishonest belfry or mailbox takeover can add device and read new messages only.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-caddy',
    title: 'Recipe B — add a service behind Caddy',
    subtitle: 'docker-compose.yml, docker-compose.prod.yml ports !reset [], Caddyfile reverse_proxy security csp limit admin_only',
    kind: 'Guide',
    text: 'Step-by-step add a service behind Caddy: add service to server/infra/docker-compose.yml with dev host port, hardened read_only tmpfs security_opt cap_drop, healthcheck, networks edge; production docker-compose.prod.yml resets ports with !reset [] and Caddy proxies over Compose network. Add Caddyfile site block myapp.{$BELFRY_DOMAIN} import security import csp import limit import admin_only reverse_proxy myapp:8080 header_up X-Forwarded-For {client_ip}. Point DNS, TLS ACME, secrets in infra/secrets, validate compose config and Caddyfile, make up-app and make smoke.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-endpoint',
    title: 'Recipe A code — onboarding endpoint module + pytest',
    subtitle: 'FastAPI register, run_in_threadpool, authenticate, retries.repeatable, retries.begin, ApiError',
    kind: 'Guide',
    text: 'Example Python onboarding endpoint belfry_onboarding/ping.py with register(app), @app.post("/api/ping"), @retries.repeatable, run_in_threadpool(holder_invites.authenticate, services, request.app.state.api_seen, authorization, POST, path, raw), json.loads object check 400 invalid_json, await retries.begin(request, who, data), JSONResponse ok pubkey Cache-Control no-store. TestClient(create_app(services)) pytest test_ping requires_nip98 401 unauthorized.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-chat',
    title: 'Recipe C code — chat screen Ping.tsx and App.tsx route wiring',
    subtitle: 'BELFRY.api belfryFetch, lazyOf(() => import("./Ping"), "PingView"), section dispatch',
    kind: 'Guide',
    text: 'Complete chat UI example: chat/src/ui/Ping.tsx imports BELFRY from config and belfryFetch from core/net, useEffect fetch BELFRY.api /ping, renders Reachable. Wire in chat/src/ui/App.tsx const PingView = lazyOf(() => import("./Ping"), "PingView") and else if (section === "ping") view = <PingView /> in Village dispatch; navigate with go("ping") hash route.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-pr-checklist',
    title: 'PR & git hygiene checklist',
    subtitle: 'Branch, atomic commits, stage by path, no secrets, test commands, deploy actions, no PII',
    kind: 'Troubleshooting',
    text: 'Git and PR hygiene checklist: branch from main feat/ fix/; small atomic commits with tests, imperative subject, no AI/tool co-author trailers; stage files by path never git add -A; never commit infra/.env infra/secrets keys custody seeds *.sqlite* dist node_modules tsconfig.tsbuildinfo generated bundles; PR names requirement/contract and exact test results and deploy-time actions; no PII or secrets or rendered URL text; update vectors for wire changes.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-skill-install',
    title: 'Install SKILL.md & AGENTS.md for Cursor and Claude Code',
    subtitle: '.cursor/skills/openbelfry/SKILL.md and .claude/skills/openbelfry/SKILL.md one-command paths',
    kind: 'Guide',
    text: 'One-command install paths: copy docs-skill ARCHITECTURE.md CONTRIBUTING.md SKILL.md to .openbelfry/ and AGENTS.md to repo root; Cursor mkdir -p .cursor/skills/openbelfry and cp SKILL.md .cursor/skills/openbelfry/SKILL.md plus .cursor/rules/openbelfry.mdc; Claude Code mkdir -p .claude/skills/openbelfry and cp SKILL.md .claude/skills/openbelfry/SKILL.md plus @AGENTS.md import in CLAUDE.md. View/copy/download raw SKILL.md and AGENTS.md.',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-install',
    title: 'Full install and setup walkthrough for valleyofthecommons.com',
    subtitle: 'npm install, npm run index, npm run build, npm link, openbelfry-mcp setup',
    kind: 'Guide',
    text: 'Install and build openbelfry-mcp: cd openbelfry-mcp, npm install, npm run index rebuilds data/index.json, npm run build compiles dist/cli.js, npm link exposes openbelfry-mcp bin. Run openbelfry-mcp setup with fixed callback port 43123; variants --client claude --write-config, --client all --write-config --silent, --port 43123 --no-browser, --client none. Or node dist/cli.js setup (zero-flag default).',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-clients',
    title: 'Tabbed MCP client configuration: Claude Code, Codex, Cursor, VS Code',
    subtitle: 'Copyable .mcp.json, ~/.codex/config.toml, .cursor/mcp.json, .vscode/mcp.json tabs',
    kind: 'Guide',
    text: 'Interactive tabbed copyable client configs: Claude Code .mcp.json mcpServers openbelfry command node args dist/cli.js and claude mcp add openbelfry; Cursor .cursor/mcp.json; Codex ~/.codex/config.toml [mcp_servers.openbelfry] command node args; VS Code .vscode/mcp.json servers openbelfry type stdio command node args path. Use --client and --write-config.',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-security',
    title: 'Fail-closed security model: 0600 session file, no secrets in model context',
    subtitle: 'requireSession, AuthError, isError true, atomic 0600/0700 session.json, status presence booleans',
    kind: 'Concept',
    text: 'Fail-closed security model: session file ~/.config/openbelfry-mcp/session.json mode 0600 inside 0700 dir written atomically via temp+rename; OPENBELFRY_SESSION_PATH override. No secrets returned to model context: connect_belfry returns domain/pubkey/npub/mode/expiresAt only; whoami check_pass export_data_csv never emit tokens bunker URL signing keys; status prints credential presence booleans; setup prints bunker URL saved not printed. requireSession rejects missing malformed expired or empty credentials; unauthorized result has isError true with openbelfry-mcp setup.',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-remote',
    title: 'Deploy first-party Belfry Remote MCP behind Caddy at mcp.<domain>',
    subtitle: '--http --port 3456 Streamable HTTP stateless /mcp, Caddy reverse_proxy 127.0.0.1:3456, admin_only protection',
    kind: 'Guide',
    text: 'Deploy openbelfry-mcp as Remote MCP: node dist/cli.js --http --port 3456 binds 127.0.0.1:3456, stateless Streamable HTTP at http://127.0.0.1:3456/mcp accepting POST GET DELETE (404 other paths, 405 other methods). Run setup --client none on host first. Caddyfile mcp.{$BELFRY_DOMAIN} import security import admin_only /mcp / reverse_proxy 127.0.0.1:3456 header_up X-Forwarded-For {client_ip}. No built-in auth — restrict with admin_only or authenticating proxy, never expose anonymously. OPENBELFRY_SESSION_PATH shared session file.',
  },
  {
    section: 'api-reference',
    anchor: 'api-endpoints',
    title: 'Endpoint cURL examples, auth types and JSON response shapes',
    subtitle: 'Filter by Public / NIP-98 / OAuth / Session / Internal; expand any of 48 endpoints',
    kind: 'Reference',
    text: 'Filterable searchable 48 endpoint catalog with auth types Public NIP-98 OAuth Session Internal, HTTP methods, host mapping, purpose, source, copyable cURL examples and JSON/HTTP response shapes. Expand a row for cURL and response. NIP-98 header kind 27235; Blossom BUD-02 kind 24242; Bearer access token /api/nostr; internal signer bearer signer_token.',
  },
];

const MANUAL_ENTRIES: SearchEntry[] = [
  {
    section: 'overview',
    anchor: 'overview-start',
    title: 'Overview & Quickstart',
    subtitle: 'What OpenBelfry is and where to begin',
    kind: 'Section',
    text: 'OpenBelfry is a community-run server: one Docker Compose project (belfry) plus browser and phone apps. Caddy is the only public entry point. Default install runs Belfry’s own signer (SIGNER=belfry), own SQLite register (REGISTER=belfry), community relay rnostr, groups relay zooid (NIP-29), Blossom, mail, console, chat, and git. Stack: FastAPI onboarding, Rust signer, rnostr relay, zooid groups relay, keycast-relay bunker relay, Blossom, web chat, Caddy.',
  },
  {
    section: 'overview',
    anchor: 'overview-quickstart',
    title: 'Choose your quickstart',
    subtitle: 'Next.js starter, MCP agent, external OAuth app, or core contribution',
    kind: 'Guide',
    text: 'Quickstart paths: run the Next.js 15 starter with Sign in with Belfry and CSV/JSON export; connect a coding agent with the 10-tool MCP server in one command; integrate Sign in with Belfry into a custom web app with OAuth 2.0 + PKCE; contribute to open-belfry/server or open-belfry/chat with the contributor skill and recipes.',
  },
  {
    section: 'overview',
    anchor: 'overview-defaults',
    title: 'Default install at a glance',
    subtitle: 'SIGNER=belfry, REGISTER=belfry, shipped services and optional apps',
    kind: 'Concept',
    text: 'Default install: onboarding, signer, relay, groups-relay, bunker relay, blossom-gate and blossom, git, mail-in, chat, Caddy. REGISTER=belfry keeps SQLite register.sqlite. Optional: Odoo add-on (--odoo, shop.<domain>), Vote, Village (people, market, photos, programme), calendar, groups, wallet, mint, issuer, verifier, push-gateway (PUSH_GATEWAY=1), Keycast and Authentik legacy.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-system',
    title: 'System map & request path',
    subtitle: 'Caddy proxy, services, backends and data stores',
    kind: 'Section',
    text: 'System map: browsers and phone apps reach Caddy proxy, which routes to onboarding :8100, chat :3300 / shipped static, relay rnostr, groups-relay zooid, blossom-gate :3100 to blossom :3000, bunker relay, git :3170, mail-in :2525, vote / village optional. Onboarding talks to signer :8200 internal, relay, groups-relay, blossom, mail-in, push-gateway optional. Signer exchanges with bunker relay. Stores: community-relay volumes, Postgres, blossom-data, register-data SQLite or Odoo, signer-data.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-services',
    title: 'Services & components',
    subtitle: 'Onboarding, signer, relays, Blossom, chat, Caddy proxy, register',
    kind: 'Reference',
    text: 'Onboarding FastAPI Python 3.12 on port 8100; signer Rust belfry-signer on internal signer-api:8200 and NIP-46 on wss://bunker.<domain>; community relay rnostr 8080; groups relay zooid NIP-29 3334; bunker relay keycast-relay 8080; Blossom behind blossom-gate 25MB cap BUD-02 kind 24242; web chat static build; Caddy proxy TLS rate limits CSP admin_only; register SQLite REGISTER=belfry or Odoo; Postgres and Redis internal.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-subdomains',
    title: 'Hosts, subdomains & local ports',
    subtitle: 'Caddy host map from infra/proxy/Caddyfile and docker-compose host ports',
    kind: 'Reference',
    text: 'Caddy hosts: belfry.<domain> onboarding 8100:8100 (API /api/v1, console, /connect, /me/login); apex <domain> 8100; chat.<domain> 3300:80; relay.<domain> and relay.members.<domain> 3090:8080; bunker.<domain> 3080:8080; groups-relay.<domain> 3190:3334; blossom.<domain> 3100:80; git.<domain> 3170:7334; pass. and dropbox. 8100; preview. and *.preview. 8100; push.<domain> no host port; vote.<domain> 3500:8080; people./market./photos./programme. 3600/3700/3800/3900; mint.<domain> 3338:8085; calendar./wallet./groups. 3200/3400/3150; apps.<domain> Keycast 3000 or onboarding; login./shop. Authentik 9000 Odoo 8069; issuer./verifier. 7005/7004. Not Caddy hosts: mail-in 2525, mailpit 8025, dovecot/mail-submit, Postgres/Redis internal.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-data',
    title: 'Data stores & volumes',
    subtitle: 'Register SQLite, signer custody, relay and Blossom volumes',
    kind: 'Reference',
    text: 'Register: REGISTER=belfry keeps SQLite register.sqlite in register-data at /data/register; REGISTER=odoo adds Odoo 19 + Postgres 16. Signer: signer-data at /data holds /data/signer.sqlite3; keys sealed with signer_master_key; custody seed read-only from CUSTODY_SEED_DIR default ./secrets/custody; back up both. Relays/Blossom volumes community-relay-config, community-relay-data, relay-data, blossom-data; optional mint-data, git-data, vote-data, imap-mail. Secrets live in infra/secrets/, not env vars.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-repos',
    title: 'Repository map',
    subtitle: 'server, chat, signer, onboarding, infra and dev-kit repos',
    kind: 'Reference',
    text: 'open-belfry/server holds onboarding API, signer, relay config, proxy and contracts. open-belfry/chat holds the TypeScript React PWA. Dev kit: openbelfry-docs-skill, openbelfry-nextjs-starter, openbelfry-mcp, openbelfry-docs-web. Key onboarding modules: app.py create_app, console.py map_host, discovery.py, holder_invites.py ApiError authenticate api_seen, retries.py, wallet_tokens.py check_nip98, sessions.py, connect.py, passlogin.py, places.py. Chat: src/core, src/ui/App.tsx, common.tsx useRoute go, vectors. Infra: docker-compose.yml, docker-compose.prod.yml, proxy/Caddyfile.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-e2ee',
    title: 'Format 3 end-to-end encryption',
    subtitle: 'One key pair per conversation, kinds 8570–8575, limits and rotation',
    kind: 'Concept',
    text: 'E2EE format 3: one key pair K/k per conversation. Sending device makes K/k, encrypts k to every participant device, each message names K. Sessions are device keys that never leave the device. Kinds 8570 device lists (public keys only), 8571 key envelopes, 8572 messages, 8573 key packs, 8574/8575 asks/answers, 28572 typing. New devices get earlier keys only when an older device shares; removed devices are revoked. Limits: 20 devices per person, 100 devices per people conversation, 1000 for private groups. Private-group files are AES-256-GCM encrypted on device before Blossom upload. Signer identity keys do not decrypt conversations. Rotation when any device list changed or key is 30 days old. Does not hide metadata.',
  },
  {
    section: 'architecture',
    anchor: 'architecture-invariants',
    title: 'Key invariants & API rules',
    subtitle: 'PRIV-30, SRV-40..42, NIP-98, UI-30..35, wire contracts, SRV-3',
    kind: 'Concept',
    text: 'Invariants: identity and membership separate; private keys never leave the machine that made them (PRIV-30); signer holds identity keys; devices make their own key. Register SQLite. Local and offline first with IndexedDB outbox (SRV-67). Wire formats never invented by one platform (N-0), prefer existing NIPs (N-00). API rules SRV-40..42: fixed JSON error codes, CORS on errors, 503 relay with Retry-After never empty 200, NIP-98 on signed calls, idempotent creates. Privacy: no PII, never render text from URL, no secrets in logs. Names not ids UI-30..35. No community look in code SRV-3.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-paths',
    title: 'Sign in with Belfry — three paths',
    subtitle: 'Web apps, non-redirect apps, and the MCP CLI',
    kind: 'Section',
    text: 'Every member has an address like xavier@belfry.sh: a Nostr NIP-05 name whose key the belfry’s signer holds. Apps never see that key. Three sign-in paths: web apps redirect to belfry.<domain>/connect/authorize (OAuth 2.0 code + PKCE S256) and exchange at /connect/token; apps that cannot redirect (bots, agents, native apps) use NIP-17 DM or NIP-98 signed HTTPS /api/v1/session + /api/v1/session/verify; the openbelfry-mcp CLI uses the browser flow on 127.0.0.1:43123.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-oauth',
    title: 'OAuth 2.0 Authorization Code + PKCE S256',
    subtitle: '/connect/authorize, /connect/token, single-use codes, bunker_url response',
    kind: 'Guide',
    text: 'Redirect to GET https://belfry.<domain>/connect/authorize?client_id=<your app>&redirect_uri=<your page>&state=<random>&code_challenge=<S256 of verifier>&code_challenge_method=S256[&prompt=none]. PKCE S256 mandatory, code_challenge >= 43 chars, code_verifier = base64url(48 random bytes) 64 chars. Member signs in with e-mail + 6-digit code (10 min five tries), passkey, or one tap. Callback carries code and state. Exchange at POST https://belfry.<domain>/connect/token JSON or form: grant_type=authorization_code, code, client_id, redirect_uri, code_verifier. Answer bunker_url, token_type bunker, pubkey, npub. Codes single-use 300s, flows 1800s. prompt=none returns error=login_required when not signed in. Legacy apps.<domain>/api/oauth/* returns access_token, refresh_token, expires_in 3600, scope policy:belfry-event, bunker_url. Refresh tokens single-use and rotate. /connect/revoke and /connect/logout end flow.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-approval',
    title: 'Admin approval at belfry.<domain>/apps',
    subtitle: 'Kinds 8550 request, 8551 approve, 8552 withdraw; app address',
    kind: 'Concept',
    text: 'A belfry opens sessions only for apps its admins approved. An app is known by its address: the return address of its sign-in (redirect_uri without query or fragment) or the app address given over DM/HTTPS. Localhost callbacks are allowed (http only on localhost and 127.0.0.1); other apps must use https; private IPs and arbitrary schemes are not accepted. Until approved a member who signs in sends the admins a request (Nostr kind 8550 with tags r app address, client name, p belfry key); approval kind 8551; withdrawal kind 8552; visible at belfry.<domain>/monitor; admins approve at belfry.<domain>/apps. Unapproved apps get no redirect, not even an error: the belfry shows a 403 page. An approval covers that exact app URI; approving localhost does not approve production.',
  },
  {
    section: 'nip46',
    anchor: 'sign-in-nip46',
    title: 'NIP-46 bunker:// remote signing',
    subtitle: 'wss://bunker.<domain>, BunkerSigner, methods, binding and expiry',
    kind: 'Concept',
    text: 'Connect to the bunker:// URL with a fresh client key as NIP-46 client: nostr-tools BunkerSigner.fromBunker(sessionSecret, parseBunkerInput(url)) then connect(). Relay wss://bunker.<domain>. URL bunker://<connection pubkey>?relay=wss://bunker.<domain>&secret=... The URL secret binds the session key on first use; client_pubkey may bind it at token exchange; unclaimed connections expire after 600 seconds (SIGNER_UNCLAIMED_SECONDS=600). Methods: connect, get_public_key, sign_event, nip44_encrypt, nip44_decrypt, nip04_encrypt, nip04_decrypt, ping, get_relays, switch_relays (null), Belfry derive_secret (own apps/wallet only). get_public_key returns the person’s key and sign_event signs with it. Never ask for or handle the person’s own key or password. One session key per device and sign-in.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-headless',
    title: 'Headless sessions: /api/v1/session & NIP-17 DM',
    subtitle: 'For bots, agents and native apps that cannot redirect',
    kind: 'Guide',
    text: 'Discover GET https://<domain>/.well-known/belfry.json and read sign_in.sessions {pubkey, npub, relays, api: https://belfry.<domain>/api/v1/session}. Make a fresh session key pair. NIP-17 DM: from the session key send belfry’s key a kind 14 private message sealed and gift-wrapped kind 1059 (nip17.wrapEvent in nostr-tools) on the relays with {"nip05": "xavier@belfry.sh", "app": "https://your.app/"}. Replies ["belfry","code_sent"], then after sending the 6-digit code in the conversation ["belfry","open"], ["nip05","xavier@belfry.sh"], ["bunker","bunker://..."]. Errors unknown, app_address, too_many, wrong_code, expired, own_key, app_not_approved. Or HTTPS NIP-98 signed with the session key: POST /api/v1/session {"nip05","app","client?"} -> {"state":"code_sent","to","nip05"}; POST /api/v1/session/verify {"code":"123456"} -> {"state":"open","bunker_url","npub","nip05"}. Error codes 404 unknown, 403 app_not_approved, 409 no_email own_key mismatch key_taken, 410 expired, 422 invalid wrong_code, 429 too_many, 503 signer.',
  },
  {
    section: 'sign-in',
    anchor: 'sign-in-rules',
    title: 'Sign-in rules',
    subtitle: 'Never handle identity keys, one session key per device, logout and revoke',
    kind: 'Concept',
    text: 'Never ask for or handle the person’s own key or a password. One session key per device and sign-in; do not reuse across people. Members-only relays and Blossom accept events signed by the person’s key through the session, not by the session key itself. Store the bunker URL with the session key; sign out forgets both, and the person can end the session from their account. Web sign-out: GET https://belfry.<domain>/connect/logout?return_to=<your page>; POST /connect/revoke or /api/oauth/revoke {token}. NIP-98 rules: kind 27235, Authorization Nostr base64 JSON, tags u method payload, created_at within 60s, single-use id, no cookies.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-start',
    title: 'Next.js Starter & Data Export',
    subtitle: 'Next.js 15 App Router starter, signed cookie session, CSV/JSON export',
    kind: 'Section',
    text: 'openbelfry-nextjs-starter: clean production-quality Next.js 15 App Router TypeScript starter for Sign in with Belfry and one-click CSV/JSON data export. Implements OAuth 2.0 Authorization Code + PKCE S256, keeps session in signed HttpOnly cookie, developer dashboard, downloads passes, profile, or flat table. No UI framework, no auth SDK, no client-side Belfry API calls. Three runtime dependencies next react react-dom. 84 automated tests. Node.js 20.9+, npm. Quick start clone repository, cp .env.example .env.local, openssl rand -hex 32 for SESSION_SECRET, npm install, npm run dev, open http://localhost:3000. Try Demo Session or Sign in with Belfry.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-env',
    title: 'Environment variables',
    subtitle: 'NEXT_PUBLIC_BELFRY_DOMAIN, NEXT_PUBLIC_APP_URL, BELFRY_CLIENT_ID, BELFRY_API_URL, SESSION_SECRET, NEXT_PUBLIC_BELFRY_DEMO_MODE',
    kind: 'Reference',
    text: 'Env vars: NEXT_PUBLIC_BELFRY_DOMAIN default valleyofthecommons.com required, used for https://<domain>/.well-known/belfry.json discovery and fallback endpoints. NEXT_PUBLIC_APP_URL default http://localhost:3000 required, must match redirect_uri <origin>/api/auth/callback, no trailing slash. BELFRY_CLIENT_ID default openbelfry-nextjs-starter required. BELFRY_API_URL optional overrides api.base from discovery. SESSION_SECRET required HMAC-SHA256 key, openssl rand -hex 32, production rejects missing placeholder or shorter than 32 chars. NEXT_PUBLIC_BELFRY_DEMO_MODE default true enables Try Demo Session and POST /api/auth/demo. Secure cookie when app URL is https. Pick one local origin localhost vs 127.0.0.1.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-flow',
    title: 'How Sign in with Belfry works in the starter',
    subtitle: 'Discovery, authorize redirect, callback and token exchange, signed session cookie, sign out',
    kind: 'Guide',
    text: 'Starter sign-in: discoverBelfry(domain) GET https://<domain>/.well-known/belfry.json Accept application/json; falls back to https://belfry.<domain>/connect/{authorize,token,logout} and /api/v1. /api/auth/login generates 43-char PKCE code_verifier, S256 challenge, random state, seals {state, codeVerifier, redirectUri, domain} in belfry_oauth_tx cookie 10-minute TTL SameSite=Lax, redirects to /connect/authorize. Callback GET /api/auth/callback?code&state rejects errors missing/expired cookies state mismatch, exchanges at POST /connect/token with grant_type authorization_code code client_id redirect_uri code_verifier, receives bunker_url token_type bunker pubkey npub, seals belfry_session cookie v1.<base64url(JSON payload)>.<HMAC-SHA256> with 8-hour TTL, HttpOnly SameSite=Lax Path=/ Secure on HTTPS, redirects 303 to /dashboard. Token errors app_not_approved invalid_grant own_key key_taken map to /?error=<code>. Logout POST /api/auth/logout clears cookies returns ok and logoutUrl; GET logout redirects /?signed_out=1 or with redirect=belfry to /connect/logout?return_to=. Cookie is signed not encrypted and contains bunker_url.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-routes',
    title: 'Starter API routes',
    subtitle: '/api/auth/* and /api/belfry/me, /api/belfry/export',
    kind: 'Reference',
    text: 'API routes: GET /api/auth/login public discovers endpoints creates PKCE and state sets belfry_oauth_tx redirects to authorize. GET /api/auth/callback validates state exchanges code sets belfry_session redirects /dashboard or /?error=. POST /api/auth/demo public when enabled creates signed demo session, 403 demo_disabled when off. POST /api/auth/logout clears cookies returns ok logoutUrl. GET /api/auth/logout redirects to /?signed_out=1 or Belfry logout. GET /api/belfry/me session returns authenticated mode user profile passes activePass passCount hasBunkerConnection discovery session, 401 unauthenticated, never returns bunker URL. GET /api/belfry/export session returns attachment download, 401 unauthenticated. All API responses Cache-Control: no-store. GET /api/v1/me returns pubkey npub member steward nip05 email passes id state tier date_start date_end payment tokens. resolveNip05(identifier) verifies name@domain via /.well-known/nostr.json?name=.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-export',
    title: 'CSV/JSON export endpoint & datasets',
    subtitle: 'format csv|json, dataset passes|profile|all, fields filter, RFC 4180',
    kind: 'Reference',
    text: 'Export endpoint GET /api/belfry/export?format=csv|json&dataset=passes|profile|all&fields=comma,separated,keys. format default csv values csv json; dataset default all values passes profile all; fields comma-separated column keys, unknown ignored duplicates removed order preserved, 400 invalid_fields if none valid. Response Content-Type text/csv charset=utf-8 or application/json charset=utf-8; Content-Disposition attachment filename belfry-<dataset>-<UTC timestamp>.csv|json; Cache-Control no-store X-Content-Type-Options nosniff; 400 invalid_format invalid_dataset invalid_fields; 401 unauthenticated. Datasets: all one row per pass with profile columns repeated, columns pubkey npub nip05 email auth_mode member steward name display_name about picture website pass_count pass_id pass_state pass_tier pass_date_start pass_date_end pass_payment pass_tokens pass_active; passes id state tier date_start date_end payment tokens; profile pubkey npub nip05 email auth_mode member steward name display_name about picture website pass_count active_pass. CSV RFC 4180 CRLF trailing CRLF, quotes doubled, null empty, objects arrays compact JSON, Date ISO 8601. JSON array pretty-printed 2 spaces. Bunker URL never exported.',
  },
  {
    section: 'sign-in',
    anchor: 'nextjs-deploy',
    title: 'Deploying the Next.js starter',
    subtitle: 'Vercel, Docker, production checklist, troubleshooting',
    kind: 'Guide',
    text: 'Deploy Vercel: framework preset Next.js, build npm run build, set env vars NEXT_PUBLIC_BELFRY_DOMAIN NEXT_PUBLIC_APP_URL BELFRY_CLIENT_ID SESSION_SECRET NEXT_PUBLIC_BELFRY_DEMO_MODE false BELFRY_API_URL empty, redeploy after changing NEXT_PUBLIC_*, sign in once so kind 8550 approval request is recorded then admin approves at https://belfry.<domain>/apps; preview deployments need their own approval. Docker: build with build args NEXT_PUBLIC_BELFRY_DOMAIN NEXT_PUBLIC_APP_URL NEXT_PUBLIC_BELFRY_DEMO_MODE on node:22-alpine, runtime production dependencies only, next start non-root user, serves 0.0.0.0:3000. Troubleshooting: app_not_approved, missing_transaction, invalid_state, config_error, demo button missing, demo 401, no passes expected without NIP-46 enrichment, cookies not stored over HTTP secure follows app URL. CORS: starter keeps all Belfry calls server-side; browser only talks same-origin /api/*.',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-overview',
    title: 'MCP Server & Agent Setup',
    subtitle: 'openbelfry-mcp: 6 context tools + 4 auth tools, stdio and HTTP transport',
    kind: 'Section',
    text: 'openbelfry-mcp is a lightweight MCP server for OpenBelfry: six low-token context tools grounded in data/index.json and four Belfry auth tools connect_belfry, whoami, check_pass, export_data_csv. Default transport stdio; Streamable HTTP optional at http://127.0.0.1:3456/mcp with --http --port 3456. Node >=20. Build: npm install && npm run index && npm run build, entry dist/cli.js, checks npm run typecheck && npm test. Session at ~/.config/openbelfry-mcp/session.json mode 0600 override OPENBELFRY_SESSION_PATH. Fail-closed auth tools.',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-setup',
    title: 'One-command setup: openbelfry-mcp setup',
    subtitle: 'Discovery, fixed callback port 43123, browser sign-in, --silent, --write-config',
    kind: 'Guide',
    text: 'One-command setup openbelfry-mcp setup auto-connects to valleyofthecommons.com (--belfry <domain> optional override). Discovers /.well-known/belfry.json; starts callback server on 127.0.0.1 fixed default port 43123 http://127.0.0.1:43123/callback override --port or 0 ephemeral, falls back to ephemeral on EADDRINUSE with note to stderr; PKCE S256 and random state; redirect_uri must be approved once at https://belfry.<domain>/apps. Opens browser at normal /connect/authorize without prompt=none, reuses existing browser session known_member or shows sign-in and approval UI. Validates state strictly, exchanges code and verifier at /connect/token or /api/oauth/token, saves session 0600, serves confirmation page. --silent tries prompt=none first, on login_required 302 to interactive with fresh PKCE and state. Prints or writes config for claude codex cursor vscode all none. Flags --mode connect|oauth --client --write-config --silent --interactive --no-browser --port --timeout default 180 --client-id default openbelfry-mcp --nip05. OPENBELFRY_DOMAIN env.',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-clients',
    title: 'MCP client setup: Claude Code, Codex, Cursor, VS Code',
    subtitle: 'Copyable commands and config snippets (.mcp.json, config.toml, .cursor/mcp.json, .vscode/mcp.json)',
    kind: 'Guide',
    text: 'Claude Code: claude mcp add openbelfry -- node /home/ivan/openbelfry-dev-kit/openbelfry-mcp/dist/cli.js, or .mcp.json mcpServers.openbelfry command node args path. Claude Code: .mcp.json mcpServers.openbelfry command node args path. Codex: ~/.codex/config.toml [mcp_servers.openbelfry] command node args. Cursor: .cursor/mcp.json mcpServers.openbelfry. VS Code: .vscode/mcp.json with top-level servers.openbelfry type stdio command node args path. setup --client <name> --write-config writes .mcp.json, ~/.codex/config.toml, .cursor/mcp.json, .vscode/mcp.json. --client all is default, --client none prints nothing.',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-login',
    title: 'login, status, logout & headless session flags',
    subtitle: 'Same browser flow plus --token, --pubkey, --bunker-url, --nip98-secret, --expires-at',
    kind: 'Reference',
    text: 'openbelfry-mcp login --belfry <domain> shares runBrowserAuthFlow with setup without MCP config output; also headless flags --token, --pubkey 64-hex, --bunker-url bunker://, --nip98-secret 32-byte hex, --expires-at ISO. openbelfry-mcp status prints auth state domain pubkey npub mode expiry credentials-present booleans without secrets. openbelfry-mcp logout revokes OAuth token best effort at revoke URL and deletes local session file. Session path ~/.config/openbelfry-mcp/session.json mode 0600 override OPENBELFRY_SESSION_PATH. Service prefixes stripped for 3+ label hostnames only; 2-label domain kept.',
  },
  {
    section: 'mcp-agents',
    anchor: 'mcp-index',
    title: 'Building and refreshing the MCP context index',
    subtitle: 'npm run index, build-index --repos-dir, env overrides, Streamable HTTP',
    kind: 'Guide',
    text: 'Build and run: npm install && npm run index && npm run build. npm run index rebuilds data/index.json from OpenBelfry repos default /home/ivan/openbelfry override --repos-dir or OPENBELFRY_REPOS_DIR. HTTP transport node dist/cli.js --http --port 3456 serves Streamable HTTP at http://127.0.0.1:3456/mcp. Index scans server/docs, server/skills, READMEs and contract docs into bounded BM25 chunks, parses subdomains from Caddyfile, combines curated architecture repo maps endpoint catalog recipes. Deterministic output. Restart MCP server after re-indexing. Env overrides OPENBELFRY_SESSION_PATH OPENBELFRY_INDEX_PATH OPENBELFRY_REPOS_DIR OPENBELFRY_DOMAIN.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-start',
    title: 'Contributor Guide & SKILL.md',
    subtitle: 'Prerequisites, local run, repo rules, skill files, verification',
    kind: 'Section',
    text: 'Core repos open-belfry/server and open-belfry/chat. Requirements in docs/requirements/*.md outrank older docs; code is the last word when they disagree. Prerequisites Docker Compose v2 make curl jq python3 openssl ~6GB RAM, Python 3.12+ for services/onboarding, Node 20+ npm for chat, Rust Cargo for services/signer, pytest/ruff via dev extra pip install -e .[dev]. Onboarding direct: python3.12 -m venv .venv, pip install -e .[dev], uvicorn belfry_onboarding.app:app --port 8100 --http h11 (--http h11 required for walt.id Java client). Full Compose from server: make up, make bootstrap, make up-app, make smoke, make down, make logs. Chat: npm install, npm run dev. Verification pytest, BELFRY_TEST_SIGNER=belfry pytest, ruff check . && ruff format --check ., cargo test, cargo clippy --all-targets -- -D warnings, BUNKER_TEST_RELAY cargo test --ignored, npm run typecheck && npm run build, VITE_THEME=belfry npx vite build, node tools/vectors/check.mjs.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-endpoint',
    title: 'Recipe: add a backend endpoint (services/onboarding)',
    subtitle: 'Contract first, register(app), authenticate, retries, ApiError, CORS, tests',
    kind: 'Guide',
    text: 'Add backend endpoint: read contract/requirements first, never invent kind tag endpoint in one platform. Create services/onboarding/belfry_onboarding/<name>.py exposing register(app: FastAPI) -> None. Define routes at /api/<name>; belfry.<domain>/api/v1/<name> rewritten to /api/<name> by console.map_host. Use run_in_threadpool for blocking I/O. Authenticate signed calls: read raw body, call holder_invites.authenticate(svc, request.app.state.api_seen, request.headers.get("authorization"), method, "/api/<name>", body) returns signing pubkey; checks NIP-98 kind 27235 id/signature created_at within 60s method u payload SHA-256 single-use id; check active membership/pass. Writes: @retries.repeatable, parse JSON object 400 invalid_json, await retries.begin(request, who, data). client_id optional 8-64 chars A-Za-z0-9-, first 2xx kept 24h replayed X-Belfry-Replayed: 1, concurrent repeat 409 in_progress, never retain bunker_url. Errors ApiError(status, fixed_code, message) returns error message Cache-Control no-store, CORS stays on errors, relay failure 503 relay Retry-After never empty 200. Register module in create_app() app.py; keep holder_invites.register and discovery.register. Tests services/onboarding/tests/test_<name>.py with TestClient(create_app(services)), fakes.py, NIP-98 helper test_holder_invites.py nip98 post, reserved domains .test .invalid, no real PII.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-chat',
    title: 'Recipe: add a UI view/route (chat)',
    subtitle: 'Logic in chat/src/core, screen in chat/src/ui, hash routes in App.tsx',
    kind: 'Guide',
    text: 'Add chat view/route: logic lives in chat/src/core (no UI) models store IndexedDB outbox actions encryption auth. Use belfryFetch src/core/net.ts for public/time-bounded calls and signedFetch src/core/sync.ts for NIP-98 JSON APIs, keep offline-first outbox. Create chat/src/ui/<Name>.tsx React TypeScript. Read routes with useRoute() and navigate with go() from src/ui/common.tsx; routes are hash paths #/.... Wire in App.tsx: lazyOf(() => import("./<Name>"), "<Export>"), then else if (section === "<route>") view = <...> in Village route dispatch. Direct useRoute checks only for pre-login routes. UI rules: no npub hex key group/event id token as text (UI-30..35), names Somebody neutral placeholders, event links use slugs, service keys never show as people, in-app links preview boxes, never render text from URL, no member PII. Verify npm run typecheck, npm run build, VITE_THEME=belfry npx vite build, node tools/vectors/check.mjs if model changed; ?backend=demo keeps data local.',
  },
  {
    section: 'contributing',
    anchor: 'contributing-skill',
    title: 'Full SKILL.md and AGENTS.md (View, Copy, Download)',
    subtitle: 'Verified openbelfry-contributor skill and agent instructions as real .md files',
    kind: 'Reference',
    text: 'Full verified SKILL.md (openbelfry-contributor) and AGENTS.md (OpenBelfry Agent Instructions) available to view, copy and download as real .md files. SKILL.md covers repo map anchors, commands, non-negotiable invariants Auth/API SRV-40..42 NIP-98 keys PRIV-30 privacy UI-30..35 wire contracts encryption, Recipe A onboarding API endpoint, Recipe B chat view/route, Recipe C Sign in with Belfry in an external web app. AGENTS.md drop-in repo-root instructions for Codex Cursor Claude Code OpenCode with hard invariants, verify commands and workflow. Contributing rules: main protected, branch feat/ fix/, stage files by path never git add -A, imperative subject, no co-author trailers, never commit infra/.env infra/secrets keys custody seeds *.sqlite* dist node_modules tsconfig.tsbuildinfo generated bundles, PR states requirement commands results deploy-time actions.',
  },
  {
    section: 'api-reference',
    anchor: 'api-start',
    title: 'API & Well-Known Reference',
    subtitle: '/.well-known/belfry.json, /.well-known/nostr.json, /api/v1/*, /connect/*',
    kind: 'Section',
    text: 'Belfry API reference. Host mapping: belfry.<domain>/api/v1/<name> is rewritten to /api/<name> by console.map_host; pass.<domain>/api/<name> and <domain>/api/<name> also answer; NIP-98 u tag may name any of those public URLs. Discovery at /.well-known/belfry.json, NIP-05 at /.well-known/nostr.json?name=<name>. /api/v1 endpoints cover me, me/sessions, whois, session, invites, email-code, places, guardrail, guest, events, agent-requests, admins, username, website/publish, channel-invites. /connect/authorize token revoke logout. Verified catalog of 48 endpoints extracted from repos.',
  },
  {
    section: 'api-reference',
    anchor: 'api-belfry-json',
    title: '/.well-known/belfry.json discovery document',
    subtitle: 'name, domain, api.base, relays, blossom, sign_in.connect, sign_in.sessions, encrypted.format',
    kind: 'Reference',
    text: 'GET /.well-known/belfry.json on apex, pass.<domain> and belfry.<domain>, no auth, CORS any origin. Fields: belfry version 1, code, name, domain, domains {primary, redirects, also}, nip05_domain, site, pass, shop, api {base, me, invites, email_code, session, channel_invites, cards, follows, apply, invite_offer, wallet_pass_tokens}, relays {community, groups, signer[]}, blossom, git, console, dropbox, nostr {pubkey, npub}, groups_key, sealed {self_join}, encrypted {format 3}, outside, mail {from}, imap, remote_apps {bunker}, mint {url, unit}, sign_in {login, keycast, connect {authorize, token, logout}, sessions {pubkey, npub, relays[], api, skill}}, credential {vct, issuer}, apps, skills, agents_join {instructions, api}. Apps ask for the domain only.',
  },
  {
    section: 'api-reference',
    anchor: 'api-nostr-json',
    title: '/.well-known/nostr.json NIP-05 lookup',
    subtitle: 'names map and relays; used by resolveNip05',
    kind: 'Reference',
    text: 'GET https://<domain>/.well-known/nostr.json?name=<name> returns {names: {username: pubkey}, relays: {pubkey: [relay URLs]}}. Own signer answered by mail.py (SIGNER=belfry) or Keycast. Tells whether the name exists; used to resolve name@domain to lowercase hex pubkey and messaging relays. Onboarding, MCP whoami and Next.js resolveNip05 use it.',
  },
  {
    section: 'api-reference',
    anchor: 'api-nip98',
    title: 'NIP-98 HTTP authorization',
    subtitle: 'kind 27235 event, u/method/payload tags, 60s window, single-use id, no cookies',
    kind: 'Concept',
    text: 'NIP-98: Authorization: Nostr <base64(JSON event kind 27235)>. Tags: u full request URL, method GET POST, payload SHA-256 hex of body when present. created_at within 60 seconds, event id and Schnorr signature verified, u names one of the belfry’s public URLs for the endpoint (belfry.<domain>/api/v1/<name>, pass.<domain>/api/<name>, <domain>/api/<name>), method matches, event id accepted once replay refused. JSON APIs use no cookies. Used by /api/v1/me, whois, me/sessions, invites, session, email-code, guardrail, wallet/pass-tokens, git, Blossom. Header from wallet_tokens.check_nip98 and holder_invites.authenticate.',
  },
  {
    section: 'api-reference',
    anchor: 'api-connect',
    title: '/connect/* and legacy /api/oauth/* endpoints',
    subtitle: 'authorize, token, revoke, logout, wizard steps, /api/nostr RPC',
    kind: 'Reference',
    text: 'belfry.<domain>/connect: GET /connect/authorize requires PKCE S256 code_challenge >=43 chars; POST /connect/send /connect/verify /connect/continue /connect/approve wizard same-origin flow id csrf cookie, passkey options/verify; POST /connect/token exchanges code single-use 300s for bunker_url token_type bunker pubkey npub, errors invalid_grant app_not_approved own_key key_taken; POST /connect/revoke answers state ok; GET /connect/logout ends browser and signer session and redirects return_to only when app approved. apps.<domain>/api/oauth: GET authorize 302 to belfry connect; POST token grant authorization_code or refresh_token -> access_token refresh_token token_type Bearer expires_in 3600 pubkey scope policy:belfry-event bunker_url; POST revoke {token} -> {}; GET /api/auth/oidc/logout 303 to connect logout; POST /api/nostr Bearer {method, params} -> {result} methods get_public_key sign_event nip44/nip04 encrypt decrypt derive_secret wallet only. Token lifetimes: code 300s, access token 3600s, refresh token 30 days single-use rotated, at most 50 grants per sign-in.',
  },
  {
    section: 'api-reference',
    anchor: 'api-errors',
    title: 'Errors, retries, idempotency & session error codes',
    subtitle: 'Fixed error codes, Cache-Control no-store, 503 relay, client_id replay, session errors',
    kind: 'Concept',
    text: 'API errors: ApiError(status, fixed_code, message) returns {"error", "message"} with Cache-Control: no-store; /api/* CORS middleware keeps CORS headers on API errors; relay failure is 503 relay with Retry-After, never empty 200. Idempotency: optional client_id 8-64 chars A-Za-z0-9-, first 2xx JSON answer kept 24h replayed X-Belfry-Replayed: 1, concurrent repeat 409 in_progress, never retain answers carrying bunker_url. Session errors: 404 unknown, 403 app_not_approved, 409 no_email own_key mismatch key_taken, 410 expired, 422 invalid wrong_code with tries_left, 429 too_many, 503 signer. Token errors: invalid_grant, app_not_approved, own_key, key_taken; OAuth invalid_request access_denied self_custody. Demo disabled 403 demo_disabled. Export 400 invalid_format invalid_dataset invalid_fields, 401 unauthenticated.',
  },
];

export function buildSearchIndex(): SearchEntry[] {
  const endpointEntries: SearchEntry[] = VERIFIED_ENDPOINTS.map((e) => ({
    section: 'api-reference',
    anchor: 'api-endpoints',
    title: `${e.method} ${e.path}`,
    subtitle: `${e.authType} · ${e.host} · ${e.service}`,
    kind: 'Endpoint',
    text: `${e.authType}. ${e.auth}. ${e.purpose} cURL: ${e.curl} Response: ${e.response} Source: ${e.source}`,
  }));

  const toolEntries: SearchEntry[] = MCP_TOOLS.map((t) => ({
    section: 'mcp-agents',
    anchor: `mcp-tool-${t.name}`,
    title: t.name,
    subtitle: `${t.title} · auth: ${t.auth}`,
    kind: 'MCP tool',
    text: `Parameters: ${t.params.map((p) => `${p.name} ${p.type} (${p.required}) ${p.description}`).join('; ') || 'none'}. Input: ${t.input}. ${t.behavior} Example response: ${t.response} ${(t.detail ?? []).join(' ')}`,
  }));

  return [...MANUAL_ENTRIES, ...NEW_ENTRIES, ...toolEntries, ...endpointEntries];
}

export interface ScoredEntry extends SearchEntry {
  score: number;
}

export function searchEntries(index: SearchEntry[], rawQuery: string): ScoredEntry[] {
  const query = rawQuery.trim().toLowerCase();
  if (!query) return [];
  const tokens = query.split(/\s+/).filter(Boolean);
  const results: ScoredEntry[] = [];

  for (const entry of index) {
    const title = entry.title.toLowerCase();
    const subtitle = entry.subtitle.toLowerCase();
    const text = entry.text.toLowerCase();
    const kind = entry.kind.toLowerCase();
    let score = 0;

    const full = `${title} ${subtitle} ${text} ${kind}`;
    const allTokensMatch = tokens.every((t) => full.includes(t));
    if (!allTokensMatch) continue;

    if (title === query) score += 120;
    else if (title.includes(query)) score += 70;
    if (title.startsWith(query)) score += 20;
    if (subtitle.includes(query)) score += 30;
    if (kind.includes(query)) score += 20;

    for (const token of tokens) {
      if (title.includes(token)) score += 28;
      if (title.split(/[\s/._-]+/).some((w) => w.startsWith(token) && token.length >= 2)) score += 12;
      if (subtitle.includes(token)) score += 10;
      if (kind.includes(token)) score += 8;
      if (text.includes(token)) score += 4;
      const occurrences = text.split(token).length - 1;
      score += Math.min(occurrences, 5) * 1.5;
    }

    results.push({ ...entry, score });
  }

  return results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
}
