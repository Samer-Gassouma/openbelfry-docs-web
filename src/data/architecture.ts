export interface ServiceComponent {
  name: string;
  service: string;
  host: string;
  port: string;
  description: string;
  source: string;
}

export const SERVICES: ServiceComponent[] = [
  {
    name: 'Onboarding service',
    service: 'onboarding',
    host: 'belfry.<domain> (/api/v1, console), <domain>, pass.<domain>, apps.<domain>/api/oauth/*, dropbox.<domain>, *.preview.<domain>',
    port: '8100 (internal)',
    description:
      'FastAPI (Python 3.12+) service in server/services/onboarding/belfry_onboarding: the API (belfry.<domain>/api/v1 mapped to /api/<name> by console.map_host), sign-in (connect.py, passlogin.py, passkeys.py), OAuth for apps (appsignin.py), discovery (discovery.py), whois, sessions, register, console pages, mail handling, events, website publishing and the guardrail bridge (guardrails.py).',
    source: 'server/services/onboarding/belfry_onboarding/app.py',
  },
  {
    name: 'Signer',
    service: 'signer',
    host: 'internal only; answers NIP-46 on wss://bunker.<domain>',
    port: '8200 on signer-api network (internal)',
    description:
      'Rust service in server/services/signer (default SIGNER=belfry since 2026-11-23): holds members’ identity keys derived from the custody seed (HKDF-SHA256 salt belfry/custody/v1), seals keys at rest with the master key (AES-256-GCM), signs for onboarding over an internal bearer-token API, and answers NIP-46 (kind 24133) as a bunker relay client for app connections. Keys never leave the signer (PRIV-30).',
    source: 'server/services/signer/README.md',
  },
  {
    name: 'Community relay',
    service: 'relay (rnostr)',
    host: 'wss://relay.<domain>, wss://relay.members.<domain>',
    port: '8080 (internal)',
    description:
      'Members-only Nostr relay (rnostr): profiles, calendar, proposals, DM gift wraps (kind 1059), device lists (8570), conversation keys (8571), framed messages (8572), NIP-42 AUTH.',
    source: 'server/infra/relay/README.md',
  },
  {
    name: 'Groups relay',
    service: 'groups-relay (zooid, NIP-29)',
    host: 'wss://groups-relay.<domain>',
    port: '3334 (internal)',
    description:
      'NIP-29 groups relay with Belfry patches: channels, groups, event chats; members only after NIP-42 AUTH; its member API answers only the internal host name groups-relay:3334.',
    source: 'server/infra/groups-relay/README.md',
  },
  {
    name: 'Bunker relay',
    service: 'keycast-relay',
    host: 'wss://bunker.<domain>',
    port: '8080 (internal)',
    description:
      'Nostr relay carrying NIP-46 signer requests/responses between the signer and apps; open to any key, announced in belfry.json sign_in.sessions.relays.',
    source: 'server/infra/proxy/Caddyfile',
  },
  {
    name: 'Blossom',
    service: 'blossom-gate -> blossom',
    host: 'https://blossom.<domain>',
    port: '80 (gate) -> Blossom (internal)',
    description:
      'File server behind a gate: uploads need an active pass (BUD-02, kind 24242 auth, max 25MB body), reads are public.',
    source: 'server/infra/proxy/Caddyfile',
  },
  {
    name: 'Web chat',
    service: 'chat (static build)',
    host: 'https://chat.<domain>',
    port: '80 (static)',
    description:
      'The belfry’s shipped chat (source: open-belfry/chat): React/Vite offline-first web app talking directly to relays, bunker, blossom and belfry.<domain>/api/v1.',
    source: 'chat/README.md',
  },
  {
    name: 'Proxy',
    service: 'proxy (Caddy)',
    host: 'one hostname per service under <domain>',
    port: '80/443 (or 8080/8443 behind nginx)',
    description:
      'Caddy reverse proxy: the only public entry point. Automatic TLS, per-IP rate limits, CSP per browser app, admin_only by ADMIN_NETS, branded error pages. File: server/infra/proxy/Caddyfile.',
    source: 'server/infra/proxy/Caddyfile',
  },
  {
    name: 'Register',
    service: 'onboarding (SQLite) / optional Odoo',
    host: 'belfry.<domain>/api/v1',
    port: 'n/a',
    description:
      'The belfry’s own register (REGISTER=belfry, register.py, SQLite in register-data volume): people, passes, invites, applications, e-mail codes, reports, feedback, followers. Odoo (--odoo, shop.<domain>, port 8069) is an optional add-on for invoicing and the older register mode.',
    source: 'server/docs/register.md',
  },
  {
    name: 'Optional OSV apps & wallet services',
    service: 'calendar, vote, village, groups, git, wallet, mint, issuer, verifier, push-gateway',
    host: 'calendar./vote./people./market./photos./programme./groups./git./wallet./mint./issuer./verifier./push.<domain>',
    port: 'calendar 80, vote 8080, village 8080-8083, groups 80, git 7334, wallet 80, mint 8085, issuer 7005, verifier 7004, push-gateway 8200 (internal)',
    description:
      'The Open Source Village app suite and wallet services are optional (OSV_APPS / EXTRA_APPS / profiles); a default install serves the shipped chat, relays, blossom, mail and onboarding.',
    source: 'server/infra/README.md',
  },
  {
    name: 'Postgres & Redis',
    service: 'postgres, redis',
    host: 'internal',
    port: '5432 / 6379 (internal)',
    description:
      'Databases for Odoo, Authentik, Keycast and the groups relay; Redis is Keycast’s cache. A belfry on SIGNER=belfry and REGISTER=belfry needs neither Odoo, Authentik, Keycast nor Redis.',
    source: 'server/infra/README.md',
  },
];

