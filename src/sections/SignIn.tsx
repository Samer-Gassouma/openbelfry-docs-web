import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { VideoWalkthrough } from '../components/VideoWalkthrough';
import { BELFRY_JSON_SAMPLE, SESSION_ERRORS, SESSION_HTTP_FLOW } from '../data/api';
import { videoBySection } from '../data/videos';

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

const PKCE_TS = `// pkce.ts — RFC 7636 S256 helpers for Sign in with Belfry (browser + Node 20+)
function base64url(bytes: Uint8Array): string {
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");
}

/** 48 random bytes -> 64 base64url chars (RFC 7636 allows 43-128; Belfry needs challenge >= 43). */
export function generateCodeVerifier(): string {
  return base64url(crypto.getRandomValues(new Uint8Array(48)));
}

/** Unguessable OAuth state value; verify it on the callback before exchanging the code. */
export function generateState(): string {
  return base64url(crypto.getRandomValues(new Uint8Array(24)));
}

/** S256 code_challenge = BASE64URL(SHA256(ASCII(code_verifier))). */
export async function generateCodeChallenge(verifier: string): Promise<string> {
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(verifier));
  return base64url(new Uint8Array(digest));
}

// Start login: persist { verifier, state, redirectUri } before redirecting
// (the Next.js starter seals them into a signed HttpOnly cookie with a 10-minute TTL).
export async function buildBelfryAuthorizeUrl(input: {
  belfryDomain: string;
  clientId: string;
  redirectUri: string;
  verifier: string;
  state: string;
  prompt?: "none";
}): Promise<string> {
  const challenge = await generateCodeChallenge(input.verifier);
  const url = new URL(\`https://belfry.\${input.belfryDomain}/connect/authorize\`);
  url.searchParams.set("client_id", input.clientId);
  url.searchParams.set("redirect_uri", input.redirectUri);
  url.searchParams.set("state", input.state);
  url.searchParams.set("code_challenge", challenge);
  url.searchParams.set("code_challenge_method", "S256");
  if (input.prompt) url.searchParams.set("prompt", input.prompt);
  return url.toString();
}`;

const AUTHORIZE_REQUEST = `GET https://belfry.<domain>/connect/authorize
  ?client_id=openbelfry-nextjs-starter
  &redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fapi%2Fauth%2Fcallback
  &state=<random 32-char base64url state>
  &code_challenge=<BASE64URL(SHA256(ASCII(code_verifier)))>
  &code_challenge_method=S256[&prompt=none]`;

const AUTHORIZE_PARAMS = [
  ['client_id', 'Your app identifier, e.g. openbelfry-nextjs-starter or openbelfry-mcp. Kept on the flow and required unchanged at /connect/token (truncated to 120 chars).'],
  ['redirect_uri', 'Exact callback URL. Its address without query or fragment is the app identity admins approve. https:// only, except http:// on localhost and 127.0.0.1. No userinfo; max 500 chars.'],
  ['state', 'Opaque CSRF value echoed on the callback. Generate randomly per attempt, compare in constant time, and never trust a callback without it.'],
  ['code_challenge', 'BASE64URL(SHA256(ASCII(code_verifier))). Must be at least 43 characters; missing/plain/short values return HTTP 400.'],
  ['code_challenge_method', 'Must be S256. Belfry rejects any other method at connect.py start().'],
  ['prompt=none', 'Optional silent attempt only. Approved app + signed-in browser issues a code; approved + signed-out redirects error=login_required; unapproved app gets HTTP 403 and no redirect at all.'],
];

const TOKEN_REQUEST = `POST https://belfry.<domain>/connect/token
Content-Type: application/json

{
  "grant_type": "authorization_code",
  "code": "<single-use code from callback; valid 300 s>",
  "client_id": "openbelfry-nextjs-starter",
  "redirect_uri": "http://localhost:3000/api/auth/callback",
  "code_verifier": "<64-char verifier saved before redirect>",
  "client_pubkey": "<optional: 64 lowercase hex NIP-46 client key to bind now>"
}`;

