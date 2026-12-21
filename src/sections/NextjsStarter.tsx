import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { VideoWalkthrough } from '../components/VideoWalkthrough';
import {
  EXPORT_DATASETS,
  EXPORT_PARAMS,
  EXPORT_REQUEST,
  EXPORT_RESPONSES,
  EXPORT_RULES,
  STARTER_ADD_DATASET,
  STARTER_AUTHORIZE_REQUEST,
  STARTER_CHECKLIST,
  STARTER_DOCKER,
  STARTER_DOCKER_NOTES,
  STARTER_ENV,
  STARTER_ENV_NOTES,
  STARTER_EXTEND_FIELD,
  STARTER_FACTS,
  STARTER_LOGOUT,
  STARTER_ME_NOTE,
  STARTER_ME_SAMPLE,
  STARTER_QUICKSTART,
  STARTER_ROUTES,
  STARTER_SESSION_FACTS,
  STARTER_SESSION_FORMAT,
  STARTER_SESSION_WARNING,
  STARTER_STRUCTURE,
  STARTER_TESTS,
  STARTER_TOKEN_REQUEST,
  STARTER_TOKEN_RESPONSE,
  STARTER_TROUBLESHOOTING,
  STARTER_VERCEL,
  STARTER_VERIFY,
} from '../data/starter';
import { videoBySection } from '../data/videos';

const STARTER_ENV_LOCAL = `# .env.local — complete working example for local development
NEXT_PUBLIC_BELFRY_DOMAIN=valleyofthecommons.com
NEXT_PUBLIC_APP_URL=http://localhost:3000
BELFRY_CLIENT_ID=openbelfry-nextjs-starter
BELFRY_API_URL=
SESSION_SECRET=<paste the 64-hex output of: openssl rand -hex 32>
NEXT_PUBLIC_BELFRY_DEMO_MODE=true

# Production: NEXT_PUBLIC_APP_URL=https://your-app.example (no trailing slash),
# SESSION_SECRET must be a 32+ char random value, NEXT_PUBLIC_BELFRY_DEMO_MODE=false.
# The approved app URI is <NEXT_PUBLIC_APP_URL>/api/auth/callback.`;

const STARTER_PKCE_TS = `// src/lib/belfry-auth.ts — exact PKCE, discovery and token code (Node 20+)
import { createHash, randomBytes } from "node:crypto";

/** 32 random bytes -> 43 base64url chars (RFC 7636 allows 43-128). */
export function generateCodeVerifier(): string {
  return randomBytes(32).toString("base64url");
}

/** S256 code_challenge = BASE64URL(SHA256(ASCII(verifier))). */
export function generateCodeChallenge(verifier: string): string {
  return createHash("sha256").update(verifier, "ascii").digest("base64url");
}

/** Unguessable OAuth state (24 random bytes -> 32 base64url chars). */
export function generateState(): string {
  return randomBytes(24).toString("base64url");
}

export function buildAuthorizeUrl(
  discovery: { sign_in?: { connect?: { authorize?: string } } },
  params: {
    clientId: string;
    redirectUri: string;
    state: string;
    codeChallenge: string;
    prompt?: "none";
  },
): string {
  const base =
    discovery.sign_in?.connect?.authorize ?? "https://belfry.<domain>/connect/authorize";
  const url = new URL(base);
  url.searchParams.set("client_id", params.clientId);
  url.searchParams.set("redirect_uri", params.redirectUri);
  url.searchParams.set("state", params.state);
  url.searchParams.set("code_challenge", params.codeChallenge);
  url.searchParams.set("code_challenge_method", "S256");
  if (params.prompt) url.searchParams.set("prompt", params.prompt);
  return url.toString();
}

export async function exchangeAuthorizationCode(
  tokenEndpoint: string,
  params: { code: string; clientId: string; redirectUri: string; codeVerifier: string },
): Promise<{ bunker_url: string; token_type: "bunker"; pubkey: string; npub: string }> {
  const response = await fetch(tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      grant_type: "authorization_code",
      code: params.code,
      client_id: params.clientId,
      redirect_uri: params.redirectUri,
      code_verifier: params.codeVerifier,
    }),
    cache: "no-store",
    signal: AbortSignal.timeout(4_000),
  });
  const body = await response.json();
  if (!response.ok) {
    throw new Error(typeof body?.error === "string" ? body.error : \`http_\${response.status}\`);
  }
  return body;
}`;