export interface SubdomainRow {
  host: string;
  backend: string;
  port: string;
  note: string;
}

export const SUBDOMAINS: SubdomainRow[] = [
  {
    host: 'belfry.<domain>',
    backend: 'onboarding:8100',
    port: '8100:8100',
    note: 'The belfry console and API: /api/v1/* (mapped to /api/* by console.map_host), /connect/*, /me/login, /apps, /members, /skills, static app routes.',
  },
  {
    host: '<domain> (apex; www redirects)',
    backend: 'onboarding:8100',
    port: '8100',
    note: 'Onboarding site, /events, discovery /.well-known/belfry.json, shortcuts, homepage. www.<domain> permanently redirects to https://<domain>.',
  },
  {
    host: 'chat.<domain>',
    backend: 'shipped static; optional chat:80 (Coracle)',
    port: '3300:80',
    note: 'Web chat static build (root /srv/apps/chat); /theme/* proxies to onboarding:8100.',
  },
  {
    host: 'relay.<domain>, relay.members.<domain>',
    backend: 'relay (rnostr):8080',
    port: '3090:8080',
    note: 'Community relay WebSocket (members only, NIP-42 AUTH). relay.members is the new name for the members-only relay.',
  },
  {
    host: 'bunker.<domain>',
    backend: 'keycast-relay:8080',
    port: '3080:8080',
    note: 'NIP-46 bunker relay WebSocket; open to any key; carries kind 24133 requests p-tagged to a connection key (NIP-44/NIP-04 encrypted).',
  },
  {
    host: 'groups-relay.<domain>',
    backend: 'groups-relay (zooid):3334',
    port: '3190:3334',
    note: 'NIP-29 groups relay: channels, groups, event chats; member API only on internal host groups-relay:3334.',
  },
  {
    host: 'blossom.<domain>',
    backend: 'blossom-gate:80 -> blossom',
    port: '3100:80',
    note: 'Blossom file server through blossom-gate: 25MB body cap, CSP sandbox. PUT /upload needs BUD-02 kind 24242 auth signed by member key and an active pass; reads are public.',
  },
  {
    host: 'git.<domain>',
    backend: 'git (ngit-grasp):7334',
    port: '3170:7334',
    note: 'ngit-grasp git server: relay + Git Smart HTTP, private (NIP-42/NIP-98).',
  },
  {
    host: 'pass., dropbox.<domain>',
    backend: 'onboarding:8100',
    port: '8100',
    note: 'Participant pages: claim, /me (pass on phone), /check, /door, /tokens, status; drop box pages with their own /me/login.',
  },
  {
    host: 'preview., *.preview.<domain>',
    backend: 'onboarding:8100',
    port: '8100',
    note: 'Website preview links; per-version preview host (<code>.preview.<domain>) with on-demand TLS.',
  },
  {
    host: 'push.<domain>',
    backend: 'push-gateway:8200',
    port: 'none',
    note: 'Push gateway, only on the publisher’s belfry (PUSH_GATEWAY=1).',
  },
  {
    host: 'vote.<domain>',
    backend: 'vote (optional):8080',
    port: '3500:8080',
    note: 'Anonymous polls app (optional).',
  },
  {
    host: 'people., market., photos., programme.<domain>',
    backend: 'village four ports (optional):8080..8083',
    port: '3600/3700/3800/3900',
    note: 'Village directory, marketplace, photos and programme apps (optional).',
  },
  {
    host: 'mint.<domain>',
    backend: 'mint (optional wallet service):8085',
    port: '3338:8085',
    note: 'Cashu community token mint (optional wallet services).',
  },
  {
    host: 'calendar., wallet., groups.<domain>',
    backend: 'static apps (optional):80',
    port: '3200, 3400, 3150',
    note: 'OSV calendar, village token wallet and Flotilla groups app (optional).',
  },
  {
    host: 'apps.<domain>',
    backend: 'keycast:3000, onboarding:8100',
    port: '3000',
    note: 'Apps home + sign-in: on SIGNER=belfry, /api/oauth/*, /api/auth/oidc/logout and /api/nostr go to onboarding:8100 (appsignin.py); otherwise Keycast:3000. Old app paths redirect to the apex.',
  },
  {
    host: 'login., shop.<domain>',
    backend: 'authentik-server:9000, Odoo:8069 (legacy)',
    port: '9000, 8069',
    note: 'Authentik login (legacy) or redirect to chat.<domain> when SIGNER=belfry; Odoo shop is the optional legacy register add-on.',
  },
  {
    host: 'issuer., verifier.<domain>',
    backend: 'walt.id issuer:7005, verifier:7004 (optional)',
    port: '7005, 7004',
    note: 'OpenID4VCI credential issuer and OpenID4VP verifier (optional).',
  },
];

