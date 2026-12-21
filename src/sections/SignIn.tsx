import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { SESSION_ERRORS, SESSION_HTTP_FLOW } from '../data/api';

const DISCOVERY_SNIPPET = `GET https://<domain>/.well-known/belfry.json

{
  "sign_in": {
    "connect": {
      "authorize": "https://belfry.<domain>/connect/authorize",
      "token": "https://belfry.<domain>/connect/token",
      "logout": "https://belfry.<domain>/connect/logout"
    },
    "sessions": {
      "pubkey": "<belfry key, hex>",
      "npub": "npub1…",
      "relays": ["wss://bunker.<domain>"],
      "api": "https://belfry.<domain>/api/v1/session"
    }
  }
}`;

const AUTHORIZE_REQUEST = `GET https://belfry.<domain>/connect/authorize?client_id=<your app>&redirect_uri=<your page>
    &state=<random>&code_challenge=<S256 of verifier>&code_challenge_method=S256[&prompt=none]`;

const TOKEN_REQUEST = `POST https://belfry.<domain>/connect/token
Content-Type: application/json

{
  "grant_type": "authorization_code",
  "code": "<code>",
  "client_id": "<your app>",
  "redirect_uri": "<your page>",
  "code_verifier": "<verifier>"
}`;

const TOKEN_RESPONSE = `{
  "bunker_url": "bunker://…",
  "pubkey": "<the person's key>",
  "npub": "npub1…",
  "token_type": "bunker"
}`;

const OAUTH_TOKEN_RESPONSE = `{
  "access_token": "…",
  "refresh_token": "…",
  "token_type": "Bearer",
  "expires_in": 3600,
  "pubkey": "<member key>",
  "scope": "policy:belfry-event",
  "bunker_url": "bunker://…"
}`;

const NIP46_CONNECT = `import { BunkerSigner, parseBunkerInput } from "nostr-tools/nip46";

// sessionSecret is this app's fresh session / client key (never the member's key)
const bunker = parseBunkerInput(bunkerUrl);
const signer = BunkerSigner.fromBunker(sessionSecret, bunker);
await signer.connect();

const pubkey = await signer.get_public_key();
// signer.sign_event(template) signs with the member's key`;

const DM_REQUEST = `# From the fresh session key, send the belfry's key a NIP-17 DM on sign_in.sessions.relays:
# kind 14 private message, sealed (kind 13) and gift-wrapped (kind 1059) — nip17.wrapEvent in nostr-tools.

{"nip05": "xavier@belfry.sh", "app": "https://your.app/"}

# The belfry answers with gift wraps to the session key:
["belfry", "code_sent"]      # "A code is on its way to x•••@example.org…"
# Send the 6-digit code back in the same conversation (a message with the six digits):
["belfry", "open"], ["nip05", "xavier@belfry.sh"], ["bunker", "bunker://…"]`;

const APPROVAL_EVENTS = [
  {
    kind: '8550',
    label: 'Approval request',
    detail:
      'Signed by the member when they try to sign in to an app nobody has approved. Tags: ["r", <app address>], ["client", <name>], ["p", <belfry key>].',
  },
  {
    kind: '8551',
    label: 'Approval',
    detail:
      'Signed by an admin at belfry.<domain>/apps (or added there directly). Once approved, /connect/authorize issues a code and redirects back.',
  },
  {
    kind: '8552',
    label: 'Withdrawal',
    detail: 'Signed by an admin to withdraw an approval. Everyone can follow events at belfry.<domain>/monitor.',
  },
];

const SUBDOMAIN_ERRORS = [
  { code: 'unknown', detail: 'No such member' },
  { code: 'app_address', detail: 'No https address for your app' },
  { code: 'too_many', detail: 'Too many attempts' },
  { code: 'wrong_code', detail: 'Wrong 6-digit code' },
  { code: 'expired', detail: 'Code expired' },
  { code: 'own_key', detail: 'The member holds their own key: use their own signer' },
  { code: 'app_not_approved', detail: 'After the right code: app not approved yet; a request went to the admins' },
];

