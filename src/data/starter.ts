export const STARTER_FACTS = [
  'Next.js 15 (App Router, TypeScript) starter for Sign in with Belfry and one-click CSV/JSON data export.',
  'Implements Belfry’s real OAuth 2.0 Authorization Code + PKCE (S256) flow and keeps the session in a signed HttpOnly cookie.',
  'No UI framework, no auth SDK, no client-side Belfry API calls.',
  'Three runtime dependencies: next, react, react-dom.',
  '84 automated tests across PKCE/discovery/token exchange, session signing, RFC 4180 CSV/JSON export, and API routes.',
];

export const STARTER_QUICKSTART = `git clone https://github.com/openbelfry/openbelfry-nextjs-starter.git
cd openbelfry-nextjs-starter

cp .env.example .env.local

# Generate a signing secret, then paste it into SESSION_SECRET in .env.local
openssl rand -hex 32

npm install
npm run dev`;

export const STARTER_VERIFY = `npm run typecheck   # tsc --noEmit
npm test            # vitest run (84 tests)
npm run lint        # eslint .
npm run build       # production build
npm start           # serve the production build on :3000`;

export interface EnvVar {
  name: string;
  default: string;
  required: string;
  purpose: string;
}

export const STARTER_ENV: EnvVar[] = [
  {
    name: 'NEXT_PUBLIC_BELFRY_DOMAIN',
    default: 'valleyofthecommons.com',
    required: 'Yes',
    purpose:
      'Community domain used for https://<domain>/.well-known/belfry.json discovery and fallback endpoints.',
  },
  {
    name: 'NEXT_PUBLIC_APP_URL',
    default: 'http://localhost:3000',
    required: 'Yes',
    purpose:
      'Public origin of this app. Must match the redirect_uri Belfry sees: <origin>/api/auth/callback. No trailing slash.',
  },
  {
    name: 'BELFRY_CLIENT_ID',
    default: 'openbelfry-nextjs-starter',
    required: 'Yes',
    purpose: 'OAuth client_id sent to /connect/authorize and /connect/token.',
  },
  {
    name: 'BELFRY_API_URL',
    default: '(empty)',
    required: 'No',
    purpose:
      'Overrides api.base from discovery (and therefore /api/v1/me in session metadata). Empty uses discovery.',
  },
  {
    name: 'SESSION_SECRET',
    default: 'replace-with-32-byte-random-hex',
    required: 'Yes',
    purpose:
      'HMAC-SHA256 key for cookie signing. Use openssl rand -hex 32. In production, a missing, placeholder, or shorter-than-32-character secret is rejected.',
  },
  {
    name: 'NEXT_PUBLIC_BELFRY_DEMO_MODE',
    default: 'true',
    required: 'No',
    purpose:
      'Enables Try Demo Session and POST /api/auth/demo. Set to false in production unless you want public demo access. Changing it requires a restart/rebuild.',
  },
];

export const STARTER_ENV_NOTES = [
  'NEXT_PUBLIC_* values are read by the browser-facing build. Restart next dev after changing them, and redeploy after changing them on Vercel.',
  'Cookies get the Secure attribute automatically when NEXT_PUBLIC_APP_URL starts with https://. Plain http://localhost cookies are not Secure so local development works.',
  'Pick one local origin and stay on it. http://localhost:3000 and http://127.0.0.1:3000 are different cookie jars; mixing them loses the OAuth transaction cookie.',
];

export const STARTER_AUTHORIZE_REQUEST = `GET https://belfry.<domain>/connect/authorize
  ?client_id=<BELFRY_CLIENT_ID>
  &redirect_uri=<NEXT_PUBLIC_APP_URL>/api/auth/callback
  &state=<state>
  &code_challenge=<S256 challenge>
  &code_challenge_method=S256`;

export const STARTER_TOKEN_REQUEST = `POST https://belfry.<domain>/connect/token
Content-Type: application/json

{
  "grant_type": "authorization_code",
  "code": "<code>",
  "client_id": "<BELFRY_CLIENT_ID>",
  "redirect_uri": "<NEXT_PUBLIC_APP_URL>/api/auth/callback",
  "code_verifier": "<verifier from the signed transaction cookie>"
}`;

export const STARTER_TOKEN_RESPONSE = `{
  "bunker_url": "bunker://...",
  "token_type": "bunker",
  "pubkey": "<64-hex>",
  "npub": "npub1..."
}`;

export const STARTER_SESSION_FORMAT = `v1.<base64url(JSON payload)>.<base64url(HMAC-SHA256("v1." + payload, SESSION_SECRET))>`;