const STARTER_LOGIN_ROUTE = `// src/app/api/auth/login/route.ts (verified)
import { NextRequest, NextResponse } from "next/server";

import {
  buildAuthorizeUrl,
  discoverBelfry,
  generateCodeChallenge,
  generateCodeVerifier,
  generateState,
} from "@/lib/belfry-auth";
import {
  getBelfryDomain,
  getCallbackUrl,
  getClientId,
  isSecureAppUrl,
} from "@/lib/config";
import {
  OAUTH_TX_COOKIE_NAME,
  oauthTransactionCookieOptions,
  sealOAuthTransaction,
} from "@/lib/session";

export const dynamic = "force-dynamic";

function failureRedirect(request: NextRequest, code: string): NextResponse {
  const url = new URL("/", request.nextUrl.origin);
  url.searchParams.set("error", code);
  const response = NextResponse.redirect(url, 302);
  response.headers.set("Cache-Control", "no-store");
  return response;
}

export async function GET(request: NextRequest) {
  let domain: string;
  let callbackUrl: string;
  let clientId: string;
  let secure: boolean;

  try {
    domain = getBelfryDomain();
    callbackUrl = getCallbackUrl();
    clientId = getClientId();
    secure = isSecureAppUrl();
  } catch {
    return failureRedirect(request, "config_error");
  }

  // Discovery failures fall back to the protocol defaults and do not block sign-in.
  const discovery = await discoverBelfry(domain);

  const state = generateState();
  const codeVerifier = generateCodeVerifier();
  const codeChallenge = generateCodeChallenge(codeVerifier);

  let authorizeUrl: string;
  let transactionToken: string;
  try {
    authorizeUrl = buildAuthorizeUrl(discovery, {
      clientId,
      redirectUri: callbackUrl,
      state,
      codeChallenge,
    });
    transactionToken = sealOAuthTransaction({
      state,
      codeVerifier,
      redirectUri: callbackUrl,
      domain,
    });
  } catch {
    return failureRedirect(request, "config_error");
  }

  const response = NextResponse.redirect(authorizeUrl, 302);
  response.cookies.set(
    OAUTH_TX_COOKIE_NAME,
    transactionToken,
    oauthTransactionCookieOptions(secure),
  );
  response.headers.set("Cache-Control", "no-store");
  return response;
}`;

const STARTER_CALLBACK_ROUTE = `// src/app/api/auth/callback/route.ts (verified)
import { NextRequest, NextResponse } from "next/server";

import { sanitizeErrorCode } from "@/lib/auth-errors";
import {
  BelfryAuthError,
  compactDiscovery,
  discoverBelfry,
  exchangeAuthorizationCode,
} from "@/lib/belfry-auth";
import {
  getBelfryApiUrlOverride,
  getClientId,
  isSecureAppUrl,
} from "@/lib/config";
import {
  OAUTH_TX_COOKIE_NAME,
  SESSION_COOKIE_NAME,
  clearCookieOptions,
  safeEqualString,
  sealSession,
  sessionCookieOptions,
  unsealOAuthTransaction,
} from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const secure = isSecureAppUrl();
  const params = request.nextUrl.searchParams;

  const clearTransaction = (response: NextResponse): NextResponse => {
    response.cookies.set(OAUTH_TX_COOKIE_NAME, "", clearCookieOptions(secure));
    response.headers.set("Cache-Control", "no-store");
    return response;
  };

  const fail = (code: string): NextResponse => {
    const url = new URL("/", request.nextUrl.origin);
    url.searchParams.set("error", code);
    return clearTransaction(NextResponse.redirect(url, 303));
  };

  // Belfry may return ?error=login_required (or another code) instead of ?code=.
  const returnedError = params.get("error");
  if (returnedError !== null) {
    return fail(sanitizeErrorCode(returnedError) ?? "access_denied");
  }

  const transaction = unsealOAuthTransaction(
    request.cookies.get(OAUTH_TX_COOKIE_NAME)?.value,
  );
  if (!transaction) {
    return fail("missing_transaction");
  }

  const code = params.get("code")?.trim() ?? "";
  const state = params.get("state")?.trim() ?? "";
  if (!code || !state) {
    return fail("invalid_request");
  }
  if (!safeEqualString(state, transaction.state)) {
    return fail("invalid_state");
  }

  let discovery;
  try {
    discovery = await discoverBelfry(transaction.domain);
  } catch {
    return fail("config_error");
  }

  let token;
  try {
    token = await exchangeAuthorizationCode(discovery, {
      code,
      clientId: getClientId(),
      redirectUri: transaction.redirectUri,
      codeVerifier: transaction.codeVerifier,
    });
  } catch (error) {
    const code =
      error instanceof BelfryAuthError
        ? (sanitizeErrorCode(error.code) ?? "token_exchange_failed")
        : "token_exchange_failed";
    return fail(code);
  }

  let sealedSession: string;
  try {
    sealedSession = sealSession({
      mode: "belfry",
      pubkey: token.pubkey,
      npub: token.npub,
      bunkerUrl: token.bunker_url,
      nip05: null,
      member: false,
      steward: false,
      email: null,
      passes: [],
      profile: {},
      discovery: compactDiscovery(discovery, {
        apiBaseOverride: getBelfryApiUrlOverride(),
      }),
    });
  } catch {
    return fail("config_error");
  }

  const response = clearTransaction(
    NextResponse.redirect(new URL("/dashboard", request.nextUrl.origin), 303),
  );
  response.cookies.set(
    SESSION_COOKIE_NAME,
    sealedSession,
    sessionCookieOptions(secure),
  );
  return response;
}`;