const TOKEN_RESPONSE = `{
  "bunker_url": "bunker://<connection-pubkey>?relay=wss%3A%2F%2Fbunker.<domain>&secret=<secret>",
  "token_type": "bunker",
  "pubkey": "<64-hex member pubkey>",
  "npub": "npub1…"
}`;

const TOKEN_ERROR = `HTTP/1.1 400 Bad Request
Content-Type: application/json

{ "error": "invalid_grant" }`;

const OAUTH_TOKEN_RESPONSE = `{
  "access_token": "…",
  "refresh_token": "…",
  "token_type": "Bearer",
  "expires_in": 3600,
  "pubkey": "<member key>",
  "scope": "policy:belfry-event",
  "bunker_url": "bunker://…"
}`;

const NIP46_CONNECT = `import { generateSecretKey } from "nostr-tools";
import { BunkerSigner, parseBunkerInput } from "nostr-tools/nip46";

// A fresh client/session key for THIS device and sign-in. It is never the member's key.
const sessionSecretKey = generateSecretKey(); // Uint8Array(32)

const bp = await parseBunkerInput(bunkerUrl); // bunker://<pubkey>?relay=…&secret=…
if (!bp) throw new Error("Invalid or unreachable bunker:// URL");

// Verified against nostr-tools 2.10.4: constructor takes the client secret and BunkerPointer.
const signer = new BunkerSigner(sessionSecretKey, bp);
await signer.connect();
const pubkey = await signer.getPublicKey(); // the member's hex pubkey

// Build and sign a NIP-98 HTTP authorization (kind 27235) without ever seeing a private key.
const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");

const toBase64 = (text: string) =>
  typeof Buffer !== "undefined"
    ? Buffer.from(text, "utf8").toString("base64")
    : btoa(unescape(encodeURIComponent(text)));

export async function nip98Authorization(
  method: string,
  url: string,
  bodyText = "",
): Promise<string> {
  const tags: string[][] = [
    ["u", url],
    ["method", method.toUpperCase()],
  ];
  if (bodyText) {
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(bodyText));
    tags.push(["payload", toHex(new Uint8Array(digest))]);
  }
  // signEvent() sends {"method":"sign_event","params":[event]} over the bunker relay;
  // the signer signs with the member's key and returns the verified event.
  const signed = await signer.signEvent({
    pubkey,
    kind: 27235,
    created_at: Math.floor(Date.now() / 1000),
    tags,
    content: "",
  });
  return "Nostr " + toBase64(JSON.stringify(signed));
}

// Example: authenticated GET with no body.
const url = "https://belfry.example.org/api/v1/me";
const auth = await nip98Authorization("GET", url);
const me = await fetch(url, { headers: { Authorization: auth } });

// Other signer methods exposed by BunkerSigner:
//   signer.signEvent(template), signer.nip44Encrypt(pubkey, plaintext),
//   signer.nip44Decrypt(pubkey, ciphertext), signer.nip04Encrypt/Decrypt, signer.getRelays()
// Close the subscription when your app no longer needs the signer.
await signer.close();`;

const DM_REQUEST = `# From the fresh session key, send the belfry's key a NIP-17 DM on sign_in.sessions.relays:
# kind 14 private message, sealed (kind 13) and gift-wrapped (kind 1059) — nip17.wrapEvent in nostr-tools.

{"nip05": "xavier@belfry.sh", "app": "https://your.app/"}

# The belfry answers with gift wraps to the session key:
["belfry", "code_sent"]      # "A code is on its way to x•••@example.org…"
# Send the 6-digit code back in the same conversation (a message with the six digits):
["belfry", "open"], ["nip05", "xavier@belfry.sh"], ["bunker", "bunker://…"]`;