const NIP46_METHODS = [
  'connect',
  'get_public_key',
  'sign_event',
  'nip44_encrypt',
  'nip44_decrypt',
  'nip04_encrypt',
  'nip04_decrypt',
  'ping',
  'get_relays',
  'switch_relays (null)',
  'derive_secret (own apps / wallet only)',
];

const HEADLESS_STEPS = [
  'Discover the belfry from the address’s domain: GET https://<domain>/.well-known/belfry.json. Read sign_in.sessions: {pubkey, npub, relays[], api}. /.well-known/nostr.json?name=<name> tells you whether the name exists.',
  'Make a fresh session key pair for this sign-in on this device. Keep its secret where your app keeps secrets (browser storage, phone keychain). It is not the person’s key and is worth nothing without the session the belfry opens for it.',
  'Ask by DM (NIP-17): from the session key send the belfry’s key a gift-wrapped kind 14 message on the relays, with the address and your app’s address as JSON: {"nip05": "xavier@belfry.sh", "app": "https://your.app/"}. Listen on the same relays for gift wraps to your session key.',
  'Answer the code: the belfry replies ["belfry", "code_sent"]; ask the person for the 6-digit code from that mail (10 minutes, five tries) and send it back in the same conversation. The belfry answers ["belfry", "open"], ["nip05", "xavier@belfry.sh"] and ["bunker", "bunker://…"].',
  'Or ask over HTTPS: the same two steps, each request NIP-98 signed with the session key (Authorization: Nostr …, with a payload tag for the body): POST <api> {"nip05", "app", "client?"} → {"state": "code_sent", "to", "nip05"}; POST <api>/verify {"code": "123456"} → {"state": "open", "bunker_url", "npub", "nip05"}. Errors are {"error", "message"} with the codes below.',
  'Use the session: connect to the bunker:// URL with your session key as the NIP-46 client. The URL’s secret binds your session key on first use; nobody else can use it. From then on get_public_key returns the person’s key and sign_event signs with it. Store the bunker URL with the session key; sign out = forget both, and the person can also end the session from their account on the belfry.',
];

const RULES = [
  'Never ask for or handle the person’s own key or a password.',
  'One session key per device and sign-in; don’t reuse it across people.',
  'The members-only relays and Blossom server of the belfry accept events signed by the person’s key (through the session), not by the session key itself.',
  'Never show a name your app gives itself as proof of anything: the belfry shows your address.',
  'An approval covers that exact app URI; approving localhost does not approve production, and vice versa.',
  'Handle error=access_denied / error=login_required without rendering URL text; sign out with /connect/logout and revoke with /connect/revoke.',
];