export const INTERNAL_PORTS = [
  { name: 'mail-in', port: '2525:2525', note: 'belfry_onboarding.mailfront; not a Caddy host.' },
  { name: 'mailpit (local)', port: '8025:8025', note: 'Local mail catcher; not a Caddy host.' },
  {
    name: 'dovecot / mail-submit',
    port: 'imap profile',
    note: 'Production publishes 993/465/587.',
  },
  { name: 'Postgres / Redis', port: 'internal', note: 'Not published.' },
];

export interface RepoEntry {
  repo: string;
  root: string;
  description: string;
  paths: string[];
}

export const REPO_MAP: RepoEntry[] = [
  {
    repo: 'server',
    root: 'open-belfry/server',
    description:
      'Onboarding API, signer, relay config, proxy and contracts. requirements docs beat older docs; code is the last word.',
    paths: [
      'CLAUDE.md, README.md, CONTRIBUTING.md, Makefile',
      'docs/requirements/*.md — product rules with IDs',
      'docs/*.md — feature contracts (encrypted.md, retries.md, pass-sign-in.md, remote-apps.md)',
      'services/onboarding/belfry_onboarding/app.py — create_app()',
      'services/onboarding/belfry_onboarding/console.py — map_host: belfry.<domain>/api/v1/* → /api/*',
      'services/onboarding/belfry_onboarding/discovery.py — /.well-known/belfry.json, /api/me, CORS',
      'services/onboarding/belfry_onboarding/holder_invites.py — ApiError, authenticate, api_seen',
      'services/onboarding/belfry_onboarding/retries.py, wallet_tokens.py (check_nip98)',
      'services/onboarding/belfry_onboarding/places.py (endpoint example), applyverified.py, sessions.py, connect.py, passlogin.py, register.py, settings.py',
      'services/onboarding/tests/ — conftest.py, fakes.py, test_places.py, test_holder_invites.py, test_connect.py',
      'services/signer/ — Cargo.toml, README.md, src/*.rs, vectors/limits.json',
      'infra/docker-compose.yml, infra/docker-compose.signer.yml, infra/proxy/Caddyfile, infra/README.md, infra/DEPLOY.md',
      'infra/shipped-apps/chat — shipped chat build',
    ],
  },
  {
    repo: 'chat',
    root: 'open-belfry/chat',
    description: 'TypeScript/React offline-first PWA served at chat.<domain>.',
    paths: [
      'package.json, README.md, BELFRY-API.md, CONTRIBUTING.md, tsconfig.json, vite.config.ts',
      'src/config.ts — hosts, API, relays, sign-in endpoints',
      'src/core/ — auth.ts, conn.ts, net.ts, signedfetch.ts, sync.ts, store.ts, model.ts, actions.ts, db.ts, direct.ts, enc/',
      'src/core/net.ts — belfryFetch for public/time-bounded reads',
      'src/ui/App.tsx — hash-route dispatch + lazy views',
      'src/ui/common.tsx — useRoute, go, Topbar, Btn, SwitchRow',
      'src/ui/Login.tsx, src/ui/<Name>.tsx screens, components',
      'vectors/ — shared contracts; tools/vectors/check.mjs',
    ],
  },
  {
    repo: 'signer',
    root: 'open-belfry/server/services/signer',
    description: 'Rust identity + NIP-46 signer; internal API on signer-api:8200; no host port.',
    paths: [
      'Cargo.toml, README.md, vectors/limits.json',
      'src/api.rs — /accounts/{vine_id}, connections, sign/encrypt/decrypt/derive, /health',
      'src/*.rs — custody derivation, sealed storage, bunker client',
    ],
  },
  {
    repo: 'onboarding',
    root: 'open-belfry/server/services/onboarding',
    description: 'FastAPI service behind belfry.<domain>, the apex, pass.<domain> and apps.<domain>/api/oauth/*.',
    paths: [
      'pyproject.toml (dev extra provides pytest/ruff)',
      'belfry_onboarding/app.py — create_app(services)',
      'belfry_onboarding/<name>.py — register(app: FastAPI) -> None',
      'belfry_onboarding/templates/ and static console pages (connect wizard, /apps)',
      'tests/test_<name>.py — TestClient(create_app(services)) + tests/fakes.py',
    ],
  },
  {
    repo: 'infra',
    root: 'open-belfry/server/infra',
    description: 'Docker Compose, Caddy and relay configuration.',
    paths: [
      'docker-compose.yml — dev host port mappings',
      'docker-compose.prod.yml — removes published ports, Caddy in front',
      'proxy/Caddyfile — subdomains, TLS, per-IP rate limits, CSP, admin_only',
      'relay/README.md, groups-relay/README.md, README.md, DEPLOY.md',
      'secrets/ — secrets live here, not in env vars',
    ],
  },
  {
    repo: 'dev-kit',
    root: 'openbelfry-dev-kit',
    description: 'Companion repos documented on this site.',
    paths: [
      'openbelfry-docs-skill — ARCHITECTURE.md, CONTRIBUTING.md, SKILL.md, AGENTS.md',
      'openbelfry-nextjs-starter — Next.js 15 starter for Sign in with Belfry + CSV/JSON export',
      'openbelfry-mcp — MCP server with 6 context tools + 4 auth tools',
      'openbelfry-docs-web — this static documentation site',
    ],
  },
];

