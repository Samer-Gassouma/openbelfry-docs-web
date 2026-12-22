const MCP_ENTRY = '/home/ivan/openbelfry-dev-kit/openbelfry-mcp/dist/cli.js';

/** Build a realistic MCP TextToolResult JSON envelope for context tools (text output). */
function mcpText(text: string, isError = false): string {
  const result: { content: Array<{ type: 'text'; text: string }>; isError?: boolean } = {
    content: [{ type: 'text', text }],
  };
  if (isError) result.isError = true;
  return JSON.stringify(result, null, 2);
}

export const MCP_OVERVIEW = [
  'Six low-token context tools grounded in data/index.json and four Belfry auth tools: connect_belfry plus fail-closed whoami, check_pass, and export_data_csv.',
  'Default transport is stdio. Optional Streamable HTTP serves at http://127.0.0.1:<port>/mcp (default port 3456).',
  'Sessions are stored at ~/.config/openbelfry-mcp/session.json with mode 0600 (override with OPENBELFRY_SESSION_PATH).',
  'whoami, check_pass and export_data_csv are strictly fail-closed: no session, an expired session, or missing credentials returns isError: true telling the caller to run openbelfry-mcp setup; they never make an unauthenticated request.',
];

export const MCP_SETUP_ONELINER = `# Zero-flag default: auto-connects to valleyofthecommons.com
openbelfry-mcp setup

# Optional override for another belfry
openbelfry-mcp setup --belfry <domain>`;

export const MCP_SETUP_STEPS = [
  'Auto-connects to valleyofthecommons.com by default (override with --belfry <domain>), then discovers GET https://<domain>/.well-known/belfry.json (endpoints under sign_in.connect, API base, console/apps origins).',
  'Starts a local callback server on 127.0.0.1 at the fixed default port 43123 (http://127.0.0.1:43123/callback, override with --port <n> or 0 for ephemeral) with PKCE S256 (code_verifier, code_challenge) and a random state. The printed redirect_uri must be approved once at https://belfry.<domain>/apps. If the requested port is busy (EADDRINUSE), the CLI falls back to an ephemeral port and logs the bound port + a note to stderr that the fallback redirect URI needs its own approval.',
  'Opens the browser at Belfry’s normal authorize page (/connect/authorize without prompt=none): an existing browser session (known_member) redirects straight back to /callback?code=...&state=...; otherwise Belfry shows its normal sign-in page (email code, passkey, or one-tap) and the approval/request UI for unapproved apps. The CLI validates state strictly, exchanges the code + verifier at /connect/token (or /api/oauth/token), saves the session to ~/.config/openbelfry-mcp/session.json with 0600 permissions, and serves: “Signed in to OpenBelfry as <npub> — you can close this tab.”',
  'Opt-in --silent tries prompt=none first. If the browser is not signed in, Belfry redirects the callback with error=login_required; the CLI validates state, generates a fresh PKCE pair + fresh state, and immediately answers with 302 Found to the same authorize URL without prompt=none, landing on the normal sign-in page.',
  'Other errors / unapproved app / timeout: a clear HTML error page is served and the CLI exits non-zero with the direct sign-in URL and a note that the app/redirect URI must be approved at https://belfry.<domain>/apps. State mismatches always return HTTP 400 (CSRF protection) and never save a session.',
  'Prints ready-to-paste MCP client config for Claude Code, Codex, Cursor and VS Code (or writes it with --write-config).',
];

export const MCP_SETUP_SYNTAX = `# Zero-flag default — auto-connects to valleyofthecommons.com
openbelfry-mcp setup

# Optional overrides
openbelfry-mcp setup [--belfry <domain>] [--mode connect|oauth]
  [--client claude|codex|cursor|vscode|all|none] [--write-config]
  [--silent] [--no-browser] [--port <n>] [--timeout <sec>]`;

export interface OptionRow {
  option: string;
  meaning: string;
}

