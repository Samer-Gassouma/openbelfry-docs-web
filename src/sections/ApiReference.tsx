import { Fragment, useMemo, useState } from 'react';
import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import {
  BELFRY_JSON_SAMPLE,
  IDEMPOTENCY,
  NIP98,
  NOSTR_JSON_SAMPLE,
  SESSION_ERRORS,
  VERIFIED_ENDPOINTS,
  WELL_KNOWN_FIELDS,
} from '../data/api';

const CONNECT_ROWS = [
  {
    method: 'GET',
    path: '/connect/authorize',
    auth: 'browser; PKCE S256 code_challenge ≥ 43 chars',
    behavior:
      'Sign in with <domain> page: shows app by address/name, e-mail+code / passkey / known browser sign-in, admin approval offer.',
  },
  {
    method: 'POST',
    path: '/connect/send, /connect/verify, /connect/continue, /connect/approve',
    auth: 'same-origin page flow (flow id + csrf + cookie)',
    behavior:
      'Sign-in wizard steps: send code to e-mail, verify 6-digit code, continue as known browser, approve app request. Passkey options/verify under /connect/passkey/*.',
  },
  {
    method: 'POST',
    path: '/connect/token',
    auth: 'client_id + redirect_uri + code_verifier; code single-use 300s',
    behavior:
      'Exchange code → {bunker_url, token_type: "bunker", pubkey, npub}. Errors: invalid_grant, app_not_approved, own_key, key_taken. JSON or form.',
  },
  {
    method: 'POST',
    path: '/connect/revoke',
    auth: 'none',
    behavior: 'App forgets its bunker URL; answers {state: "ok"} (the connection is removed on the account page).',
  },
  {
    method: 'GET',
    path: '/connect/logout',
    auth: 'browser session cookie',
    behavior:
      'End the belfry browser session and signer session; redirects to return_to only when that app is approved.',
  },
];

const LEGACY_ROWS = [
  { path: '/api/oauth/authorize', behavior: '302 to belfry.<domain>/connect/authorize with query intact (SIGNER=belfry + session secret).' },
  { path: '/api/oauth/token', behavior: 'grant_type authorization_code|refresh_token → access_token, refresh_token, token_type Bearer, expires_in 3600, pubkey, scope policy:belfry-event, bunker_url.' },
  { path: '/api/oauth/revoke', behavior: 'POST {token} (access or refresh), CORS; revokes grant and ends signer connection; answers {}. ' },
  { path: '/api/auth/oidc/logout', behavior: 'GET; 303 to belfry.<domain>/connect/logout?return_to=...' },
  { path: '/api/nostr', behavior: 'POST Bearer access token, body {method, params} → {result}; get_public_key, sign_event, nip44_encrypt/decrypt, nip04_encrypt/decrypt, derive_secret (wallet only).' },
];

const SERVICE_FILTERS = ['All', 'onboarding', 'connect', 'guardrail', 'signer', 'relay', 'blossom', 'apps'];
const AUTH_FILTERS = ['All', 'Public', 'NIP-98', 'OAuth', 'Session', 'Internal'];