export const DATA_STORES = [
  {
    name: 'Register',
    detail:
      'Default REGISTER=belfry keeps SQLite register.sqlite in register-data (/data/register). REGISTER=odoo adds Odoo 19 + Postgres 16; Postgres also holds the groups relay database.',
  },
  {
    name: 'Signer',
    detail:
      'signer-data at /data holds /data/signer.sqlite3; keys sealed with signer_master_key; custody seed read-only from CUSTODY_SEED_DIR (default ./secrets/custody). Back up both.',
  },
  {
    name: 'Relays / Blossom',
    detail:
      'Volumes community-relay-config, community-relay-data, relay-data, blossom-data; optional mint-data, git-data, vote-data, imap-mail. Secrets live in infra/secrets/, not env vars.',
  },
];

export const E2EE = {
  format: 'Format 3',
  since: 'Built and used on every belfry since 2026-12-01; belfry.json advertises encrypted.format = 3.',
  model:
    'One key pair per conversation: the sending device makes K/k, encrypts k to every participant device, and each message names K. Sessions are device keys that never leave the device.',
  rotation:
    'The next sender makes a new key when any device list changed or the key is 30 days old; concurrent keys are fine because each message names its key.',
  kinds: [
    { kind: '8570', label: 'Device lists', detail: 'Published by the belfry; public keys only.' },
    { kind: '8571', label: 'Key envelopes', detail: 'Conversation keys encrypted to each participant device.' },
    { kind: '8572', label: 'Framed messages', detail: 'Seal kind 13 signed by the sending device; rumor kinds 14/15/7/5/1301; private group /h tag.' },
    { kind: '28572', label: 'Typing indicator', detail: 'Ephemeral typing signal.' },
    { kind: '8573', label: 'Key packs', detail: 'Earlier keys shared by an older device.' },
    { kind: '8574 / 8575', label: 'Asks / answers', detail: 'Key requests and responses.' },
  ],
  limits: [
    '20 devices per person',
    '100 devices per people conversation',
    '1000 devices for private groups',
  ],
  notes: [
    'New devices get earlier keys only when an older device shares; removed devices are revoked.',
    'Private-group files are AES-256-GCM encrypted on the device before Blossom upload.',
    'Signer identity keys do not decrypt conversations.',
    'Protects message content from the belfry, admins and disk readers. Does not hide metadata (who writes to whom, when, how much); a dishonest belfry or mailbox takeover can add a device and read new messages, never earlier ones.',
  ],
};