export const MCP_SETUP_OPTIONS: OptionRow[] = [
  {
    option: '--belfry <domain>',
    meaning:
      'Optional override. Without it, setup auto-connects to valleyofthecommons.com. Accepts a domain or a full https:// URL for local/mock testing. Also read from OPENBELFRY_DOMAIN.',
  },
  {
    option: '--mode connect|oauth',
    meaning:
      'connect (default) uses belfry.<domain>/connect/{authorize,token} and saves a bunkerUrl; oauth uses apps.<domain>/api/oauth/* and saves Bearer accessToken + refreshToken.',
  },
  {
    option: '--client <name>',
    meaning:
      'claude, codex, cursor, vscode, all (default), or none.',
  },
  {
    option: '--write-config',
    meaning:
      'Write config files instead of only printing snippets: Claude .mcp.json, Codex ~/.codex/config.toml, Cursor .cursor/mcp.json, VS Code .vscode/mcp.json.',
  },
  {
    option: '--silent',
    meaning:
      'Opt-in: try prompt=none first; on login_required, 302 to the normal /connect/authorize page with fresh PKCE + state.',
  },
  {
    option: '--interactive',
    meaning: 'Accepted as an alias for the default flow (no-op).',
  },
  {
    option: '--no-browser',
    meaning: 'Do not launch a browser; print the authorize URL instead.',
  },
  {
    option: '--port <n>',
    meaning:
      'Local callback port (default 43123; 0 = ephemeral). If busy, falls back to an ephemeral port and logs the bound port + approval note to stderr.',
  },
  {
    option: '--timeout <sec>',
    meaning: 'Overall sign-in timeout in seconds (default 180).',
  },
  {
    option: '--client-id <id>',
    meaning: 'OAuth client_id (default openbelfry-mcp).',
  },
  {
    option: '--nip05 <name@domain>',
    meaning: 'Optional NIP-05 address to record in the session.',
  },
];

export interface ClientSetup {
  id: 'claude' | 'codex' | 'cursor' | 'vscode';
  name: string;
  configPath: string;
  setupCommand: string;
  manualCommand?: string;
  snippetLabel: string;
  snippet: string;
  note: string;
}

export const MCP_CLIENTS: ClientSetup[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    configPath: '.mcp.json (current directory)',
    setupCommand: 'openbelfry-mcp setup --client claude --write-config',
    manualCommand: `claude mcp add openbelfry -- node ${MCP_ENTRY}`,
    snippetLabel: '.mcp.json',
    snippet: `{
  "mcpServers": {
    "openbelfry": {
      "command": "node",
      "args": ["${MCP_ENTRY}"]
    }
  }
}`,
    note: 'setup prints the claude mcp add line and the JSON snippet; --write-config writes .mcp.json in the current directory.',
  },
  {
    id: 'codex',
    name: 'Codex',
    configPath: '~/.codex/config.toml',
    setupCommand: 'openbelfry-mcp setup --client codex --write-config',
    snippetLabel: '~/.codex/config.toml',
    snippet: `[mcp_servers.openbelfry]
command = "node"
args = ["${MCP_ENTRY}"]`,
    note: '--write-config replaces only the [mcp_servers.openbelfry] table in ~/.codex/config.toml.',
  },
  {
    id: 'cursor',
    name: 'Cursor',
    configPath: '.cursor/mcp.json',
    setupCommand: 'openbelfry-mcp setup --client cursor --write-config',
    snippetLabel: '.cursor/mcp.json',
    snippet: `{
  "mcpServers": {
    "openbelfry": {
      "command": "node",
      "args": ["${MCP_ENTRY}"]
    }
  }
}`,
    note: '--write-config merges the openbelfry entry into .cursor/mcp.json without overwriting other servers.',
  },
  {
    id: 'vscode',
    name: 'VS Code',
    configPath: '.vscode/mcp.json',
    setupCommand: 'openbelfry-mcp setup --client vscode --write-config',
    snippetLabel: '.vscode/mcp.json',
    snippet: `{
  "servers": {
    "openbelfry": {
      "type": "stdio",
      "command": "node",
      "args": ["${MCP_ENTRY}"]
    }
  }
}`,
    note: 'VS Code uses .vscode/mcp.json with a top-level "servers" object (not "mcpServers"). --write-config creates or merges the openbelfry server entry.',
  },
];