export const STARTER_SESSION_FACTS = [
  'HttpOnly, SameSite=Lax, Path=/, Secure on HTTPS origins.',
  '8-hour TTL (exp). Expiry is enforced both by cookie Max-Age and inside the signed payload.',
  'Signatures are checked with crypto.timingSafeEqual before any payload is parsed. Tampered, truncated, wrong-secret, and expired tokens are rejected.',
  'The OAuth transaction uses the same sealing primitive with a separate payload shape and a 10-minute TTL.',
  'The session stores only what the app needs: identity, profile metadata, passes, bunker URL, and compact discovery metadata.',
];

export const STARTER_SESSION_WARNING =
  'The cookie is signed, not encrypted. It contains the bunker_url, which is a bearer credential for the signer. Keep SESSION_SECRET strong, serve the app over HTTPS in production, and move sessions to an encrypted server-side store before scaling to many users.';

export const STARTER_LOGOUT = `POST /api/auth/logout
→ { "ok": true, "logoutUrl": "https://belfry.<domain>/connect/logout?return_to=<NEXT_PUBLIC_APP_URL>" }

GET /api/auth/logout                    → clears cookies, redirects to /?signed_out=1
GET /api/auth/logout?redirect=belfry    → clears cookies, redirects to Belfry /connect/logout?return_to=...`;

export const STARTER_ME_SAMPLE = `{
  "pubkey": "<64-hex>",
  "npub": "npub1...",
  "member": true,
  "steward": false,
  "nip05": "name@domain",
  "email": "member@example.org",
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
}`;

export const STARTER_ME_NOTE =
  'The token exchange returns only bunker_url, token_type, pubkey and npub. GET /api/v1/me is protected by NIP-98, which requires a NIP-46 client using the bunker connection. This starter intentionally does not ship a NIP-46 implementation, so a real sign-in session starts with member: false, steward: false, nip05: null, email: null, passes: [], the identity and bunker URL from /connect/token, and compact discovery metadata. To populate real passes, sign your app’s NIP-98 request through the bunker URL and merge the /api/v1/me response into the session before sealing it in src/app/api/auth/callback/route.ts.';

export interface ApiRouteRow {
  route: string;
  method: string;
  auth: string;
  behavior: string;
}

export const STARTER_ROUTES: ApiRouteRow[] = [
  {
    route: '/api/auth/login',
    method: 'GET',
    auth: 'Public',
    behavior:
      'Discovers endpoints, creates PKCE + state, sets belfry_oauth_tx, redirects to Belfry /connect/authorize.',
  },
  {
    route: '/api/auth/callback',
    method: 'GET',
    auth: 'OAuth transaction cookie',
    behavior:
      'Validates state, exchanges code at /connect/token, sets belfry_session, redirects to /dashboard or /?error=<code>.',
  },
  {
    route: '/api/auth/demo',
    method: 'POST',
    auth: 'Public when enabled',
    behavior:
      'Creates a signed demo session. Returns 403 { error: "demo_disabled" } when NEXT_PUBLIC_BELFRY_DEMO_MODE is not true.',
  },
  {
    route: '/api/auth/logout',
    method: 'POST',
    auth: 'Optional',
    behavior: 'Clears local cookies and returns { ok, logoutUrl }.',
  },
  {
    route: '/api/auth/logout',
    method: 'GET',
    auth: 'Optional',
    behavior:
      'Clears local cookies and redirects to /?signed_out=1 or, with ?redirect=belfry, to Belfry /connect/logout?return_to=...',
  },
  {
    route: '/api/belfry/me',
    method: 'GET',
    auth: 'Session',
    behavior:
      '401 when unauthenticated. Otherwise returns { authenticated, mode, user, profile, passes, activePass, passCount, hasBunkerConnection, discovery, session }. Never returns the bunker URL.',
  },
  {
    route: '/api/belfry/export',
    method: 'GET',
    auth: 'Session',
    behavior: '401 when unauthenticated. Returns an attachment download (see export endpoint).',
  },
];

export const EXPORT_REQUEST = `GET /api/belfry/export?format=csv|json&dataset=passes|profile|all&fields=comma,separated,keys`;

export const EXPORT_PARAMS = [
  { param: 'format', def: 'csv', values: 'csv, json' },
  { param: 'dataset', def: 'all', values: 'passes, profile, all' },
  {
    param: 'fields',
    def: 'all dataset columns',
    values:
      'Comma-separated column keys. Unknown keys are ignored, duplicates removed, order preserved. If any fields parameter is present but no valid keys remain, the route returns 400 invalid_fields.',
  },
];

export const EXPORT_RESPONSES = [
  'Content-Type: text/csv; charset=utf-8 or application/json; charset=utf-8',
  'Content-Disposition: attachment; filename="belfry-<dataset>-<UTC timestamp>.csv|json"',
  'Cache-Control: no-store, X-Content-Type-Options: nosniff',
  '400 with { error: "invalid_format" | "invalid_dataset" | "invalid_fields", message } for bad queries',
  '401 with { error: "unauthenticated", message } without a valid session',
];