export function SignIn() {
  return (
    <div className="section">
      <PageHeader
        num="03"
        kicker="Sign in with Belfry"
        title="No password, no member key, one session."
        lead={
          <>
            Every member of a belfry has an address like <code>xavier@belfry.sh</code>: a Nostr NIP-05
            name whose key the belfry’s signer holds for them. Your app never sees that key. The person
            opens a <strong>session</strong> in your app — a NIP-46 connection on which their key signs
            what your app asks it to.
          </>
        }
        pills={
          <>
            <Pill tone="lime">OAuth 2.0 + PKCE S256</Pill>
            <Pill tone="neutral">NIP-46 bunker://</Pill>
            <Pill tone="orange">Admin approval required</Pill>
          </>
        }
      />

      <h2 id="sign-in-paths">Three paths to a session</h2>
      <div className="path-cards">
        <a className="path-card" href="#sign-in-oauth">
          <Pill tone="lime">Web apps</Pill>
          <h3>OAuth 2.0 code + PKCE</h3>
          <p>
            Redirect to <code>belfry.&lt;domain&gt;/connect/authorize</code>, exchange the code at{' '}
            <code>/connect/token</code>, and receive a <code>bunker_url</code> over NIP-46.
          </p>
          <span className="card-link">OAuth steps →</span>
        </a>
        <a className="path-card" href="#sign-in-headless">
          <Pill tone="orange">Bots · agents · native</Pill>
          <h3>Headless sessions</h3>
          <p>
            Ask by NIP-17 DM or NIP-98 signed HTTPS at <code>/api/v1/session</code> and{' '}
            <code>/api/v1/session/verify</code> as <code>name@domain</code>.
          </p>
          <span className="card-link">Headless flow →</span>
        </a>
        <a className="path-card" href="#sign-in-nip46">
          <Pill tone="neutral">Any session</Pill>
          <h3>NIP-46 remote signing</h3>
          <p>
            Connect a fresh client key to the <code>bunker://</code> URL on{' '}
            <code>wss://bunker.&lt;domain&gt;</code> and ask the signer to sign.
          </p>
          <span className="card-link">Use the session →</span>
        </a>
      </div>

      <Callout type="info" title="Discovery first">
        <p>
          Read <code>https://&lt;domain&gt;/.well-known/belfry.json</code> and use the advertised{' '}
          <code>sign_in.connect</code> and <code>sign_in.sessions</code> values; fall back to the
          protocol defaults if discovery fails.
        </p>
      </Callout>
      <CodeBlock code={DISCOVERY_SNIPPET} lang="http" title="Discovery document fields" />

      <h2 id="sign-in-oauth">OAuth 2.0 Authorization Code + PKCE S256</h2>
      <ol className="steps">
        <li>
          <div className="step-title">Generate PKCE and state</div>
          <p>
            <code>code_verifier</code> = base64url(48 random bytes) (64 chars, within RFC 7636’s
            43–128), <code>code_challenge</code> = base64url(SHA-256(ASCII(verifier))), and a random{' '}
            <code>state</code>. PKCE S256 is mandatory (challenge ≥ 43 chars; no <code>plain</code>).
            Persist verifier and state before redirecting.
          </p>
        </li>
        <li>
          <div className="step-title">Redirect to /connect/authorize</div>
          <CodeBlock code={AUTHORIZE_REQUEST} lang="http" title="Authorize request" />
          <p>
            <code>redirect_uri</code> must be exact; its origin is the app address (no query or
            fragment). <code>prompt=none</code> only for silent attempts.
          </p>
        </li>
        <li>
          <div className="step-title">The member signs in</div>
          <p>
            They type their e-mail address and a 6-digit code (10 minutes, five tries), use a passkey, or
            tap “Continue” if their browser is already signed in to <code>belfry.&lt;domain&gt;</code>.
            Admins approve new apps at <code>belfry.&lt;domain&gt;/apps</code>.
          </p>
        </li>
        <li>
          <div className="step-title">Handle the callback</div>
          <p>
            Back at <code>redirect_uri?code=…&amp;state=…</code>, verify <code>state</code>; if{' '}
            <code>error=access_denied</code> stop. A silent <code>prompt=none</code> check returns{' '}
            <code>error=login_required</code> when the app is approved but nobody is signed in. Codes are
            single-use within 300 s (<code>connect.py CODE_SECONDS</code>); flows live 1800 s.
          </p>
        </li>
        <li>
          <div className="step-title">Exchange the code</div>
          <CodeBlock code={TOKEN_REQUEST} lang="http" title="Token request (JSON or form)" />
          <CodeBlock code={TOKEN_RESPONSE} lang="json" title="Connect mode response" />
        </li>
        <li>
          <div className="step-title">Use the session</div>
          <p>
            Connect to <code>bunker_url</code> via NIP-46 on <code>wss://bunker.&lt;domain&gt;</code>{' '}
            with the app’s own fresh client key. Optionally send <code>client_pubkey</code> at exchange
            to bind that key up front. Never expect or store a private key.
          </p>
        </li>
      </ol>

      <h3>Legacy OAuth shape on apps.&lt;domain&gt;</h3>
      <p>
        On <code>SIGNER=belfry</code>, <code>apps.&lt;domain&gt;/api/oauth/*</code> is served by
        onboarding (<code>appsignin.py</code>): <code>GET /api/oauth/authorize</code> redirects 302 to{' '}
        <code>belfry.&lt;domain&gt;/connect/authorize</code> with the query intact;{' '}
        <code>POST /api/oauth/token</code> also returns bearer tokens. Refresh tokens are single-use and
        rotate; a second use ends the grant. Lifetimes: authorization code once within 300 s, access
        token 3600 s, refresh token 30 days, at most 50 grants per sign-in.
      </p>
      <CodeBlock code={OAUTH_TOKEN_RESPONSE} lang="json" title="OAuth mode response (/api/oauth/token)" />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Endpoint</th>
              <th>Method</th>
              <th>Behavior</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>/connect/authorize</code></td>
              <td><Pill tone="lime">GET</Pill></td>
              <td>Sign-in page; requires PKCE S256 <code>code_challenge</code> (≥ 43 chars).</td>
            </tr>
            <tr>
              <td><code>/connect/token</code></td>
              <td><Pill tone="orange">POST</Pill></td>
              <td>
                Exchange code → <code>bunker_url</code>, <code>token_type</code> (<code>bunker</code>),{' '}
                <code>pubkey</code>, <code>npub</code>. Errors: <code>invalid_grant</code>,{' '}
                <code>app_not_approved</code>, <code>own_key</code>, <code>key_taken</code>.
              </td>
            </tr>
            <tr>
              <td><code>/connect/revoke</code></td>
              <td><Pill tone="orange">POST</Pill></td>
              <td>App forgets its bunker URL; answers <code>{'{state: "ok"}'}</code>.</td>
            </tr>
            <tr>
              <td><code>/connect/logout</code></td>
              <td><Pill tone="lime">GET</Pill></td>
              <td>
                Ends the belfry browser session and signer session. Honors{' '}
                <code>return_to</code> only for an approved app.
              </td>
            </tr>
            <tr>
              <td><code>/api/oauth/token</code></td>
              <td><Pill tone="orange">POST</Pill></td>
              <td>
                <code>grant_type=authorization_code|refresh_token</code> → access + refresh tokens,{' '}
                <code>expires_in: 3600</code>, <code>scope: "policy:belfry-event"</code>,{' '}
                <code>bunker_url</code>.
              </td>
            </tr>
            <tr>
              <td><code>/api/nostr</code></td>
              <td><Pill tone="orange">POST</Pill></td>
              <td>
                OAuth-mode RPC with <code>Authorization: Bearer &lt;access_token&gt;</code>, body{' '}
                <code>{'{method, params}'}</code> → <code>{'{result}'}</code>.
              </td>
            </tr>
            <tr>
              <td><code>/api/oauth/revoke</code></td>
              <td><Pill tone="orange">POST</Pill></td>
              <td>
                <code>{'{token}'}</code> (access or refresh) ends the grant and its signer connection.
              </td>
            </tr>
            <tr>
              <td><code>/api/auth/oidc/logout</code></td>
              <td><Pill tone="lime">GET</Pill></td>
              <td>
                303 redirect to <code>belfry.&lt;domain&gt;/connect/logout?return_to=...</code>.
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <h2 id="sign-in-approval">Admin approval at belfry.&lt;domain&gt;/apps</h2>
      <p>
        A belfry opens sessions only for apps its admins approved. An app is known by its{' '}
        <strong>address</strong>: the return address of its sign-in (<code>redirect_uri</code> without
        query or fragment), or the <code>app</code> address it gives over DM/HTTPS.
      </p>
      <Callout type="warn" title="Localhost is first-class — production is separate">
        <p>
          <code>http://</code> is allowed only for <code>localhost</code> and <code>127.0.0.1</code>;
          other apps must use <code>https://</code>. Private IPs and arbitrary custom schemes are not
          accepted; the custom schemes Belfry allows are reserved for its own native apps. For local
          development the app URI is <code>http://localhost:3000/api/auth/callback</code>; for a
          deployment it is <code>https://your-app.example/api/auth/callback</code>. An approval covers
          that exact app URI.
        </p>
      </Callout>
      <div className="three-col">
        {APPROVAL_EVENTS.map((ev) => (
          <div className="panel" key={ev.kind}>
            <div className="panel-head">
              <h3>Kind {ev.kind}</h3>
              <Pill tone={ev.kind === '8551' ? 'lime' : 'neutral'}>{ev.label}</Pill>
            </div>
            <p>{ev.detail}</p>
          </div>
        ))}
      </div>
      <ol className="steps compact">
        <li>
          <div className="step-title">A member tries to sign in</div>
          <p>
            If nobody has approved the app, Belfry records a request event (kind 8550) on the community
            relay and the sign-in page shows a pending state.
          </p>
        </li>
        <li>
          <div className="step-title">An admin approves</div>
          <p>
            Admins answer at <code>https://belfry.&lt;domain&gt;/apps</code> (or add the app there
            directly). Withdrawals use kind 8552. Anyone can follow requests on{' '}
            <code>belfry.&lt;domain&gt;/monitor</code>.
          </p>
        </li>
        <li>
          <div className="step-title">The next sign-in succeeds</div>
          <p>
            Once approved, <code>/connect/authorize</code> issues a code and redirects back to your
            callback with <code>code</code> and <code>state</code>.
          </p>
        </li>
      </ol>
      <Callout type="danger" title="Unapproved apps get no redirect at all">
        <p>
          An app that is not approved gets no redirect, not even an error: the belfry shows a page (403),
          because an address nobody approved is never redirected to. If a silent <code>prompt=none</code>{' '}
          check never comes back, the app is not approved yet.
        </p>
      </Callout>

      <h2 id="sign-in-nip46">NIP-46 bunker:// remote signing</h2>
      <p>
        The token response contains a <code>bunker://</code> URL on the bunker relay{' '}
        <code>wss://bunker.&lt;domain&gt;</code>. Connect with a fresh client key as the NIP-46 client;
        the signer binds the connection to the first key that connects (or to <code>client_pubkey</code>{' '}
        sent in the token request). Unclaimed connections expire after 600 seconds.
      </p>
      <CodeBlock
        code={`bunker://<connection pubkey>?relay=wss://bunker.<domain>&secret=...`}
        lang="text"
        title="Bunker URL shape"
      />
      <CodeBlock code={NIP46_CONNECT} lang="ts" title="Connecting with nostr-tools" />
      <h3>Signer methods</h3>
      <div className="pill-list">
        {NIP46_METHODS.map((m) => (
          <Pill key={m} tone="neutral">{m}</Pill>
        ))}
      </div>
      <p>
        From then on <code>get_public_key</code> returns the person’s key and <code>sign_event</code>{' '}
        signs with it: what your app publishes is theirs, under <code>xavier@belfry.sh</code>. Outside
        apps cannot have NIP-98 events signed for the belfry’s own hosts. Belfry API calls from an app use
        NIP-98 signed with the member key through this session.
      </p>

      <h2 id="sign-in-headless">Headless sessions: /api/v1/session &amp; NIP-17 DM</h2>
      <p>
        For apps that cannot redirect — bots, agents, native apps, phone apps. The belfry announces its
        key, relays and session API in <code>sign_in.sessions</code> inside{' '}
        <code>/.well-known/belfry.json</code>.
      </p>
      <ol className="steps">
        {HEADLESS_STEPS.map((step, i) => (
          <li key={step}>
            <div className="step-title">Step {i + 1}</div>
            <p>{step}</p>
          </li>
        ))}
      </ol>

      <h3>NIP-17 direct message flow</h3>
      <CodeBlock code={DM_REQUEST} lang="text" title="DM request and belfry replies" />
      <div className="pill-list">
        {SUBDOMAIN_ERRORS.map((e) => (
          <Pill key={e.code} tone={e.code === 'app_not_approved' ? 'orange' : 'neutral'}>
            <code>{e.code}</code> — {e.detail}
          </Pill>
        ))}
      </div>

      <h3>HTTPS flow (NIP-98 signed with the session key)</h3>
      <CodeBlock code={SESSION_HTTP_FLOW} lang="http" title="/api/v1/session → /api/v1/session/verify" />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>HTTP</th>
              <th>Error code</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            {SESSION_ERRORS.map((err) => (
              <tr key={`${err.status}-${err.code}`}>
                <td><code>{err.status}</code></td>
                <td><code>{err.code}</code></td>
                <td>{err.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="sign-in-rules">Sign-in rules</h2>
      <ul className="check-list">
        {RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <Callout type="danger" title="Keys stay where they were made (PRIV-30)">
        <p>
          A private key never leaves the device that made it or the signer. No key export/import and no
          “move to my own key”. Never print secrets or tokens (<code>PRIV-31</code>).
        </p>
      </Callout>
    </div>
  );
}