export const ARCH_KEY_RULES = [
  'Identity and membership stay separate: Nostr key is identity, role/passes are the belfry’s register record.',
  'A private key never leaves the machine that made it (PRIV-30); the signer holds identity keys, devices make their own key at sign-in, no export/import.',
  'The register is the belfry’s own SQLite (REGISTER=belfry, register.py); Odoo is an optional add-on (--odoo, shop.<domain>).',
  'Local and offline first: apps keep events on device, record actions in an IndexedDB outbox, serve answers immediately and do work behind the answer (SRV-67).',
  'Wire formats are never invented by one platform (N-0): a new kind/tag/endpoint gets a contract and shared vectors first; prefer an existing NIP (N-00).',
  'API rules (SRV-40..42): fixed JSON error codes, CORS also on errors, 503 relay instead of empty 200, NIP-98 on every signed call, idempotent creates.',
  'Privacy: never render text from the URL; never print secrets or full e-mail addresses; no personal member data in code, tests, logs or pages.',
  'Names, not ids (UI-30..35): never show npub/key/id as text.',
  'No community’s look in the code (SRV-3): one base theme; looks are theme folders.',
  'Encrypted conversations use format 3 (docs/encrypted.md): one key per conversation, advertised in belfry.json.',
  'A belfry on SIGNER=belfry needs neither Keycast nor Authentik nor Redis; identity keys live in services/signer.',
  'Public docs live at https://openbelfry.org/docs; code is the last word when a contract disagrees.',
];

export interface ServicePortRow {
  service: string;
  host: string;
  port: string;
  notes: string;
}