export function ApiReference() {
  const [filter, setFilter] = useState('All');
  const [authFilter, setAuthFilter] = useState('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState<Set<string>>(() => new Set());

  const toggleExpanded = (key: string) => {
    setExpanded((current) => {
      const next = new Set(current);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return VERIFIED_ENDPOINTS.filter((e) => {
      if (authFilter !== 'All' && e.authType !== authFilter) return false;
      const matchesService =
        filter === 'All' ||
        e.service.toLowerCase().includes(filter.toLowerCase()) ||
        e.host.toLowerCase().includes(filter.toLowerCase()) ||
        e.path.toLowerCase().includes(filter.toLowerCase()) ||
        e.purpose.toLowerCase().includes(filter.toLowerCase());
      if (!matchesService) return false;
      if (!q) return true;
      return [
        e.method,
        e.path,
        e.host,
        e.service,
        e.auth,
        e.authType,
        e.purpose,
        e.source,
        e.curl,
        e.response,
      ]
        .join(' ')
        .toLowerCase()
        .includes(q);
    });
  }, [filter, authFilter, query]);

  return (
    <div className="section">
      <PageHeader
        num="07"
        kicker="API & Well-Known Reference"
        title="Everything the belfry publishes."
        lead={
          <>
            Discovery documents, the NIP-05 name map, NIP-98 HTTP authorization, the{' '}
            <code>/connect/*</code> sign-in endpoints, and a verified catalog of{' '}
            {VERIFIED_ENDPOINTS.length} endpoints extracted from the OpenBelfry repositories.
          </>
        }
        pills={
          <>
            <Pill tone="lime">/.well-known/belfry.json</Pill>
            <Pill tone="neutral">/.well-known/nostr.json</Pill>
            <Pill tone="neutral">NIP-98 kind 27235</Pill>
            <Pill tone="orange">{VERIFIED_ENDPOINTS.length} verified endpoints</Pill>
          </>
        }
      />

      <Callout type="info" title="Host mapping">
        <p>
          <code>belfry.&lt;domain&gt;/api/v1/&lt;name&gt;</code> is rewritten to{' '}
          <code>/api/&lt;name&gt;</code> by <code>console.map_host</code>. <code>pass.&lt;domain&gt;/api/&lt;name&gt;</code>{' '}
          and <code>&lt;domain&gt;/api/&lt;name&gt;</code> also answer. NIP-98 <code>u</code> tags may
          name any of those public URLs for the endpoint.
        </p>
      </Callout>

      <h2 id="api-belfry-json">/.well-known/belfry.json</h2>
      <p>
        <code>GET https://&lt;domain&gt;/.well-known/belfry.json</code> (also on{' '}
        <code>pass.&lt;domain&gt;</code> and <code>belfry.&lt;domain&gt;</code>). No auth, CORS any
        origin. It names the community, relays, file server, mint, sign-in, APIs, apps and agent skills,
        so an app asks for the domain only.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Field</th>
              <th>Shape</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            {WELL_KNOWN_FIELDS.map((f) => (
              <tr key={f.field}>
                <td><code>{f.field}</code></td>
                <td><code className="cell-code">{f.value}</code></td>
                <td>{f.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <CodeBlock code={BELFRY_JSON_SAMPLE} lang="json" title="Example discovery document" />

      <h2 id="api-nostr-json">/.well-known/nostr.json</h2>
      <p>
        NIP-05 lookup on <code>&lt;domain&gt;</code> and <code>belfry.&lt;domain&gt;</code>. Own signer
        answered by <code>mail.py</code> (<code>SIGNER=belfry</code>) or Keycast. Tells whether the name
        exists and returns the member’s hex pubkey and messaging relays.
      </p>
      <CodeBlock code={NOSTR_JSON_SAMPLE} lang="http" title="NIP-05 lookup" />

      <h2 id="api-nip98">NIP-98 HTTP authorization</h2>
      <p>
        JSON APIs use no cookies: <code>Authorization: Nostr &lt;base64 JSON&gt;</code> carries a kind{' '}
        {NIP98.kind} event with matching <code>u</code>, <code>method</code>, and body-SHA-256{' '}
        <code>payload</code> tags; <code>created_at</code> within 60 s; single-use event ids.{' '}
        <code>discovery.py</code> adds <code>/api/*</code> CORS for <code>API_CORS_ORIGINS</code>, own
        hosts, previews and approved apps; errors keep CORS headers.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Header</th>
              <th>Tag / rule</th>
              <th>Requirement</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td><code>{NIP98.header}</code></td>
              <td><code>u</code></td>
              <td>{NIP98.tags[0][1]}</td>
            </tr>
            <tr>
              <td />
              <td><code>method</code></td>
              <td>{NIP98.tags[1][1]}</td>
            </tr>
            <tr>
              <td />
              <td><code>payload</code></td>
              <td>{NIP98.tags[2][1]}</td>
            </tr>
          </tbody>
        </table>
      </div>
      <ul className="check-list">
        {NIP98.rules.map((r) => (
          <li key={r}>{r}</li>
        ))}
      </ul>
      <CodeBlock code={NIP98.example} lang="http" title="Authorization header shape" />
      <p>
        Verified by <code>wallet_tokens.check_nip98</code> and{' '}
        <code>holder_invites.authenticate</code>. Used by <code>GET /api/v1/me</code>,{' '}
        <code>POST /api/v1/whois</code>, <code>/api/v1/me/sessions</code>,{' '}
        <code>/api/v1/invites</code>, <code>/api/v1/session</code>, <code>/api/email-code</code>,{' '}
        <code>/api/v1/guardrail/*</code> (or console session), <code>/wallet/pass-tokens</code>, git and
        Blossom.
      </p>

      <h2 id="api-connect">/connect/* and legacy /api/oauth/*</h2>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Method</th>
              <th>Path on belfry.&lt;domain&gt;</th>
              <th>Auth</th>
              <th>Behavior</th>
            </tr>
          </thead>
          <tbody>
            {CONNECT_ROWS.map((row) => (
              <tr key={row.path}>
                <td>
                  <Pill tone={row.method === 'GET' ? 'lime' : 'orange'}>{row.method.split(',')[0]}</Pill>
                </td>
                <td><code className="cell-code">{row.path}</code></td>
                <td>{row.auth}</td>
                <td>{row.behavior}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <h3 id="api-legacy-oauth">Legacy OAuth shape on apps.&lt;domain&gt;</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Path</th>
              <th>Behavior</th>
            </tr>
          </thead>
          <tbody>
            {LEGACY_ROWS.map((row) => (
              <tr key={row.path}>
                <td><code>{row.path}</code></td>
                <td>{row.behavior}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Token lifetimes: authorization code once within 300 s; access token 3600 s; refresh token 30 days,
        single-use and rotated; one sign-in keeps at most 50 grants. OAuth errors:{' '}
        <code>{'{"error": "...", "error_description": "..."}'}</code>; connect token errors:{' '}
        <code>{'{"message": "..."}'}</code> with codes <code>invalid_grant</code>,{' '}
        <code>app_not_approved</code>, <code>self_custody</code>, <code>client_key_taken</code>,{' '}
        <code>unsupported_grant_type</code>.
      </p>

      <h2 id="api-endpoints">Verified endpoint catalog</h2>
      <p>
        {VERIFIED_ENDPOINTS.length} endpoints extracted from the OpenBelfry repositories (method, path,
        host, service, auth type, purpose, source). Filter by service, auth type or free text, then
        expand any row for a copyable cURL example and JSON/HTTP response shape.
      </p>
      <Callout type="info" title="Reading the cURL examples">
        <p>
          Signed calls show <code>Authorization: Nostr &lt;base64(kind-27235 event)&gt;</code>; build
          that header from the <a href="#api-nip98">NIP-98 section</a> (kind 27235, <code>u</code>,{' '}
          <code>method</code>, <code>payload</code> tags, 60 s window, single-use id). Blossom uploads
          use a BUD-02 kind 24242 event instead. Replace <code>&lt;domain&gt;</code> and placeholders
          with your community’s values.
        </p>
      </Callout>
      <div className="filter-bar">
        <div className="filter-pills" role="group" aria-label="Filter by service">
          {SERVICE_FILTERS.map((svc) => (
            <button
              key={svc}
              type="button"
              className={`filter-pill${filter === svc ? ' is-active' : ''}`}
              onClick={() => setFilter(svc)}
            >
              {svc}
            </button>
          ))}
        </div>
        <input
          className="filter-input"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Filter endpoints: method, path, auth, purpose, cURL…"
          aria-label="Filter endpoints"
        />
      </div>
      <div className="filter-pills" role="group" aria-label="Filter by auth type">
        {AUTH_FILTERS.map((type) => (
          <button
            key={type}
            type="button"
            className={`filter-pill${authFilter === type ? ' is-active' : ''}`}
            onClick={() => setAuthFilter(type)}
          >
            {type}
          </button>
        ))}
      </div>
      <div className="filter-count">
        Showing {filtered.length} of {VERIFIED_ENDPOINTS.length} endpoints
        {filter !== 'All' ? ` in ${filter}` : ''}
        {authFilter !== 'All' ? ` · ${authFilter}` : ''}
      </div>
      <div className="table-wrap">
        <table className="endpoint-table">
          <thead>
            <tr>
              <th>Method</th>
              <th>Endpoint</th>
              <th>Auth type</th>
              <th>Purpose</th>
              <th>Example</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((e, i) => {
              const key = `${e.method} ${e.path}`;
              const isExpanded = expanded.has(key);
              return (
                <Fragment key={`${key}-${i}`}>
                  <tr>
                    <td>
                      <Pill
                        tone={
                          e.method === 'GET'
                            ? 'lime'
                            : e.method === 'POST' || e.method === 'PUT'
                              ? 'orange'
                              : 'neutral'
                        }
                      >
                        {e.method}
                      </Pill>
                    </td>
                    <td>
                      <code className="endpoint-path">{e.path}</code>
                      <div className="endpoint-host">{e.host}</div>
                      <div className="endpoint-service">{e.service}</div>
                    </td>
                    <td>
                      <Pill
                        tone={
                          e.authType === 'Public'
                            ? 'lime'
                            : e.authType === 'NIP-98'
                              ? 'orange'
                              : e.authType === 'OAuth'
                                ? 'neutral'
                                : e.authType === 'Session'
                                  ? 'outline'
                                  : 'danger'
                        }
                      >
                        {e.authType}
                      </Pill>
                      <div className="endpoint-host">{e.auth}</div>
                    </td>
                    <td>{e.purpose}</td>
                    <td>
                      <button
                        type="button"
                        className="endpoint-expand-btn"
                        onClick={() => toggleExpanded(key)}
                        aria-expanded={isExpanded}
                      >
                        {isExpanded ? 'Hide cURL & response' : 'cURL & response'}
                      </button>
                    </td>
                  </tr>
                  {isExpanded && (
                    <tr className="endpoint-example-row">
                      <td colSpan={5}>
                        <div className="endpoint-host">
                          source: <code>{e.source}</code>
                        </div>
                        <div className="endpoint-example-grid">
                          <CodeBlock code={e.curl} lang="bash" title="cURL example" />
                          <CodeBlock
                            code={e.response}
                            lang={e.responseLang}
                            title="Example response shape"
                          />
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
            {filtered.length === 0 && (
              <tr>
                <td colSpan={5}>
                  <div className="empty-row">
                    No endpoints match “{query}”{filter !== 'All' ? ` in ${filter}` : ''}
                    {authFilter !== 'All' ? ` with ${authFilter} auth` : ''}. Try clearing the filter.
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <h2 id="api-errors">Errors, retries, idempotency &amp; session codes</h2>
      <div className="two-col">
        <div className="panel">
          <h3 id="api-error-envelope">Error envelope</h3>
          <p>{IDEMPOTENCY.errors}</p>
          <CodeBlock
            code={`HTTP/1.1 403 Forbidden
Cache-Control: no-store
Content-Type: application/json

{
  "error": "app_not_approved",
  "message": "This app has not been approved by a belfry admin yet."
}`}
            lang="http"
            title="Fixed JSON error shape"
          />
        </div>
        <div className="panel">
          <h3 id="api-idempotency">Idempotent writes</h3>
          <ul className="check-list compact-checks">
            <li>{IDEMPOTENCY.clientId}</li>
            <li>{IDEMPOTENCY.replay}</li>
            <li>{IDEMPOTENCY.noRetain}</li>
          </ul>
        </div>
      </div>

      <h3 id="api-session-errors">Session error codes (/api/v1/session &amp; /api/v1/session/verify)</h3>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>HTTP</th>
              <th>Error</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            {SESSION_ERRORS.map((e) => (
              <tr key={`${e.status}-${e.code}`}>
                <td><code>{e.status}</code></td>
                <td><code>{e.code}</code></td>
                <td>{e.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Callout type="info" title="Internal signer API (signer-api:8200)">
        <p>
          Not public: <code>PUT /accounts/&#123;vine_id&#125;</code> creates or ensures an account with
          its derived key; <code>POST /accounts/&#123;vine_id&#125;/connections</code> creates, lists or
          revokes NIP-46 bunker connections; sign/encrypt/decrypt/derive live under{' '}
          <code>/accounts/&#123;vine_id&#125;/…</code>; <code>GET /health</code>. Requires the internal
          bearer <code>signer_token</code> and is only called by onboarding.
        </p>
      </Callout>
    </div>
  );
}