export const EXPORT_RULES = [
  'CSV follows RFC 4180 with CRLF (\\r\\n) line endings and a trailing CRLF. Cells containing commas, double quotes, CR, or LF are wrapped in double quotes and embedded quotes are doubled. null/undefined become empty cells. Objects and arrays are serialized as compact JSON before escaping. Date values become ISO 8601 strings.',
  'JSON is an array of row objects, pretty-printed with two spaces. Field selection controls both keys and key order. passes with no passes exports []; CSV exports the header row only.',
  'all is a flat table: profile columns repeat on every pass row. pass_active is true only for the pass whose state is active.',
  'The bunker URL is never exported. It is deliberately absent from flattenSessionForExport and the /api/belfry/me response.',
  'When toCsv(rows) is called without columns, the column list is the union of row keys in first-seen order.',
];

export interface ExportDataset {
  name: string;
  rows: string;
  columns: string;
}

export const EXPORT_DATASETS: ExportDataset[] = [
  {
    name: 'all',
    rows: 'One row per pass; if there are no passes, one row with null pass_* columns',
    columns:
      'pubkey, npub, nip05, email, auth_mode, member, steward, name, display_name, about, picture, website, pass_count, pass_id, pass_state, pass_tier, pass_date_start, pass_date_end, pass_payment, pass_tokens, pass_active',
  },
  {
    name: 'passes',
    rows: 'One row per pass ([] when none)',
    columns: 'id, state, tier, date_start, date_end, payment, tokens',
  },
  {
    name: 'profile',
    rows: 'One row',
    columns:
      'pubkey, npub, nip05, email, auth_mode, member, steward, name, display_name, about, picture, website, pass_count, active_pass',
  },
];

export const STARTER_EXTEND_FIELD = [
  'Add an entry to the relevant dataset’s fields array in EXPORT_DATASETS in src/lib/export.ts.',
  'Emit the key from profileRow(), passFields(), or the all mapping in flattenSessionForExport(). Profile fields added to all must also be copied into the base object there.',
  'Add a test in tests/export.test.ts. The test that compares flattened row keys with DATASET_FIELDS catches mismatches; both the dashboard and the API pick up the new field automatically.',
];

export const STARTER_ADD_DATASET = [
  'Extend ExportDataset in src/lib/types.ts.',
  'Add a definition to EXPORT_DATASETS, add the key to DATASET_FIELDS, and add it to DATASET_VALUES in src/lib/export.ts.',
  'Add a branch in flattenSessionForExport().',
  'Add coverage in tests/export.test.ts and tests/api-routes.test.ts.',
];

export const STARTER_STRUCTURE = `openbelfry-nextjs-starter/
├── .env.example
├── .gitignore
├── Dockerfile
├── README.md
├── VIDEO_WALKTHROUGH.md
├── ORCH_LOG.md
├── next.config.ts
├── eslint.config.mjs
├── vitest.config.mts
├── package.json
├── tsconfig.json
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── auth/{login,callback,demo,logout}/route.ts
│   │   │   └── belfry/{me,export}/route.ts
│   │   ├── dashboard/page.tsx
│   │   ├── globals.css
│   │   ├── icon.svg
│   │   ├── layout.tsx
│   │   └── page.tsx
│   ├── components/
│   │   ├── BrandMark.tsx
│   │   ├── DashboardClient.tsx
│   │   └── DemoSignInButton.tsx
│   └── lib/
│       ├── active-session.ts
│       ├── auth-errors.ts
│       ├── belfry-auth.ts
│       ├── config.ts
│       ├── demo-data.ts
│       ├── export.ts
│       ├── session.ts
│       └── types.ts
└── tests/
    ├── api-routes.test.ts
    ├── belfry-auth.test.ts
    ├── export.test.ts
    └── session.test.ts`;

export const STARTER_TESTS = [
  {
    file: 'tests/belfry-auth.test.ts',
    covers:
      'RFC 7636 S256 vector, verifier/state generation, discovery fallback and merge, compact discovery, authorize URL, token exchange (mocked fetch, JSON body, error codes), logout URL, NIP-05 resolution.',
  },
  {
    file: 'tests/session.test.ts',
    covers:
      'Seal/unseal round-trip, expiry boundary, future-issued rejection, payload/signature tampering, wrong secret, OAuth transactions, cookie flags, production secret enforcement, 4 KB cookie footprint.',
  },
  {
    file: 'tests/export.test.ts',
    covers:
      'RFC 4180 escaping (commas, quotes, CR/LF, nulls, objects, arrays), CSV header inference, labeled columns, JSON pretty/compact, dataset flattening, field selection, URLs, filenames, bunker URL exclusion.',
  },
  {
    file: 'tests/api-routes.test.ts',
    covers:
      'Demo enabled/disabled, /api/belfry/me 401/200, export 401/200 CSV+JSON headers and bodies, validation errors, login → callback PKCE end-to-end with mocked fetch, state mismatch, expired transaction, token error mapping, logout POST/GET, Secure cookies, expired sessions.',
  },
];

