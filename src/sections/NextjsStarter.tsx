import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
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

export function NextjsStarter() {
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
      <h3>Verify everything locally</h3>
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

      <h3>1. Discovery</h3>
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

      <h3>2. Authorize redirect (PKCE S256)</h3>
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

      <h3>3. Callback and token exchange</h3>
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

      <h3>4. Signed session cookie</h3>
      <CodeBlock code={STARTER_SESSION_FORMAT} lang="text" title="belfry_session token" />
      <ul className="check-list">
        {STARTER_SESSION_FACTS.map((fact) => (
          <li key={fact}>{fact}</li>
        ))}
      </ul>
      <Callout type="warn" title="Signed, not encrypted">
        <p>{STARTER_SESSION_WARNING}</p>
      </Callout>

      <h3>5. Sign out</h3>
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

      <h3>Datasets and export customization</h3>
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
          <h3>Add or change a field</h3>
          <ol className="number-list">
            {STARTER_EXTEND_FIELD.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
        <div className="panel">
          <h3>Add a dataset</h3>
          <ol className="number-list">
            {STARTER_ADD_DATASET.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </div>
      </div>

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
      <h3>Vercel</h3>
      <ol className="number-list">
        {STARTER_VERCEL.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
      <h3>Docker</h3>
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
      <h3>Production checklist</h3>
      <ul className="todo-checklist">
        {STARTER_CHECKLIST.map((item) => (
          <li key={item}>
            <span className="todo-box" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 id="nextjs-troubleshooting">Troubleshooting</h2>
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