export const MCP_ALL_CLIENTS = `# Write configs for Claude Code, Codex, Cursor and VS Code in one pass
openbelfry-mcp setup --client all --write-config

# Print snippets for one client without writing files
openbelfry-mcp setup --client claude`;

export const MCP_PATH_NOTE =
  'setup always prints or writes the absolute path of the built dist/cli.js on your machine; the snippets above show the verified path from this kit.';

export const MCP_LOGIN_COMMANDS = `# Browser sign-in (same flow as setup; auto-connects to valleyofthecommons.com)
openbelfry-mcp login

# Optional override for another belfry with legacy OAuth mode
openbelfry-mcp login --belfry <domain> --mode oauth

# Headless (no browser): save token/pubkey/bunker/NIP-98 key directly
openbelfry-mcp login --token <token> --pubkey <64-hex>
openbelfry-mcp login --bunker-url 'bunker://...' --pubkey <64-hex>

# Show auth state without printing secrets
openbelfry-mcp status

# Revoke the token (best effort) and delete the local session
openbelfry-mcp logout`;

export const MCP_HEADLESS_FLAGS = [
  '--token <token> — OAuth access token (or any bearer token)',
  '--pubkey <hex> — 64-hex Nostr pubkey',
  '--bunker-url <url> — NIP-46 bunker:// URL',
  '--nip98-secret <hex> — optional 32-byte secret key for NIP-98 API requests',
  '--expires-at <iso> — optional ISO expiry timestamp for headless sessions',
];

export const MCP_SESSION_NOTES = [
  'Session file: ~/.config/openbelfry-mcp/session.json (mode 0600; override with OPENBELFRY_SESSION_PATH).',
  'A bare 2-label domain like belfry.sh is kept as-is; service prefixes (belfry., apps., pass., …) are stripped only for 3+ label hostnames (belfry.valleyofthecommons.com → valleyofthecommons.com).',
  'status prints domain, mode, origins, pubkey, npub, NIP-05, expiry and credential-presence booleans without printing secrets.',
  'logout revokes the OAuth token when present (best effort at the session’s revoke URL) and removes the local session file.',
];

export const MCP_BUILD = `cd /home/ivan/openbelfry-dev-kit/openbelfry-mcp
npm install && npm run index && npm run build

# Checks
npm run typecheck && npm test`;

export const MCP_HTTP = `node /home/ivan/openbelfry-dev-kit/openbelfry-mcp/dist/cli.js --http --port 3456
# MCP endpoint: http://127.0.0.1:3456/mcp`;

export const MCP_INDEX_REFRESH = `npm run index
npm run index -- --repos-dir /home/ivan/openbelfry --out data/index.json
node dist/cli.js build-index --repos-dir /home/ivan/openbelfry`;

export const MCP_ENV_OVERRIDES = [
  'OPENBELFRY_SESSION_PATH — override the session file path',
  'OPENBELFRY_INDEX_PATH — override data/index.json path',
  'OPENBELFRY_REPOS_DIR — default repos directory for build-index',
  'OPENBELFRY_DOMAIN — optional override for the default belfry domain (valleyofthecommons.com)',
];

export interface McpToolParam {
  name: string;
  type: string;
  required: string;
  description: string;
}

export interface McpTool {
  name: string;
  title: string;
  auth: 'None' | 'None (checks session)' | 'Session';
  input: string;
  inputJson: string;
  behavior: string;
  params: McpToolParam[];
  responseLabel: string;
  responseLang: string;
  response: string;
  detail?: string[];
}