export const STARTER_VERCEL = [
  'Import the repository into Vercel. Framework preset: Next.js. Build command npm run build, output handled automatically.',
  'Set environment variables for Production (and Preview if desired): NEXT_PUBLIC_BELFRY_DOMAIN, NEXT_PUBLIC_APP_URL (https://<your-production-domain>, no trailing slash), BELFRY_CLIENT_ID, SESSION_SECRET (64 hex characters from openssl rand -hex 32), NEXT_PUBLIC_BELFRY_DEMO_MODE (false unless you intentionally want public demo sessions), BELFRY_API_URL (optional; leave empty to use discovery).',
  'Redeploy after changing any NEXT_PUBLIC_* value.',
  'Sign in once from the production URL so Belfry records a kind 8550 request for https://<your-production-domain>/api/auth/callback, then have an admin approve it at https://belfry.<domain>/apps. Preview deployments have different callback URLs and need their own approval.',
];

export const STARTER_DOCKER = `docker build \\
  --build-arg NEXT_PUBLIC_BELFRY_DOMAIN=valleyofthecommons.com \\
  --build-arg NEXT_PUBLIC_APP_URL=http://localhost:3000 \\
  --build-arg NEXT_PUBLIC_BELFRY_DEMO_MODE=true \\
  -t openbelfry-nextjs-starter .

docker run --rm -p 3000:3000 \\
  -e SESSION_SECRET="$(openssl rand -hex 32)" \\
  -e NEXT_PUBLIC_BELFRY_DOMAIN=valleyofthecommons.com \\
  -e NEXT_PUBLIC_APP_URL=http://localhost:3000 \\
  -e NEXT_PUBLIC_BELFRY_DEMO_MODE=true \\
  -e BELFRY_CLIENT_ID=openbelfry-nextjs-starter \\
  openbelfry-nextjs-starter`;

export const STARTER_DOCKER_NOTES = [
  'NEXT_PUBLIC_* values are baked at build time; rebuild the image when they change. Pass the same values at runtime so server-rendered pages agree with the build.',
  'Put a TLS-terminating reverse proxy in front in production and set NEXT_PUBLIC_APP_URL to the public HTTPS origin.',
  'The container serves on 0.0.0.0:3000 and exposes a health-friendly / landing page.',
];

export const STARTER_CHECKLIST = [
  'SESSION_SECRET is a random 32+ byte value and is not committed.',
  'NEXT_PUBLIC_APP_URL is the exact HTTPS origin users visit.',
  'The production callback URI is approved by a Belfry admin.',
  'NEXT_PUBLIC_BELFRY_DEMO_MODE=false unless demo access is intentional.',
  'You are comfortable with the session-cookie trade-offs, or have moved sessions to an encrypted server-side store.',
  'Your reverse proxy forwards the public Host/X-Forwarded-* headers correctly.',
];

export const STARTER_TROUBLESHOOTING = [
  {
    symptom: 'Landing shows app_not_approved or the Belfry page says the request is pending',
    fix: 'The app URI is not approved yet. Sign in once as a member to create the 8550 request, then have an admin approve it at https://belfry.<domain>/apps.',
  },
  {
    symptom: '/?error=missing_transaction',
    fix: 'The belfry_oauth_tx cookie is missing or older than 10 minutes. Start sign-in again from the same origin (localhost vs 127.0.0.1 matters) and keep cookies enabled.',
  },
  {
    symptom: '/?error=invalid_state',
    fix: 'The callback state did not match the transaction cookie. Start again; do not reuse old callback URLs.',
  },
  {
    symptom: '/?error=config_error',
    fix: 'NEXT_PUBLIC_APP_URL is malformed, or in production SESSION_SECRET is missing/placeholder/too short. Fix .env.local and restart.',
  },
  {
    symptom: 'Try Demo Session button does not appear',
    fix: 'NEXT_PUBLIC_BELFRY_DEMO_MODE is not true. Restart next dev (or rebuild) after changing it.',
  },
  {
    symptom: 'Demo session suddenly returns 401',
    fix: 'Demo mode was turned off; existing demo cookies are no longer accepted.',
  },
  {
    symptom: 'Real sign-in dashboard shows no passes',
    fix: 'Expected without account enrichment. The token response carries identity and the bunker URL only; /api/v1/me requires NIP-98/NIP-46. Use the demo session to preview pass and export data.',
  },
  {
    symptom: 'Cookies are not stored over plain HTTP in production',
    fix: 'Secure cookies follow NEXT_PUBLIC_APP_URL. Use HTTPS for any non-localhost origin.',
  },
];