export const SERVICE_PORTS: ServicePortRow[] = [
  {
    service: 'onboarding (FastAPI)',
    host: 'belfry.<domain>, <domain>, pass.<domain>, dropbox.<domain>, preview.<domain>, *.preview.<domain>, apps.<domain>/api/oauth/*',
    port: '8100:8100 (host)',
    notes: 'API /api/v1 (rewritten to /api by console.map_host), console, /connect, /me/login, register, mail, event pages, guardrails.',
  },
  {
    service: 'signer (belfry-signer)',
    host: 'internal signer-api:8200; NIP-46 via wss://bunker.<domain>',
    port: '8200 internal – no host port',
    notes: 'Rust service; holds identity keys sealed at rest; NIP-46 kind 24133 over the bunker relay.',
  },
  {
    service: 'chat (shipped static)',
    host: 'chat.<domain>',
    port: '3300:80 (optional chat container; shipped static in default prod)',
    notes: 'React/Vite offline-first PWA; source in open-belfry/chat; /theme/* proxies to onboarding:8100.',
  },
  {
    service: 'community relay (rnostr)',
    host: 'relay.<domain>, relay.members.<domain>',
    port: '3090:8080',
    notes: 'Members-only Nostr relay after NIP-42 AUTH: profiles, gift wraps 1059, device lists 8570, keys 8571, messages 8572.',
  },
  {
    service: 'groups-relay (zooid, NIP-29)',
    host: 'groups-relay.<domain>',
    port: '3190:3334',
    notes: 'Channels, groups, event chats; member API answers only the internal host groups-relay:3334.',
  },
  {
    service: 'bunker relay (keycast-relay)',
    host: 'bunker.<domain>',
    port: '3080:8080',
    notes: 'NIP-46 signer relay; open to any key; carries encrypted kind 24133 requests.',
  },
  {
    service: 'blossom-gate → blossom',
    host: 'blossom.<domain>',
    port: '3100:80 (gate) → blossom:3000 internal',
    notes: 'BUD-02 kind 24242 uploads need an active pass; 25 MB body cap; reads public; CSP sandbox.',
  },
  {
    service: 'git (ngit-grasp)',
    host: 'git.<domain>',
    port: '3170:7334',
    notes: 'Git relay + Git Smart HTTP; private (NIP-42/NIP-98); repositories under /<npub>/<identifier>.git.',
  },
  {
    service: 'mint (Cashu)',
    host: 'mint.<domain>',
    port: '3338:8085',
    notes: 'Optional wallet service; profile wallet-services / OSV apps.',
  },
  {
    service: 'groups (Flotilla static)',
    host: 'groups.<domain>',
    port: '3150:80',
    notes: 'Optional OSV app; static SvelteKit build on the groups relay.',
  },
  {
    service: 'calendar',
    host: 'calendar.<domain>',
    port: '3200:80',
    notes: 'Optional OSV app; community calendar.',
  },
  {
    service: 'wallet',
    host: 'wallet.<domain>',
    port: '3400:80',
    notes: 'Optional OSV app; village token wallet.',
  },
  {
    service: 'vote',
    host: 'vote.<domain>',
    port: '3500:8080',
    notes: 'Optional OSV app; anonymous polls, one vote per pass.',
  },
  {
    service: 'village (4 ports)',
    host: 'people.<domain>, market.<domain>, photos.<domain>, programme.<domain>',
    port: '3600/3700/3800/3900 → 8080..8083',
    notes: 'One Node process: directory, marketplace, photos, programme; optional OSV app.',
  },
  {
    service: 'mail-in',
    host: 'not a Caddy host',
    port: '2525:2525 (port 25 on a server)',
    notes: 'belfry_onboarding.mailfront; receives mail for members and channels.',
  },
  {
    service: 'mailpit (local)',
    host: 'not a Caddy host',
    port: '8025:8025',
    notes: 'Local mail catcher for development; never used in production.',
  },
  {
    service: 'dovecot / mail-submit',
    host: 'imap profile (prod publishes 993/465/587)',
    port: '993 / 465 / 587',
    notes: 'Optional IMAP/SMTP mail profile; not routed by Caddy.',
  },
  {
    service: 'push-gateway',
    host: 'push.<domain>',
    port: 'no host port; 8200 internal',
    notes: 'Only on the publisher’s belfry with PUSH_GATEWAY=1 / profile push-gateway.',
  },
  {
    service: 'apps / Keycast (legacy)',
    host: 'apps.<domain>',
    port: '3000:3000',
    notes: 'On SIGNER=belfry, /api/oauth/*, /api/auth/oidc/logout and /api/nostr go to onboarding:8100 (appsignin.py); otherwise Keycast:3000.',
  },
  {
    service: 'issuer / verifier (walt.id)',
    host: 'issuer.<domain>, verifier.<domain>',
    port: '7005, 7004',
    notes: 'Optional OpenID4VCI issuer and OpenID4VP verifier for the pass credential.',
  },
  {
    service: 'Odoo (optional register)',
    host: 'shop.<domain>, login.<domain> (legacy)',
    port: '8069:8069',
    notes: 'REGISTER=odoo adds Odoo 19 + Postgres 16; REGISTER=belfry keeps SQLite register.sqlite.',
  },
  {
    service: 'Authentik (legacy)',
    host: 'login.<domain>',
    port: '9000:9000',
    notes: 'Legacy login provider; not needed on SIGNER=belfry + REGISTER=belfry.',
  },
  {
    service: 'Postgres / Redis',
    host: 'internal (data network)',
    port: '5432 / 6379 internal',
    notes: 'Odoo, Authentik, Keycast, groups relay; Redis is Keycast’s cache.',
  },
];