export const MCP_TOOLS: McpTool[] = [
  {
    name: 'get_architecture',
    title: 'Get OpenBelfry architecture',
    auth: 'None',
    input: 'No input',
    inputJson: '{}',
    behavior:
      'Concise structured OpenBelfry stack overview: services, subdomains from the Caddyfile, ports, register/signer model, E2EE format 3, NIP-98/NIP-46 auth.',
    params: [],
    responseLabel: 'Example response — MCP TextToolResult JSON (text excerpt)',
    responseLang: 'json',
    response: mcpText(`# OpenBelfry architecture

OpenBelfry gives a community its own digital belfry: identities, channels and direct messages, files, mail, events and website, run by the community itself.

## Stack
- Onboarding service: FastAPI / Python >=3.12 at server/services/onboarding/belfry_onboarding (port 8100)
- Signer: Rust belfry-signer at server/services/signer (internal API signer-api:8200; NIP-46 on wss://bunker.<domain>)
- Community relay: rnostr (port 8080) at wss://relay.<domain> and wss://relay.members.<domain>
…

## Subdomains (from server/infra/proxy/Caddyfile)
| Host | Reverse proxy target | Purpose |
| --- | --- | --- |
| belfry.<domain> | onboarding:8100 | … |

## Authentication & sign-in
- protocol: OAuth 2.0 authorization code + PKCE S256 (required; code_challenge length >= 43)
- endpoints_connect: belfry.<domain>/connect/{authorize,token,revoke,logout} (connect.py)

## Encryption (E2EE)
- format: 3
- model: One conversation key pair per conversation. Every device makes its own key at sign-in…`),
    detail: [
      'Reads the architecture section of data/index.json.',
      'Returns stack, components, subdomains table, auth (sign-in, sessions, NIP-46, NIP-98, identity), encryption and key rules.',
    ],
  },
  {
    name: 'get_repo_map',
    title: 'Get repository map',
    auth: 'None',
    input: 'repo?: "server" | "chat" | "signer" | "onboarding" | "infra"',
    inputJson: `{
  "repo": "server"
}`,
    behavior:
      'Compact curated directory and key-file map for one OpenBelfry repo area (server, chat, signer, onboarding, infra), or all when omitted.',
    params: [
      {
        name: 'repo',
        type: '"server" | "chat" | "signer" | "onboarding" | "infra"',
        required: 'No',
        description: 'Repo area to map; omit to return all five maps.',
      },
    ],
    responseLabel: 'Example response — MCP TextToolResult JSON (text excerpt)',
    responseLang: 'json',
    response: mcpText(`# Repo map: server
root: server
Onboarding API, signer, relay config, proxy and contracts. Requirements docs beat older docs; code is the last word.

- \`CLAUDE.md\` [doc] — Rules, current status, where to look first; requirements docs/*.md outrank contracts, code is last word
- \`services/onboarding/belfry_onboarding/app.py\` [file] — create_app: middleware (console_host, dropbox_host, preview_host), registers all route modules
- \`services/onboarding/belfry_onboarding/connect.py\` [file] — Sign in with <domain>: OAuth 2.0 code + PKCE (connect.py)
- \`services/onboarding/belfry_onboarding/apps.py\` [file] — app approval (events 8550-8552)
- \`infra/proxy/Caddyfile\` [file] — public reverse proxy: TLS, rate limits, CSP, admin_only
…`),
    detail: ['An unknown repo returns an error listing available repo keys.'],
  },
  {
    name: 'get_auth_flow',
    title: 'Get Sign in with Belfry flow',
    auth: 'None',
    input: 'No input',
    inputJson: '{}',
    behavior:
      'Exact step-by-step Sign in with Belfry OAuth 2.0 + PKCE S256 integration spec (belfry.<domain>/connect and apps.<domain>/api/oauth) with a working localhost Next.js/TypeScript snippet and admin approval note.',
    params: [],
    responseLabel: 'Example response — MCP TextToolResult JSON (text excerpt)',
    responseLang: 'json',
    response: mcpText(`# Sign in with Belfry — integration spec (grounded in connect.py / appsignin.py / SKILL.md)

## Endpoints

### Primary: belfry.<domain>/connect (OAuth 2.0 code + PKCE S256)
- Authorize: GET belfry.<domain>/connect/authorize
- Token: POST belfry.<domain>/connect/token (JSON or form)
- Query: client_id, redirect_uri (exact; origin = app address, no query/fragment), state, code_challenge, code_challenge_method=S256[, prompt=none]

## Steps
1. Discover the belfry: GET https://<domain>/.well-known/belfry.json. Read sign_in.connect (authorize/token/logout) and relays.sign / sign_in.sessions for non-redirect apps.
2. Register your app address with an admin: approval is keyed on the app address = origin of redirect_uri (no query/fragment)…
3. Create PKCE: code_verifier = base64url(48 random bytes) (64 chars, within RFC 7636's 43-128)…
…
## Admin approval (required)
Only apps approved by a belfry admin get a session. Apps are known by their address… (kinds 8550/8551/8552)…`),
    detail: [
      'Covers endpoints, admin approval (kinds 8550/8551/8552), PKCE steps, token exchange, NIP-46 connect mode and OAuth mode, NIP-98 rules, sign-out, and non-redirect sessions.',
    ],
  },
  {
    name: 'get_api_endpoints',
    title: 'Get verified API endpoints',
    auth: 'None',
    input: 'service?: string (case-insensitive filter)',
    inputJson: `{
  "service": "connect"
}`,
    behavior:
      'Verified endpoint list (method, path, host/service, auth requirement, purpose, source) extracted from the OpenBelfry repos. Optional case-insensitive filter by service/host/path/purpose.',
    params: [
      {
        name: 'service',
        type: 'string',
        required: 'No',
        description:
          'Case-insensitive substring match against service, host, path, auth or purpose (e.g. "onboarding", "connect", "guardrail", "apps", "signer", "relay").',
      },
    ],
    responseLabel: 'Example response — MCP TextToolResult JSON (text excerpt)',
    responseLang: 'json',
    response: mcpText(`# Belfry API endpoints (5)
- GET /connect/authorize — belfry.<domain> | service: onboarding (connect.py) | auth: browser; requires PKCE S256 code_challenge (>=43 chars) | Sign in with <domain> page: OAuth 2.0 authorize; shows app by address/name, sign-in with e-mail+code, passkey or known browser, admin approval offer. | server/services/onboarding/belfry_onboarding/connect.py
- POST /connect/token — belfry.<domain> | service: onboarding (connect.py) | auth: client_id + redirect_uri + code_verifier (PKCE); code single-use 300s | Exchange authorization code -> {bunker_url, token_type:"bunker", pubkey, npub}; errors invalid_grant, app_not_approved, own_key, key_taken. | server/services/onboarding/belfry_onboarding/connect.py
- POST /connect/revoke — belfry.<domain> | service: onboarding (connect.py) | auth: none | App forgets its bunker URL; answers {state:"ok"}…
- GET /connect/logout — belfry.<domain> | service: onboarding (connect.py) | auth: browser session cookie | End the belfry browser session and signer session…
- POST /connect/send, /connect/verify, /connect/continue, /connect/approve — belfry.<domain> | service: onboarding (connect.py, under /console/connect/*) | auth: same-origin page flow (flow id + csrf + cookie) | Sign-in wizard steps…`),
    detail: [
      'Filter matches service, host, path, auth or purpose. Example filters: "onboarding", "connect", "guardrail", "apps", "signer", "relay".',
      'No match returns the sorted list of known services.',
    ],
  },
  {
    name: 'search_docs',
    title: 'Search OpenBelfry docs',
    auth: 'None',
    input: 'query: string (min 1), limit?: integer 1–20 (default 5)',
    inputJson: `{
  "query": "PKCE code challenge",
  "limit": 5
}`,
    behavior:
      'Fast local BM25 search over the structured OpenBelfry docs index; returns only compact excerpts (file path, heading, score, ≤240-char excerpt) to minimize tokens.',
    params: [
      {
        name: 'query',
        type: 'string',
        required: 'Yes',
        description: 'Keywords to search for (minimum 1 character; tokenized to [a-z0-9_]+ words of length ≥ 2).',
      },
      {
        name: 'limit',
        type: 'integer 1–20',
        required: 'No',
        description: 'Maximum number of hits; default 5.',
      },
    ],
    responseLabel: 'Example response — MCP TextToolResult JSON (text excerpt)',
    responseLang: 'json',
    response: mcpText(`[1] server/skills/belfry-app/SKILL.md — Sign in with a belfry address (score 4.812)
…code_challenge=<S256 of verifier>&code_challenge_method=S256[&prompt=none]… PKCE S256 is mandatory (challenge >= 43 chars; no "plain")…

[2] server/docs/requirements/sign-in.md — PKCE (score 3.947)
…code_verifier = base64url(48 random bytes) (64 chars, within RFC 7636's 43-128)…`),
    detail: ['Index is cached per process; restart the MCP server after re-indexing.'],
  },
  {
    name: 'get_feature_recipe',
    title: 'Get feature implementation recipe',
    auth: 'None',
    input: 'task: "add-onboarding-endpoint" | "add-chat-tab" | "integrate-belfry-signin" | "export-csv"',
    inputJson: `{
  "task": "integrate-belfry-signin"
}`,
    behavior:
      'Exact files to touch, step-by-step checklist and test commands for a common OpenBelfry task.',
    params: [
      {
        name: 'task',
        type: '"add-onboarding-endpoint" | "add-chat-tab" | "integrate-belfry-signin" | "export-csv"',
        required: 'Yes',
        description: 'Recipe task id; unknown values return an error.',
      },
    ],
    responseLabel: 'Example response — MCP TextToolResult JSON (text excerpt)',
    responseLang: 'json',
    response: mcpText(`# Integrate Sign in with Belfry (OAuth 2.0 + PKCE S256)
task: integrate-belfry-signin
Send the user to belfry.<domain>/connect/authorize (or apps.<domain>/api/oauth/authorize), exchange the code at /connect/token or /api/oauth/token, and use the returned bunker_url/NIP-46 session. Only admin-approved apps get a session.

## Files to touch
- server/skills/belfry-app/SKILL.md (canonical app integration guide)
- server/services/onboarding/belfry_onboarding/connect.py (authorize/token/revoke/logout, PKCE S256, app approval)
- server/services/onboarding/belfry_onboarding/appsignin.py (apps.<domain>/api/oauth/* + /api/nostr Bearer grant endpoints)
- server/services/onboarding/belfry_onboarding/discovery.py (sign_in.connect and sign_in.sessions in belfry.json)
- server/services/onboarding/belfry_onboarding/apps.py (approved apps by address; events 8550-8552)
…

## Checklist
1. Discover the belfry: GET https://<domain>/.well-known/belfry.json…
2. Get the app approved by a belfry admin…
3. Generate PKCE: code_verifier = base64url(48 random bytes)…

## Test commands
- \`cd chat && npm run typecheck\`
- \`cd server/services/onboarding && pytest tests/test_connect.py tests/test_discovery.py\`
- \`cd server/services/onboarding && pytest tests/test_appsignin.py  # if present in your checkout\``),
    detail: [
      'Returns title, summary, files to touch, numbered checklist, and test commands.',
    ],
  },
  {
    name: 'connect_belfry',
    title: 'Connect to Belfry',
    auth: 'None (checks session)',
    input: 'domain?: string, mode?: "connect" | "oauth"',
    inputJson: `{
  "domain": "example.org",
  "mode": "connect"
}`,
    behavior:
      'Check whether this MCP server already has a valid Belfry session. When authenticated, returns {authenticated: true, domain, pubkey, npub, mode, expiresAt}. Otherwise returns structured, non-blocking setup instructions with the exact openbelfry-mcp setup command and the Belfry authorize endpoint URL.',
    params: [
      {
        name: 'domain',
        type: 'string',
        required: 'No',
        description: 'Belfry domain (or full https:// URL) to guide setup for, e.g. "example.org".',
      },
      {
        name: 'mode',
        type: '"connect" | "oauth"',
        required: 'No',
        description: 'Auth mode suggested in the instructions; default "connect".',
      },
    ],
    responseLabel: 'Example response — unauthenticated setup guidance (JSON text payload)',
    responseLang: 'json',
    response: `{
  "authenticated": false,
  "reason": "No local Belfry session file found.",
  "domain": "example.org",
  "mode": "connect",
  "command": "openbelfry-mcp setup",
  "authorizeUrl": "https://belfry.example.org/connect/authorize",
  "approvalUrl": "https://belfry.example.org/apps",
  "sessionPath": "/home/user/.config/openbelfry-mcp/session.json",
  "instructions": [
    "Run in a terminal: openbelfry-mcp setup",
    "The setup command opens a browser. If this browser is already signed in to Belfry it completes silently (prompt=none); otherwise the browser is redirected straight to Belfry's interactive sign-in page.",
    "Do not call authenticated tools until setup finishes; they fail closed while unauthenticated.",
    "If this is a new app, an admin may need to approve it at https://belfry.example.org/apps."
  ]
}`,
    detail: [
      'Non-blocking discovery/guidance tool for agents: call it first when unauthenticated, then ask the user to run the printed setup command in a terminal.',
      'Setup guidance includes command, authorizeUrl, approvalUrl, sessionPath and instructions; it never blocks stdio.',
    ],
  },
  {
    name: 'whoami',
    title: 'Who am I on Belfry',
    auth: 'Session',
    input: 'No input',
    inputJson: '{}',
    behavior:
      'Authenticated Belfry member: domain, pubkey, npub, auth mode, NIP-05/profile info, membership and active pass status.',
    params: [],
    responseLabel: 'Example response — decoded JSON payload returned by the tool',
    responseLang: 'json',
    response: `{
  "domain": "example.org",
  "pubkey": "<64-hex member pubkey>",
  "npub": "npub1…",
  "mode": "connect",
  "nip05": "xavier@example.org",
  "email": "xavier@example.org",
  "member": true,
  "steward": false,
  "active_pass": true,
  "passes": [
    {
      "id": 2041,
      "state": "active",
      "tier": "Steward Circle",
      "date_start": "2026-01-01",
      "date_end": "2026-12-31",
      "payment": "paid",
      "tokens": 240
    }
  ],
  "role": null,
  "profile": {
    "nip05": "xavier@example.org",
    "pubkey": "<64-hex member pubkey>",
    "relays": ["wss://relay.example.org"]
  },
  "belfry": {
    "name": "OpenBelfry",
    "encrypted_format": 3,
    "session_api": "https://belfry.example.org/api/v1/session"
  }
}`,
    detail: [
      'Reads GET /api/v1/me (NIP-98), with POST /api/v1/whois fallback and public /.well-known/nostr.json profile lookup.',
      'Fails closed when not signed in or expired; tells the caller to run openbelfry-mcp setup.',
    ],
  },
  {
    name: 'check_pass',
    title: 'Check Belfry pass status',
    auth: 'Session',
    input: 'pubkey?: string (64 hex characters; defaults to the authenticated member)',
    inputJson: `{
  "pubkey": "<64-hex pubkey>"
}`,
    behavior:
      'Check whether a pubkey holds an active Belfry pass. Queries /api/v1/me for self and /api/v1/whois (guardrail owners fallback) for other keys.',
    params: [
      {
        name: 'pubkey',
        type: 'string (64 hex chars)',
        required: 'No',
        description:
          'Key to check; omit to check the authenticated member. Regex ^[0-9a-fA-F]{64}$.',
      },
    ],
    responseLabel: 'Example response — decoded JSON payload returned by the tool',
    responseLang: 'json',
    response: `{
  "domain": "example.org",
  "pubkey": "<64-hex member pubkey>",
  "active": true,
  "kind": "member",
  "role": null,
  "source": "/api/v1/me",
  "passes": [
    {
      "id": 2041,
      "state": "active",
      "tier": "Steward Circle",
      "date_start": "2026-01-01",
      "date_end": "2026-12-31",
      "payment": "paid",
      "tokens": 240
    }
  ]
}`,
    detail: [
      'Self returns passes[] alongside active/kind/role/source "/api/v1/me".',
      'Another key: POST /api/v1/whois people map (member|agent|guest); falls back to GET /api/v1/guardrail/owners/{pubkey} when a service token is configured.',
      'Fails closed when not signed in or expired.',
    ],
  },
  {
    name: 'export_data_csv',
    title: 'Export Belfry data as CSV',
    auth: 'Session',
    input: 'dataset?: "profile" | "passes" | "sessions" | "summary" (default: summary)',
    inputJson: `{
  "dataset": "summary"
}`,
    behavior:
      'Export the authenticated user’s accessible Belfry data as valid RFC 4180 CSV (header row, CRLF, quoted/escaped fields).',
    params: [
      {
        name: 'dataset',
        type: '"profile" | "passes" | "sessions" | "summary"',
        required: 'No',
        description: 'Dataset to export; defaults to "summary".',
      },
    ],
    responseLabel: 'Example response — MCP TextToolResult JSON containing RFC 4180 CSV',
    responseLang: 'json',
    response: mcpText(
      `domain,pubkey,npub,auth_mode,nip05,member,steward,active_pass,pass_count,session_count\r\nexample.org,<64-hex member pubkey>,npub1…,connect,xavier@example.org,true,false,true,1,2\r\n`,
    ),
    detail: [
      'profile columns: domain, pubkey, npub, auth_mode, nip05, email, member, steward, active_pass, pass_count.',
      'passes columns: id, state, tier, date_start, date_end, payment, tokens.',
      'sessions columns: application_name, redirect_origin, bunker_pubkey, client_pubkey, created_at, last_activity, activity_count.',
      'summary columns: domain, pubkey, npub, auth_mode, nip05, member, steward, active_pass, pass_count, session_count.',
      'Headers come from authenticated endpoints only (whoami + listSessions); fails closed when not signed in or expired.',
    ],
  },
];