const DM_TS = `import { generateSecretKey, getPublicKey } from "nostr-tools";
import { wrapEvent } from "nostr-tools/nip17";

const sessionSecretKey = generateSecretKey(); // one fresh key per sign-in on this device
const sessionPubkey = getPublicKey(sessionSecretKey);
const belfryPubkey = discovery.sign_in.sessions.pubkey; // hex from /.well-known/belfry.json

// NIP-17: kind 14 rumor -> kind 13 seal -> kind 1059 gift wrap addressed to the belfry key.
const wrap = wrapEvent(
  sessionSecretKey,
  { publicKey: belfryPubkey },
  JSON.stringify({
    nip05: "xavier@belfry.sh",
    app: "https://your.app/",
    client: "my-bot",
  }),
);

// Publish wrap (kind 1059) to every relay in discovery.sign_in.sessions.relays
// and subscribe for kind 1059 events p-tagged to sessionPubkey. Parse the gift wraps:
//   ["belfry","code_sent"] -> ask the person for the 6-digit mail code
//   send back a DM whose content is the 6 digits
//   ["belfry","open"], ["bunker","bunker://…"], ["nip05","xavier@belfry.sh"]`;

const HTTPS_HEADLESS_TS = `import { finalizeEvent, generateSecretKey, getPublicKey } from "nostr-tools";

const sessionSecretKey = generateSecretKey();
const api = discovery.sign_in.sessions.api; // https://belfry.<domain>/api/v1/session

const toHex = (bytes: Uint8Array) =>
  Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
const toBase64 = (text: string) =>
  typeof Buffer !== "undefined"
    ? Buffer.from(text, "utf8").toString("base64")
    : btoa(unescape(encodeURIComponent(text)));

async function postSigned(path: string, body: unknown): Promise<unknown> {
  const url = api + path;
  const bodyText = JSON.stringify(body);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(bodyText));
  const event = finalizeEvent(
    {
      kind: 27235,
      created_at: Math.floor(Date.now() / 1000),
      tags: [
        ["u", url],
        ["method", "POST"],
        ["payload", toHex(new Uint8Array(digest))],
      ],
      content: "",
    },
    sessionSecretKey,
  );
  const res = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: "Nostr " + toBase64(JSON.stringify(event)),
    },
    body: bodyText,
  });
  return res.json();
}

// 1) Mail a 6-digit code (10-minute code, five tries).
const sent = await postSigned("", {
  nip05: "xavier@belfry.sh",
  app: "https://your.app/",
  client: "my-bot",
});
// -> { "state": "code_sent", "to": "x•••@example.org", "nip05": "xavier@belfry.sh" }

// 2) Verify the code with the SAME session key.
const opened = await postSigned("/verify", { code: "123456" });
// -> { "state": "open", "bunker_url": "bunker://…", "pubkey": "<hex>",
//      "npub": "npub1…", "nip05": "xavier@belfry.sh" }
// Errors: { "error": "<code>", "message": "…" } with Cache-Control: no-store.`;