export const MONOREPO_TREE = `open-belfry/
├── server/                              # open-belfry/server
│   ├── CLAUDE.md  README.md  CONTRIBUTING.md  AGENT_CONTEXT.md  Makefile  install.sh
│   ├── docs/
│   │   ├── requirements/*.md            # product rules with IDs (outrank older docs)
│   │   ├── encrypted.md                 # Format 3 E2EE contract
│   │   ├── retries.md  pass-sign-in.md  remote-apps.md  register.md  ...
│   ├── services/
│   │   ├── onboarding/
│   │   │   ├── pyproject.toml
│   │   │   ├── belfry_onboarding/
│   │   │   │   ├── app.py               # create_app() registers all route modules
│   │   │   │   ├── connect.py           # /connect/* OAuth 2.0 + PKCE S256
│   │   │   │   ├── apps.py              # app approval kinds 8550/8551/8552
│   │   │   │   ├── appsignin.py         # apps.<domain>/api/oauth/*, /api/nostr
│   │   │   │   ├── sessions.py          # /api/session + NIP-17 DM sign-in
│   │   │   │   ├── discovery.py         # /.well-known/belfry.json, /api/me, CORS
│   │   │   │   ├── holder_invites.py    # ApiError, authenticate(), api_seen
│   │   │   │   ├── retries.py           # client_id idempotency, RelayDown 503
│   │   │   │   ├── wallet_tokens.py     # check_nip98()
│   │   │   │   ├── passlogin.py  passkeys.py  register.py  places.py
│   │   │   │   ├── guardrails.py  events.py  mail.py  mypass.py  ...
│   │   │   │   └── templates/  static/
│   │   │   └── tests/                   # conftest.py, fakes.py, test_*.py
│   │   ├── signer/                      # Rust belfry-signer
│   │   │   ├── Cargo.toml  README.md
│   │   │   ├── src/*.rs  # api.rs: /accounts/{vine_id}, connections, sign/encrypt
│   │   │   └── vectors/limits.json
│   │   ├── vote/  village/  push-gateway/
│   ├── infra/
│   │   ├── docker-compose.yml           # dev stack + host port mappings
│   │   ├── docker-compose.prod.yml      # prod overlay: no published ports, Caddy in front
│   │   ├── docker-compose.signer.yml  docker-compose.noodoo.yml  docker-compose.nowallet.yml
│   │   ├── proxy/Caddyfile              # TLS, per-IP rate limits, CSP, admin_only
│   │   ├── relay/  groups-relay/  git/  blossom/  mint/  apps/
│   │   ├── shipped-apps/chat/           # shipped static chat build
│   │   ├── scripts/  secrets/           # infra/secrets is gitignored
│   ├── skills/
│   │   └── belfry-app/SKILL.md          # Sign in with a belfry address skill
│   └── brand/
├── chat/                                # open-belfry/chat
│   ├── package.json  README.md  BELFRY-API.md  CONTRIBUTING.md
│   ├── src/config.ts                    # hosts, API, relays from VITE_THEME / host
│   ├── src/core/                        # auth.ts, net.ts, sync.ts, enc/, dm.ts, store.ts, ...
│   ├── src/ui/                          # App.tsx (hash routes), common.tsx (useRoute, go), ...
│   ├── vectors/                         # shared contracts (encrypted.json, groupkeys.json, ...)
│   └── tools/vectors/check.mjs
└── openbelfry-dev-kit/
    ├── openbelfry-docs-skill/           # ARCHITECTURE.md, CONTRIBUTING.md, SKILL.md, AGENTS.md
    ├── openbelfry-nextjs-starter/       # Next.js 15 starter + CSV/JSON export
    │   ├── src/app/api/auth/{login,callback,demo,logout}/route.ts
    │   ├── src/app/api/belfry/{me,export}/route.ts
    │   ├── src/lib/                     # belfry-auth.ts, session.ts, export.ts, config.ts, types.ts
    │   └── tests/
    ├── openbelfry-mcp/                  # MCP server: 6 context + 4 auth tools
    │   ├── src/cli.ts  src/server.ts
    │   ├── src/tools/{contextTools,authTools}.ts
    │   ├── src/auth/{session,browserFlow,belfryClient}.ts
    │   ├── src/index/{builder,loader,schema}.ts
    │   └── data/index.json              # 603 doc chunks, 48 endpoints, recipes, subdomains
    └── openbelfry-docs-web/             # this static documentation site`;