export const FEATURE_RECIPES = [
  {
    task: 'add-onboarding-endpoint',
    title: 'Add an endpoint to the onboarding service',
    summary:
      'Add a FastAPI route module in belfry_onboarding/, register it in app.create_app, use the shared NIP-98 authenticate() helper, add a contract doc and pytest tests.',
    tests: [
      'cd server/services/onboarding && pytest tests/test_<feature>.py',
      'cd server/services/onboarding && pytest',
      'cd server/services/onboarding && ruff check . && ruff format --check .',
    ],
  },
  {
    task: 'add-chat-tab',
    title: 'Add a tab/screen to the web chat',
    summary:
      'Create a React screen in chat/src/ui, route it by hash section in App.tsx, add a nav entry (Me card or Places navigation), and keep network/state logic in src/core.',
    tests: [
      'cd chat && npm run typecheck',
      'cd chat && npm run build',
      'cd chat && VITE_THEME=belfry npx vite build',
      'cd chat && node tools/tests/guardrail.mjs  # if guardrail code was touched',
    ],
  },
  {
    task: 'integrate-belfry-signin',
    title: 'Integrate Sign in with Belfry (OAuth 2.0 + PKCE S256)',
    summary:
      'Send the user to belfry.<domain>/connect/authorize (or apps.<domain>/api/oauth/authorize), exchange the code at /connect/token or /api/oauth/token, and use the returned bunker_url/NIP-46 session. Only admin-approved apps get a session.',
    tests: [
      'cd chat && npm run typecheck',
      'cd server/services/onboarding && pytest tests/test_connect.py tests/test_discovery.py',
      'cd server/services/onboarding && pytest tests/test_appsignin.py  # if present in your checkout',
    ],
  },
  {
    task: 'export-csv',
    title: 'Export authenticated Belfry data as RFC 4180 CSV',
    summary:
      'Collect the caller’s data from the real authenticated endpoints, map to stable columns, and serialize with strict RFC 4180 quoting (CRLF, doubled quotes, quoted commas/newlines).',
    tests: ['npm test -- tests/csv.test.ts', 'npm run typecheck', 'npm test'],
  },
];