const APPROVAL_EVENTS = [
  {
    kind: '8550',
    label: 'Approval request',
    detail:
      'Signed by the member when they try to sign in to an unapproved app. Tags: ["r", <app address>], ["client", <name>], ["p", <belfry pubkey>], ["alt", …].',
  },
  {
    kind: '8551',
    label: 'Approval',
    detail:
      'Signed by an admin (stewards group) at belfry.<domain>/apps; e tags name the requests it answers. The latest 8551/8552 signed by a current admin decides approval.',
  },
  {
    kind: '8552',
    label: 'Withdrawal',
    detail:
      'Signed by an admin to withdraw an approval. All three kinds are public on the community relay and visible at belfry.<domain>/monitor.',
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
  'Or ask over HTTPS: the same two steps, each request NIP-98 signed with the session key (Authorization: Nostr …, with a payload tag for the body): POST <api> {"nip05", "app", "client?"} → {"state": "code_sent", "to", "nip05"}; POST <api>/verify {"code": "123456"} → {"state": "open", "bunker_url", "pubkey", "npub", "nip05"}. Errors are {"error", "message"} with the codes below.',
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
  const video = videoBySection('sign-in');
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

      <VideoWalkthrough
        title={video.title}
        subtitle={video.subtitle}
        duration={video.duration}
        src={video.src}
        chapters={video.chapters}
      />

      <h2 id="sign-in-paths">Three paths to a session</h2>
      <div className="path-cards">
        <a className="path-card" href="#sign-in-oauth">
          <Pill tone="lime">Web apps</Pill>
          <h3 id="sign-in-path-oauth">OAuth 2.0 code + PKCE</h3>
          <p>
            Redirect to <code>belfry.&lt;domain&gt;/connect/authorize</code>, exchange the code at{' '}
            <code>/connect/token</code>, and receive a <code>bunker_url</code> over NIP-46.
          </p>
          <span className="card-link">OAuth steps →</span>
        </a>
        <a className="path-card" href="#sign-in-headless">
          <Pill tone="orange">Bots · agents · native</Pill>
          <h3 id="sign-in-path-headless">Headless sessions</h3>
          <p>
            Ask by NIP-17 DM or NIP-98 signed HTTPS at <code>/api/v1/session</code> and{' '}
            <code>/api/v1/session/verify</code> as <code>name@domain</code>.
          </p>
          <span className="card-link">Headless flow →</span>
        </a>
        <a className="path-card" href="#sign-in-nip46">
          <Pill tone="neutral">Any session</Pill>
          <h3 id="sign-in-path-nip46">NIP-46 remote signing</h3>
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
      <CodeBlock code={DISCOVERY_SNIPPET} lang="http" title="Discovery document fields (excerpt)" />
      <CodeBlock
        code={BELFRY_JSON_SAMPLE}
        lang="json"
        title="GET https://<domain>/.well-known/belfry.json — exact response shape"
      />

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
          <CodeBlock code={PKCE_TS} lang="ts" title="Complete copy-pasteable PKCE S256 + state helper" />
        </li>
        <li>
          <div className="step-title">Redirect to /connect/authorize</div>
          <CodeBlock code={AUTHORIZE_REQUEST} lang="http" title="Authorize request (exact query parameters)" />
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Parameter</th>
                  <th>Rule enforced by connect.py</th>
                </tr>
              </thead>
              <tbody>
                {AUTHORIZE_PARAMS.map(([param, rule]) => (
                  <tr key={param}>
                    <td><code>{param}</code></td>
                    <td>{rule}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            <code>redirect_uri</code> must be exact; its address without query or fragment is the
            app identity (<code>apps.app_uri</code>). <code>prompt=none</code> only for silent attempts.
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
          <CodeBlock code={TOKEN_ERROR} lang="http" title="Token error envelope (code in error)" />
          <p>
            Token errors use <code>{'{"error": "<code>"}'}</code> with HTTP 400/403/409:{' '}
            <code>invalid_grant</code> (missing/code already spent, or verifier, client_id or
            redirect_uri mismatch), <code>app_not_approved</code> (403), <code>own_key</code> (409),
            <code>key_taken</code> (409), and <code>invalid_request</code> (400 malformed{' '}
            <code>client_pubkey</code> — rejected before the code is spent).
          </p>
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

      <h3 id="sign-in-legacy-oauth">Legacy OAuth shape on apps.&lt;domain&gt;</h3>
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
              <h3 id={`sign-in-kind-${ev.kind}`}>Kind {ev.kind}</h3>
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
        sent in the token request). Unclaimed connections expire after 600 seconds
        (<code>SIGNER_UNCLAIMED_SECONDS=600</code>).
      </p>
      <CodeBlock
        code={`bunker://<connection pubkey>?relay=wss://bunker.<domain>&secret=...`}
        lang="text"
        title="Bunker URL shape"
      />
      <CodeBlock
        code={NIP46_CONNECT}
        lang="ts"
        title="Complete BunkerSigner (nostr-tools) + NIP-98 signing without a private key"
      />
      <h3 id="sign-in-methods">Signer methods</h3>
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

      <h3 id="sign-in-dm">NIP-17 direct message flow</h3>
      <CodeBlock code={DM_REQUEST} lang="text" title="DM request and belfry replies" />
      <CodeBlock code={DM_TS} lang="ts" title="Wrapping the NIP-17 request with nostr-tools" />
      <div className="pill-list">
        {SUBDOMAIN_ERRORS.map((e) => (
          <Pill key={e.code} tone={e.code === 'app_not_approved' ? 'orange' : 'neutral'}>
            <code>{e.code}</code> — {e.detail}
          </Pill>
        ))}
      </div>

      <h3 id="sign-in-https">HTTPS flow (NIP-98 signed with the session key)</h3>
      <CodeBlock code={SESSION_HTTP_FLOW} lang="http" title="/api/v1/session → /api/v1/session/verify" />
      <CodeBlock
        code={HTTPS_HEADLESS_TS}
        lang="ts"
        title="Complete NIP-98-signed headless session client"
      />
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

      <h2 id="sign-in-troubleshooting">Troubleshooting callouts</h2>
      <h3 id="sign-in-troubleshoot-none">Why prompt=none returns HTTP 403 before redirect_uri approval</h3>
      <Callout type="danger" title="connect.py:594 — unapproved address gets no redirect, not even an error">
        <p>
          In <code>server/services/onboarding/belfry_onboarding/connect.py</code> (lines 589–603), when{' '}
          <code>prompt=none</code> arrives, Belfry checks <code>apps.is_approved</code> for the app
          address. If the app is not approved, the flow is discarded and the server returns a 403 HTML
          page — it never redirects to an unapproved <code>redirect_uri</code>, because the sign-in link
          could be anyone’s and redirecting with <code>error=…</code> would be an open redirect.
        </p>
        <p>
          By contrast, an <strong>approved</strong> app with no signed-in browser gets a 302 callback with{' '}
          <code>error=login_required&amp;state=…</code>. That is why openbelfry-mcp opens the normal
          interactive <code>/connect/authorize</code> page by default; its opt-in <code>--silent</code>{' '}
          tries <code>prompt=none</code> first and falls back to a fresh interactive PKCE handshake on{' '}
          <code>login_required</code>.
        </p>
      </Callout>

      <h3 id="sign-in-troubleshoot-approval">How admin approval works at https://belfry.&lt;domain&gt;/apps</h3>
      <Callout type="warn" title="Approval is keyed on the exact app address">
        <p>
          Requests, approvals and withdrawals are Nostr events on the community relay:
          kind <strong>8550</strong> (request, signed by the member), kind <strong>8551</strong>{' '}
          (approved, signed by an admin), kind <strong>8552</strong> (withdrawn, signed by an admin).
          All three carry <code>["r", &lt;app address&gt;]</code>, <code>["client", &lt;name&gt;]</code>,{' '}
          <code>["p", &lt;belfry pubkey&gt;]</code> and an NIP-31 <code>alt</code> tag; 8551 events also
          carry <code>e</code> tags naming the requests they answer.
        </p>
        <p>
          An app is approved when the latest 8551/8552 for its address among events signed by{' '}
          <em>current</em> admins (the stewards group) is an 8551. Admins work at{' '}
          <code>https://belfry.&lt;domain&gt;/apps</code>; the public log is at{' '}
          <code>belfry.&lt;domain&gt;/monitor</code>. Approving{' '}
          <code>http://localhost:3000/api/auth/callback</code> does not approve{' '}
          <code>https://your-app.example/api/auth/callback</code>.
        </p>
      </Callout>

      <h3 id="sign-in-troubleshoot-port">Why fixed port 43123 avoids re-approval across runs</h3>
      <Callout type="info" title="One approved redirect URI, every run">
        <p>
          Belfry approves an app by its exact return address. openbelfry-mcp therefore defaults its local
          callback server to port <strong>43123</strong>, giving the deterministic redirect URI{' '}
          <code>http://127.0.0.1:43123/callback</code>. Once an admin approves that URI at{' '}
          <code>https://belfry.&lt;domain&gt;/apps</code>, every later <code>setup</code> or{' '}
          <code>login</code> reuses the same approved address and needs no new approval.
        </p>
        <p>
          If 43123 is already in use, the CLI falls back to an ephemeral port and writes the bound
          <code>redirect_uri</code> plus an approval reminder to stderr — that fallback address needs its
          own approval. Passing <code>--port 0</code> asks for an ephemeral port explicitly; pass a
          fixed <code>--port &lt;n&gt;</code> if you want a different stable approval.
        </p>
      </Callout>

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