const STARTER_EXPORT_ROUTE = `// src/app/api/belfry/export/route.ts (verified route path)
// If you prefer the shorter /api/export path, add src/app/api/export/route.ts:
//   export { GET } from "../belfry/export/route";
import { NextRequest, NextResponse } from "next/server";

import { getActiveSession } from "@/lib/active-session";
import {
  buildExportFilename,
  flattenSessionForExport,
  isExportDataset,
  isExportFormat,
  pickExportFields,
  resolveSelectedFields,
  toCsv,
  toJson,
} from "@/lib/export";

export const dynamic = "force-dynamic";

const NO_STORE = { "Cache-Control": "no-store" };

function errorJson(status: number, error: string, message: string): NextResponse {
  return NextResponse.json({ error, message }, { status, headers: NO_STORE });
}

export async function GET(request: NextRequest) {
  const session = getActiveSession(request.cookies);
  if (!session) {
    return errorJson(401, "unauthenticated", "Sign in with Belfry to export your data.");
  }

  const params = request.nextUrl.searchParams;

  const format = params.get("format") ?? "csv";
  if (!isExportFormat(format)) {
    return errorJson(400, "invalid_format", "format must be either csv or json.");
  }

  const dataset = params.get("dataset") ?? "all";
  if (!isExportDataset(dataset)) {
    return errorJson(
      400,
      "invalid_dataset",
      "dataset must be one of: passes, profile, all.",
    );
  }

  let fields: string[];
  if (params.has("fields")) {
    const rawFields = params.get("fields") ?? "";
    fields = resolveSelectedFields(dataset, rawFields.split(","));
    if (fields.length === 0) {
      return errorJson(
        400,
        "invalid_fields",
        \`fields must include at least one column from the "\${dataset}" dataset.\`,
      );
    }
  } else {
    fields = resolveSelectedFields(dataset);
  }

  const rows = flattenSessionForExport(session, dataset);
  const projected = pickExportFields(rows, fields);
  const filename = buildExportFilename(dataset, format);

  const body =
    format === "csv" ? toCsv(projected, fields) : \`\${toJson(projected, true)}\\n\`;
  const contentType =
    format === "csv" ? "text/csv; charset=utf-8" : "application/json; charset=utf-8";

  return new NextResponse(body, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Content-Disposition": \`attachment; filename="\${filename}"\`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}`;

