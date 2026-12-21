const MCP_ENTRY = '/home/ivan/openbelfry-dev-kit/openbelfry-mcp/dist/cli.js';

export const MCP_OVERVIEW = [
  'Six low-token context tools grounded in data/index.json and four Belfry auth tools: connect_belfry plus fail-closed whoami, check_pass, and export_data_csv.',
  'Default transport is stdio. Optional Streamable HTTP serves at http://127.0.0.1:<port>/mcp (default port 3456).',
  'Sessions are stored at ~/.config/openbelfry-mcp/session.json with mode 0600 (override with OPENBELFRY_SESSION_PATH).',
  'whoami, check_pass and export_data_csv are strictly fail-closed: no session, an expired session, or missing credentials returns isError: true telling the caller to run openbelfry-mcp setup --belfry <domain>; they never make an unauthenticated request.',
];

export const MCP_SETUP_ONELINER = `openbelfry-mcp setup --belfry example.org`;

export const MCP_SETUP_STEPS = [
  'Discovers GET https://<domain>/.well-known/belfry.json (endpoints under sign_in.connect, API base, console/apps origins).',
  'Starts a local callback server on 127.0.0.1 at the fixed default port 43123 (http://127.0.0.1:43123/callback, override with --port <n> or 0 for ephemeral) with PKCE S256 (code_verifier, code_challenge) and a random state. The printed redirect_uri must be approved once at https://belfry.<domain>/apps. If the requested port is busy (EADDRINUSE), the CLI falls back to an ephemeral port and logs the bound port + a note to stderr that the fallback redirect URI needs its own approval.',
  'Opens the browser at Belfry’s normal authorize page (/connect/authorize without prompt=none): an existing browser session (known_member) redirects straight back to /callback?code=...&state=...; otherwise Belfry shows its normal sign-in page (email code, passkey, or one-tap) and the approval/request UI for unapproved apps. The CLI validates state strictly, exchanges the code + verifier at /connect/token (or /api/oauth/token), saves the session to ~/.config/openbelfry-mcp/session.json with 0600 permissions, and serves: “Signed in to OpenBelfry as <npub> — you can close this tab.”',
  'Opt-in --silent tries prompt=none first. If the browser is not signed in, Belfry redirects the callback with error=login_required; the CLI validates state, generates a fresh PKCE pair + fresh state, and immediately answers with 302 Found to the same authorize URL without prompt=none, landing on the normal sign-in page.',
  'Other errors / unapproved app / timeout: a clear HTML error page is served and the CLI exits non-zero with the direct sign-in URL and a note that the app/redirect URI must be approved at https://belfry.<domain>/apps. State mismatches always return HTTP 400 (CSRF protection) and never save a session.',
  'Prints ready-to-paste MCP client config for Claude Code, Cursor, Codex and OpenCode (or writes it with --write-config).',
];

export const MCP_SETUP_SYNTAX = `openbelfry-mcp setup --belfry <domain> [--mode connect|oauth]
  [--client claude|cursor|codex|opencode|all|none] [--write-config]
  [--silent] [--no-browser] [--port <n>] [--timeout <sec>]`;

export interface OptionRow {
  option: string;
  meaning: string;
}

export const MCP_SETUP_OPTIONS: OptionRow[] = [
  {
    option: '--belfry <domain>',
    meaning:
      'Belfry domain (or full https:// URL for local/mock testing). Also read from OPENBELFRY_DOMAIN.',
  },
  {
    option: '--mode connect|oauth',
    meaning:
      'connect (default) uses belfry.<domain>/connect/{authorize,token} and saves a bunkerUrl; oauth uses apps.<domain>/api/oauth/* and saves Bearer accessToken + refreshToken.',
  },
  {
    option: '--client <name>',
    meaning:
      'claude, cursor, codex, opencode, all (default), or none.',
  },
  {
    option: '--write-config',
    meaning:
      'Write config files instead of only printing snippets: Claude .mcp.json, Cursor .cursor/mcp.json, Codex ~/.codex/config.toml, OpenCode opencode.json.',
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
  id: 'claude' | 'cursor' | 'codex' | 'opencode';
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
    setupCommand: 'openbelfry-mcp setup --belfry example.org --client claude --write-config',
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
    id: 'cursor',
    name: 'Cursor',
    configPath: '.cursor/mcp.json',
    setupCommand: 'openbelfry-mcp setup --belfry example.org --client cursor --write-config',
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
    id: 'codex',
    name: 'Codex',
    configPath: '~/.codex/config.toml',
    setupCommand: 'openbelfry-mcp setup --belfry example.org --client codex --write-config',
    snippetLabel: '~/.codex/config.toml',
    snippet: `[mcp_servers.openbelfry]
command = "node"
args = ["${MCP_ENTRY}"]`,
    note: '--write-config replaces only the [mcp_servers.openbelfry] table in ~/.codex/config.toml.',
  },
  {
    id: 'opencode',
    name: 'OpenCode',
    configPath: 'opencode.json',
    setupCommand: 'openbelfry-mcp setup --belfry example.org --client opencode --write-config',
    snippetLabel: 'opencode.json',
    snippet: `{
  "mcp": {
    "openbelfry": {
      "type": "local",
      "command": ["node", "${MCP_ENTRY}"],
      "enabled": true
    }
  }
}`,
    note: '--write-config merges the openbelfry entry under the mcp key in opencode.json.',
  },
];

export const MCP_ALL_CLIENTS = `# Write configs for Claude Code, Cursor, Codex and OpenCode in one pass
openbelfry-mcp setup --belfry example.org --client all --write-config

# Print snippets for one client without writing files
openbelfry-mcp setup --belfry example.org --client claude`;

export const MCP_PATH_NOTE =
  'setup always prints or writes the absolute path of the built dist/cli.js on your machine; the snippets above show the verified path from this kit.';

export const MCP_LOGIN_COMMANDS = `# Browser sign-in (same flow as setup)
openbelfry-mcp login --belfry example.org --mode oauth

# Headless (no browser): save token/pubkey/bunker/NIP-98 key directly
openbelfry-mcp login --belfry example.org --token <token> --pubkey <64-hex>
openbelfry-mcp login --belfry example.org --bunker-url 'bunker://...' --pubkey <64-hex>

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
  'OPENBELFRY_DOMAIN — default --belfry domain for setup/login',
];

export interface McpTool {
  name: string;
  title: string;
  auth: 'None' | 'None (checks session)' | 'Session';
  input: string;
  inputJson: string;
  behavior: string;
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
      'Check whether this MCP server already has a valid Belfry session. When authenticated, returns {authenticated: true, domain, pubkey, npub, mode, expiresAt}. Otherwise returns structured, non-blocking setup instructions with the exact openbelfry-mcp setup --belfry <domain> command and the Belfry authorize endpoint URL.',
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
    detail: [
      'Reads GET /api/v1/me (NIP-98), with POST /api/v1/whois fallback and public /.well-known/nostr.json profile lookup.',
      'Fails closed when not signed in or expired; tells the caller to run openbelfry-mcp setup --belfry <domain>.',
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