const STARTER_EXPORT_LIB = `// src/lib/export.ts — RFC 4180 CSV + JSON implementation (verified)
import type { BelfryPass, BelfrySession, ExportDataset, ExportRow } from "./types";

/** RFC 4180: null/undefined -> empty; objects/arrays -> compact JSON;
 *  fields with comma, quote, CR or LF are quoted and inner quotes doubled. */
export function escapeCsvCell(value: unknown): string {
  if (value === null || value === undefined) return "";
  let text: string;
  if (typeof value === "string") text = value;
  else if (value instanceof Date) text = value.toISOString();
  else if (typeof value === "object") text = JSON.stringify(value) ?? "";
  else text = String(value);
  if (/[",\\r\\n]/.test(text)) return \`"\${text.replace(/"/g, '""')}"\`;
  return text;
}

/** RFC 4180 CSV: header row, CRLF records, trailing CRLF. */
export function toCsv(
  rows: ExportRow[],
  columns?: Array<string | { key: string; header?: string }>,
): string {
  const resolved = (columns ?? []).map((column) =>
    typeof column === "string"
      ? { key: column, header: column }
      : { key: column.key, header: column.header ?? column.key },
  );
  const cols =
    resolved.length > 0
      ? resolved
      : Array.from(new Set(rows.flatMap((row) => Object.keys(row)))).map((key) => ({
          key,
          header: key,
        }));
  if (cols.length === 0) return "";
  const lines = [cols.map((c) => escapeCsvCell(c.header)).join(",")];
  for (const row of rows) {
    lines.push(cols.map((c) => escapeCsvCell(row[c.key])).join(","));
  }
  return \`\${lines.join("\\r\\n")}\\r\\n\`;
}

/** Pretty-print JSON with two spaces (the route appends a trailing newline). */
export function toJson(data: unknown, pretty = true): string {
  const json = pretty ? JSON.stringify(data, null, 2) : JSON.stringify(data);
  return json ?? "null";
}

export function buildExportFilename(
  dataset: ExportDataset,
  format: "csv" | "json",
  now: Date = new Date(),
): string {
  const stamp = now.toISOString().replace(/[-:]/g, "").replace(/\\.\\d{3}Z$/, "Z");
  return \`belfry-\${dataset}-\${stamp}.\${format}\`;
}

export function flattenSessionForExport(
  session: BelfrySession,
  dataset: ExportDataset,
): ExportRow[] {
  const profileRow: ExportRow = {
    pubkey: session.pubkey,
    npub: session.npub,
    nip05: session.nip05 ?? null,
    email: session.email ?? null,
    auth_mode: session.mode,
    member: session.member,
    steward: session.steward,
    name: session.profile?.name ?? null,
    display_name: session.profile?.displayName ?? null,
    about: session.profile?.about ?? null,
    picture: session.profile?.picture ?? null,
    website: session.profile?.website ?? null,
    pass_count: session.passes.length,
    active_pass: session.passes.some(
      (p) => typeof p.state === "string" && p.state.trim().toLowerCase() === "active",
    ),
  };
  const passFields = (pass: BelfryPass): ExportRow => ({
    id: pass.id,
    state: pass.state,
    tier: pass.tier ?? null,
    date_start: pass.date_start ?? null,
    date_end: pass.date_end ?? null,
    payment: pass.payment ?? null,
    tokens: pass.tokens ?? 0,
  });
  if (dataset === "passes") return session.passes.map(passFields);
  if (dataset === "profile") return [profileRow];
  const base: ExportRow = {
    pubkey: profileRow.pubkey,
    npub: profileRow.npub,
    nip05: profileRow.nip05,
    email: profileRow.email,
    auth_mode: profileRow.auth_mode,
    member: profileRow.member,
    steward: profileRow.steward,
    name: profileRow.name,
    display_name: profileRow.display_name,
    about: profileRow.about,
    picture: profileRow.picture,
    website: profileRow.website,
    pass_count: profileRow.pass_count,
  };
  if (session.passes.length === 0) {
    return [
      {
        ...base,
        pass_id: null, pass_state: null, pass_tier: null,
        pass_date_start: null, pass_date_end: null,
        pass_payment: null, pass_tokens: null, pass_active: false,
      },
    ];
  }
  return session.passes.map((pass) => ({
    ...base,
    pass_id: pass.id,
    pass_state: pass.state,
    pass_tier: pass.tier ?? null,
    pass_date_start: pass.date_start ?? null,
    pass_date_end: pass.date_end ?? null,
    pass_payment: pass.payment ?? null,
    pass_tokens: pass.tokens ?? 0,
    pass_active: typeof pass.state === "string" && pass.state.trim().toLowerCase() === "active",
  }));
  // Note: bunkerUrl is deliberately never included in any export dataset.
}`;

export function NextjsStarter() {
  const video = videoBySection('sign-in');
  return (
    <div className="section">
      <PageHeader
        num="04"
        kicker="Next.js Starter & Data Export"
        title="Sign in with Belfry in five minutes."
        lead={
          <>
            A clean, production-quality <strong>Next.js 15 (App Router, TypeScript)</strong> starter for
            Sign in with Belfry and one-click CSV/JSON data export. It implements Belfry’s real OAuth 2.0
            Authorization Code + PKCE (S256) flow, keeps the session in a signed HttpOnly cookie, and
            ships a developer-focused dashboard.
          </>
        }
        pills={
          <>
            <Pill tone="lime">3 runtime deps</Pill>
            <Pill tone="neutral">84 automated tests</Pill>
            <Pill tone="neutral">No auth SDK</Pill>
            <Pill tone="orange">Signed HttpOnly session</Pill>
          </>
        }
      />

      <VideoWalkthrough
        title={video.title}
        subtitle={video.subtitle}
        duration={video.duration}
        src={video.src}
        chapters={video.chapters}
        sectionHref="#sign-in"
        sectionLabel="Full OAuth + NIP-46 specification"
      />
      <Callout type="info" title="Video 1 also anchors the Sign in with Belfry specification">
        <p>
          The same walkthrough is embedded at the top of{' '}
          <a href="#sign-in">Sign in with Belfry</a> ({video.filename}, {video.duration}), together with
          the complete <code>prompt=none</code> 403, admin approval (kinds 8550/8551/8552) and fixed
          port 43123 troubleshooting callouts.
        </p>
      </Callout>

      <ul className="check-list">
        {STARTER_FACTS.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>

      <h2 id="nextjs-start">Quick start (5 minutes)</h2>
      <p>
        Prerequisites: Node.js 20.9+ (Node 20 LTS, 22 LTS, or 24+; tested on Node 25) and npm.
      </p>
      <CodeBlock code={STARTER_QUICKSTART} lang="bash" title="Clone, configure and run" />
      <p>
        Open <code>http://localhost:3000</code>. Click <strong>Try Demo Session</strong> to explore the
        dashboard and export flow immediately with realistic local data, or click{' '}
        <strong>Sign in with Belfry</strong> to start the real flow against{' '}
        <code>valleyofthecommons.com</code>. The first sign-in from an unapproved app creates an admin
        approval request. The demo button appears only when <code>NEXT_PUBLIC_BELFRY_DEMO_MODE=true</code>.
      </p>
      <h3 id="nextjs-verify">Verify everything locally</h3>
      <CodeBlock code={STARTER_VERIFY} lang="bash" title="Checks" />

      <h2 id="nextjs-env">Environment variables</h2>
      <p>
        Copy <code>.env.example</code> to <code>.env.local</code> and adjust:
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Variable</th>
              <th>Default in .env.example</th>
              <th>Required</th>
              <th>Purpose</th>
            </tr>
          </thead>
          <tbody>
            {STARTER_ENV.map((v) => (
              <tr key={v.name}>
                <td><code>{v.name}</code></td>
                <td><code>{v.default}</code></td>
                <td>
                  <Pill tone={v.required === 'Yes' ? 'lime' : 'neutral'}>{v.required}</Pill>
                </td>
                <td>{v.purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="check-list">
        {STARTER_ENV_NOTES.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <h3 id="nextjs-env-local">Full .env.local example</h3>
      <CodeBlock code={STARTER_ENV_LOCAL} lang="dotenv" title=".env.local (working local values)" />
      <CodeBlock
        code={`# Public Belfry community domain used for discovery (https://<domain>/.well-known/belfry.json)
NEXT_PUBLIC_BELFRY_DOMAIN=valleyofthecommons.com

# Public origin of this app. Must match the redirect_uri registered with Belfry.
NEXT_PUBLIC_APP_URL=http://localhost:3000

# OAuth client identifier sent to Belfry's /connect/authorize and /connect/token endpoints.
BELFRY_CLIENT_ID=openbelfry-nextjs-starter

# Optional API base override. Leave empty to use api.base from belfry.json
# (fallback: https://belfry.<domain>/api/v1).
BELFRY_API_URL=

# Generate with: openssl rand -hex 32
SESSION_SECRET=replace-with-32-byte-random-hex

# Enables the "Try Demo Session" button and POST /api/auth/demo.
# Set to false in production unless you intentionally want demo access.
NEXT_PUBLIC_BELFRY_DEMO_MODE=true`}
        lang="dotenv"
        title=".env.example (verified)"
      />

      <h2 id="nextjs-flow">How Sign in with Belfry works in the starter</h2>
      <p>
        The protocol below was verified against Belfry’s onboarding service (<code>connect.py</code>,{' '}
        <code>discovery.py</code>, and <code>apps.py</code>).
      </p>

      <h3 id="nextjs-discovery">1. Discovery</h3>
      <p>
        <code>discoverBelfry(domain)</code> requests <code>GET https://&lt;domain&gt;/.well-known/belfry.json</code>{' '}
        with <code>Accept: application/json</code>. The document advertises <code>name</code>,{' '}
        <code>api</code>, <code>relays</code>, and <code>sign_in.connect.{'{authorize, token, logout}'}</code>.
        If discovery fails, returns a non-2xx status, or returns invalid JSON, the starter falls back to:
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Endpoint</th>
              <th>Fallback</th>
            </tr>
          </thead>
          <tbody>
            <tr><td>Authorize</td><td><code>https://belfry.&lt;domain&gt;/connect/authorize</code></td></tr>
            <tr><td>Token</td><td><code>https://belfry.&lt;domain&gt;/connect/token</code></td></tr>
            <tr><td>Logout</td><td><code>https://belfry.&lt;domain&gt;/connect/logout</code></td></tr>
            <tr><td>API base</td><td><code>https://belfry.&lt;domain&gt;/api/v1</code></td></tr>
          </tbody>
        </table>
      </div>
      <p>
        Live values override fallbacks field by field. Only the fields needed after sign-in are stored in
        the session cookie (<code>compactDiscovery</code>) so the cookie stays well below the 4 KB browser
        limit.
      </p>

      <h3 id="nextjs-authorize">2. Authorize redirect (PKCE S256)</h3>
      <p>
        <code>GET /api/auth/login</code> generates a 43-character PKCE <code>code_verifier</code> (
        <code>generateCodeVerifier</code>), its <code>code_challenge = BASE64URL(SHA256(verifier))</code>{' '}
        (<code>generateCodeChallenge</code>), and a random <code>state</code> (
        <code>generateState</code>). It seals <code>{'{ state, codeVerifier, redirectUri, domain }'}</code>{' '}
        into the signed HttpOnly cookie <code>belfry_oauth_tx</code> (10-minute TTL,{' '}
        <code>SameSite=Lax</code>), then redirects the browser to:
      </p>
      <CodeBlock code={STARTER_AUTHORIZE_REQUEST} lang="http" title="Authorize redirect" />
      <p>
        There is no client secret. At <code>belfry.&lt;domain&gt;</code> the member signs in with an
        e-mail code or passkey.
      </p>

      <h3 id="nextjs-callback">3. Callback and token exchange</h3>
      <p>
        Belfry redirects back to <code>GET /api/auth/callback?code=...&amp;state=...</code>, or with{' '}
        <code>?error=login_required</code> (for example after a silent <code>prompt=none</code> attempt).
        The callback rejects unexpected error codes, missing/expired transaction cookies, missing
        parameters, or a state mismatch (errors redirect to <code>/?error=&lt;code&gt;</code> and clear
        the transaction cookie), runs discovery again, and posts JSON to the token endpoint:
      </p>
      <CodeBlock code={STARTER_TOKEN_REQUEST} lang="http" title="Token exchange" />
      <CodeBlock code={STARTER_TOKEN_RESPONSE} lang="json" title="Token response" />
      <p>
        It then seals a session cookie and redirects to <code>/dashboard</code> with <code>303</code>.
        Token-endpoint failures return <code>{'{ "error": "<code>" }'}</code> with a 4xx status; the
        callback maps those (for example <code>app_not_approved</code>, <code>invalid_grant</code>,{' '}
        <code>own_key</code>, <code>key_taken</code>) to safe <code>/?error=&lt;code&gt;</code> redirects
        and never reflects raw upstream text.
      </p>

      <h3 id="nextjs-session">4. Signed session cookie</h3>
      <CodeBlock code={STARTER_SESSION_FORMAT} lang="text" title="belfry_session token" />
      <ul className="check-list">
        {STARTER_SESSION_FACTS.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <Callout type="warn" title="Signed, not encrypted">
        <p>{STARTER_SESSION_WARNING}</p>
      </Callout>

      <h3 id="nextjs-logout">5. Sign out</h3>
      <CodeBlock code={STARTER_LOGOUT} lang="http" title="Logout routes" />

      <h2 id="nextjs-approval">Admin approval (8550 / 8551)</h2>
      <p>
        Localhost callbacks are first-class in Belfry’s app identity (<code>apps.app_uri</code>): the
        callback is normalized to a URI without query or fragment, and <code>http://</code> is allowed
        only for <code>localhost</code> and <code>127.0.0.1</code>. Other apps must use{' '}
        <code>https://</code>. Private IPs and arbitrary custom schemes are not accepted.
      </p>
      <ol className="steps compact">
        <li>
          <div className="step-title">Kind 8550 — approval request</div>
          <p>
            When a member tries to sign in to an app nobody has approved, Belfry records a request event
            on the community relay and the sign-in page shows a pending state.
          </p>
        </li>
        <li>
          <div className="step-title">Kind 8551 — approval</div>
          <p>
            A Belfry admin approves the app from <code>https://belfry.&lt;domain&gt;/apps</code> (or adds
            it there directly). Withdrawals use kind 8552.
          </p>
        </li>
        <li>
          <div className="step-title">Next sign-in succeeds</div>
          <p>
            Once approved, <code>/connect/authorize</code> issues a code and redirects to{' '}
            <code>http://localhost:3000/api/auth/callback?code=...&amp;state=...</code>.
          </p>
        </li>
      </ol>
      <Callout type="info" title="CORS and server-side calls">
        <p>
          The browser only talks to this app’s same-origin <code>/api/*</code> routes. Discovery and the
          token exchange run server-side inside Next.js Route Handlers.{' '}
          <code>/api/belfry/me</code> and <code>/api/belfry/export</code> read the signed session cookie
          server-side and never call Belfry from the browser. Keep new Belfry calls in Route Handlers or
          Server Components; do not add broad CORS rules to work around Belfry’s API CORS policy.
        </p>
      </Callout>

      <h2 id="nextjs-me">Member and pass data</h2>
      <CodeBlock code={STARTER_ME_SAMPLE} lang="json" title="GET /api/v1/me (NIP-98)" />
      <p>
        <code>BelfryPass</code>, <code>BelfryMe</code>, and the session fields in{' '}
        <code>src/lib/types.ts</code> mirror this shape.
      </p>
      <Callout type="info" title="Real sessions start empty without NIP-46">
        <p>{STARTER_ME_NOTE}</p>
      </Callout>
      <p>
        <code>resolveNip05(identifier)</code> is included in <code>src/lib/belfry-auth.ts</code> for
        verifying <code>name@domain</code> through{' '}
        <code>https://&lt;domain&gt;/.well-known/nostr.json?name=&lt;name&gt;</code>. It returns the
        lowercase hex pubkey or <code>null</code>.
      </p>

      <h2 id="nextjs-routes">API routes</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Route</th>
              <th>Method</th>
              <th>Auth</th>
              <th>Behavior</th>
            </tr>
          </thead>
          <tbody>
            {STARTER_ROUTES.map((r) => (
              <tr key={`${r.route}-${r.method}`}>
                <td><code>{r.route}</code></td>
                <td>
                  <Pill tone={r.method === 'GET' ? 'lime' : 'orange'}>{r.method}</Pill>
                </td>
                <td>{r.auth}</td>
                <td>{r.behavior}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        All API responses send <code>Cache-Control: no-store</code>. Demo sessions are invalidated
        automatically when demo mode is turned off.
      </p>

      <h3 id="nextjs-export">Export endpoint</h3>
      <CodeBlock code={EXPORT_REQUEST} lang="http" title="GET /api/belfry/export" />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Parameter</th>
              <th>Default</th>
              <th>Values</th>
            </tr>
          </thead>
          <tbody>
            {EXPORT_PARAMS.map((p) => (
              <tr key={p.param}>
                <td><code>{p.param}</code></td>
                <td><code>{p.def}</code></td>
                <td>{p.values}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h4>Responses</h4>
      <ul className="check-list">
        {EXPORT_RESPONSES.map((r) => (
          <li key={r}>
            <code>{r}</code>
          </li>
        ))}
      </ul>

      <h3 id="nextjs-datasets">Datasets and export customization</h3>
      <p>
        All export logic lives in <code>src/lib/export.ts</code> and is shared by the dashboard preview
        and the download route, so what the browser previews is byte-for-byte what gets downloaded (apart
        from the JSON trailing newline added by the route).
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Dataset</th>
              <th>Rows</th>
              <th>Columns</th>
            </tr>
          </thead>
          <tbody>
            {EXPORT_DATASETS.map((d) => (
              <tr key={d.name}>
                <td><code>{d.name}</code></td>
                <td>{d.rows}</td>
                <td><code className="cell-code">{d.columns}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h4>Export rules</h4>
      <ul className="check-list">
        {EXPORT_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <div className="two-col">
        <div className="panel">
          <h3 id="nextjs-field-extend">Add or change a field</h3>
          <ol className="number-list">
            {STARTER_EXTEND_FIELD.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div className="panel">
          <h3 id="nextjs-dataset-add">Add a dataset</h3>
          <ol className="number-list">
            {STARTER_ADD_DATASET.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

      <h2 id="nextjs-code">Route handlers &amp; export implementation code</h2>
      <p>
        These are the actual App Router route handlers and library functions from{' '}
        <code>openbelfry-nextjs-starter/src/</code>. The verified export path is{' '}
        <code>/api/belfry/export</code>; the snippet notes the one-line re-export if you want to mount
        the same handler at <code>/api/export</code>.
      </p>
      <h3 id="nextjs-pkce-code">PKCE, authorize URL and token exchange</h3>
      <CodeBlock code={STARTER_PKCE_TS} lang="ts" title="src/lib/belfry-auth.ts (core functions)" />
      <h3 id="nextjs-login-code">App Router handler: GET /api/auth/login</h3>
      <CodeBlock code={STARTER_LOGIN_ROUTE} lang="ts" title="src/app/api/auth/login/route.ts" />
      <h3 id="nextjs-callback-code">App Router handler: GET /api/auth/callback</h3>
      <CodeBlock code={STARTER_CALLBACK_ROUTE} lang="ts" title="src/app/api/auth/callback/route.ts" />
      <h3 id="nextjs-export-code">App Router handler: GET /api/belfry/export (alias /api/export)</h3>
      <CodeBlock
        code={STARTER_EXPORT_ROUTE}
        lang="ts"
        title="src/app/api/belfry/export/route.ts"
      />
      <h3 id="nextjs-export-lib-code">RFC 4180 CSV + JSON export implementation</h3>
      <CodeBlock code={STARTER_EXPORT_LIB} lang="ts" title="src/lib/export.ts (CSV/JSON + flattening)" />

      <h2 id="nextjs-structure">Project structure</h2>
      <CodeBlock code={STARTER_STRUCTURE} lang="text" title="openbelfry-nextjs-starter/" />

      <h2 id="nextjs-tests">Testing</h2>
      <CodeBlock code="npm test" lang="bash" title="Vitest (84 tests)" />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>File</th>
              <th>Covers</th>
            </tr>
          </thead>
          <tbody>
            {STARTER_TESTS.map((t) => (
              <tr key={t.file}>
                <td><code>{t.file}</code></td>
                <td>{t.covers}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        <code>npm run lint</code> uses ESLint 9 with <code>next/core-web-vitals</code> and{' '}
        <code>next/typescript</code>. <code>npm run build</code> runs Next’s type check and lint step as
        well.
      </p>

      <h2 id="nextjs-deploy">Deployment</h2>
      <h3 id="nextjs-vercel">Vercel</h3>
      <ol className="number-list">
        {STARTER_VERCEL.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <h3 id="nextjs-docker">Docker</h3>
      <p>
        The included <code>Dockerfile</code> builds the app on <code>node:22-alpine</code>, installs
        production dependencies only in the runtime stage, and runs <code>next start</code> as a non-root
        user.
      </p>
      <CodeBlock code={STARTER_DOCKER} lang="bash" title="Build and run" />
      <ul className="check-list">
        {STARTER_DOCKER_NOTES.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>
      <h3 id="nextjs-checklist">Production checklist</h3>
      <ul className="todo-checklist">
        {STARTER_CHECKLIST.map((item) => (
          <li key={item}>
            <span className="todo-box" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 id="nextjs-troubleshooting">Troubleshooting</h2>
      <Callout type="warn" title="Dedicated callouts live in the Sign in with Belfry guide">
        <p>
          For the three protocol-level failures — <code>prompt=none</code> returning HTTP 403 before
          approval (<code>connect.py:594</code>), admin approval with kinds 8550/8551/8552 at{' '}
          <code>belfry.&lt;domain&gt;/apps</code>, and why the fixed callback port 43123 avoids
          re-approval — see the <a href="#sign-in-troubleshooting">troubleshooting callouts</a>.
        </p>
      </Callout>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Symptom</th>
              <th>Cause and fix</th>
            </tr>
          </thead>
          <tbody>
            {STARTER_TROUBLESHOOTING.map((row) => (
              <tr key={row.symptom}>
                <td>{row.symptom}</td>
                <td>{row.fix}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
