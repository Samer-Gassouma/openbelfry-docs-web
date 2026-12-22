import { ENDPOINT_EXAMPLES, type EndpointAuthType } from './endpointExamples';

export interface EndpointInfo {
  method: string;
  path: string;
  host: string;
  service: string;
  auth: string;
  purpose: string;
  source: string;
  authType: EndpointAuthType;
  curl: string;
  response: string;
  responseLang: string;
}

type RawEndpoint = Omit<EndpointInfo, 'authType' | 'curl' | 'response' | 'responseLang'>;

const RAW_ENDPOINTS: RawEndpoint[] = [
  {
    method: 'GET',
    path: '/.well-known/belfry.json',
    host: '<domain>, pass.<domain>, belfry.<domain>',
    service: 'onboarding',
    auth: 'none (CORS any origin)',
    purpose:
      'Discovery: name, domain, relays, blossom, api.base, console, sign_in.connect/sessions, encrypted.format=3, skills, agents_join.',
    source: 'server/services/onboarding/belfry_onboarding/discovery.py',
  },
  {
    method: 'GET',
    path: '/.well-known/nostr.json?name=<name>',
    host: '<domain>, belfry.<domain>',
    service: 'onboarding (SIGNER=belfry) / Keycast',
    auth: 'none',
    purpose:
      'NIP-05 lookup: names map (username -> pubkey), relays for outside messaging; own signer answered by mail.py.',
    source: 'server/services/onboarding/belfry_onboarding/mail.py',
  },
  {
    method: 'GET',
    path: '/health',
    host: 'pass.<domain>, belfry.<domain>',
    service: 'onboarding',
    auth: 'none',
    purpose: 'Health check: {"status":"ok"}.',
    source: 'server/services/onboarding/belfry_onboarding/app.py',
  },
  {
    method: 'GET',
    path: '/api/me',
    host: 'belfry.<domain>/api/v1/me, pass.<domain>/api/me',
    service: 'onboarding',
    auth: 'NIP-98',
    purpose:
      'Key status: pubkey, npub, member, steward, nip05, email, passes[] (id, state, tier, date_start, date_end, payment, tokens).',
    source: 'server/services/onboarding/belfry_onboarding/discovery.py',
  },
  {
    method: 'GET',
    path: '/api/me/sessions',
    host: 'belfry.<domain>/api/v1/me/sessions',
    service: 'onboarding',
    auth: 'NIP-98 (member with signer key)',
    purpose:
      'List the member’s signer sessions/connections (application_name, redirect_origin, bunker_pubkey, client_pubkey, created_at, last_activity, activity_count).',
    source: 'server/services/onboarding/belfry_onboarding/discovery.py',
  },
  {
    method: 'POST',
    path: '/api/me/sessions/revoke',
    host: 'belfry.<domain>/api/v1/me/sessions/revoke',
    service: 'onboarding',
    auth: 'NIP-98',
    purpose:
      'Revoke a session by bunker_pubkey (optional by=client key); ends the app grant and signer connection.',
    source: 'server/services/onboarding/belfry_onboarding/discovery.py',
  },
  {
    method: 'GET',
    path: '/api/me/follows',
    host: 'belfry.<domain>/api/v1/me/follows',
    service: 'onboarding',
    auth: 'NIP-98',
    purpose: 'Announcements by e-mail subscriptions: GET reads, POST writes.',
    source: 'server/services/onboarding/belfry_onboarding/followers.py',
  },
  {
    method: 'POST',
    path: '/api/session',
    host: 'belfry.<domain>/api/v1/session',
    service: 'onboarding',
    auth: 'NIP-98 (fresh session key)',
    purpose:
      'name@domain sign-in step 1: {nip05, app, client?} mails a 6-digit code; returns {state:"code_sent", to, nip05}.',
    source: 'server/services/onboarding/belfry_onboarding/sessions.py',
  },
  {
    method: 'POST',
    path: '/api/session/verify',
    host: 'belfry.<domain>/api/v1/session/verify',
    service: 'onboarding',
    auth: 'NIP-98 (same session key)',
    purpose:
      'name@domain sign-in step 2: {code} -> {state:"open", bunker_url, pubkey, npub, nip05}; errors 403 app_not_approved etc.',
    source: 'server/services/onboarding/belfry_onboarding/sessions.py',
  },
  {
    method: 'POST',
    path: '/api/whois',
    host: 'belfry.<domain>/api/v1/whois',
    service: 'onboarding',
    auth: 'NIP-98, caller holds an active pass',
    purpose:
      'Classify up to 500 pubkeys: people map member|agent|guest (absent = no active pass), roles, testers, agent_names, agents_run, tags; {directory:true} returns members directory.',
    source: 'server/services/onboarding/belfry_onboarding/whois.py',
  },
  {
    method: 'POST',
    path: '/api/email-code',
    host: 'belfry.<domain>/api/v1/email-code',
    service: 'onboarding',
    auth: 'NIP-98 (any key)',
    purpose:
      'Mail a 6-digit code to prove an e-mail address for a key (10 min, five tries, rate limited); /api/email-code/verify checks it.',
    source: 'server/services/onboarding/belfry_onboarding/email_code.py',
  },
  {
    method: 'GET',
    path: '/api/invites',
    host: 'belfry.<domain>/api/v1/invites',
    service: 'onboarding',
    auth: 'NIP-98, active pass (holder or agent)',
    purpose:
      'List the holder’s invites; POST /api/invites {email?, name?, note?} creates one; GET /api/invites/<id>; POST /api/invites/<id>/revoke.',
    source: 'server/services/onboarding/belfry_onboarding/holder_invites.py',
  },
  {
    method: 'GET',
    path: '/api/channel-invites/<token>',
    host: 'belfry.<domain>/api/v1/channel-invites/<token>',
    service: 'onboarding',
    auth: 'none (public invite info)',
    purpose:
      'Guest link info; POST .../join joins with a device key; POST /api/v1/channel-invites creates (NIP-98).',
    source: 'server/services/onboarding/belfry_onboarding/guests.py',
  },
  {
    method: 'POST',
    path: '/api/guest/save',
    host: 'belfry.<domain>/api/v1/guest/save',
    service: 'onboarding',
    auth: 'NIP-98 (guest key)',
    purpose:
      'A guest adds name/e-mail; POST /api/v1/guest/save/verify verifies the mailed code.',
    source: 'server/services/onboarding/belfry_onboarding/guests.py',
  },
  {
    method: 'POST',
    path: '/api/username',
    host: 'belfry.<domain>/api/v1/username',
    service: 'onboarding',
    auth: 'NIP-98 (member)',
    purpose: 'A member changes their NIP-05 username/address.',
    source: 'server/services/onboarding/belfry_onboarding/usernames.py',
  },
  {
    method: 'POST',
    path: '/api/admins',
    host: 'belfry.<domain>/api/v1/admins',
    service: 'onboarding',
    auth: 'NIP-98 (admin)',
    purpose: 'Admins give/remove the admin role from the chat.',
    source: 'server/services/onboarding/belfry_onboarding/admins.py',
  },
  {
    method: 'GET',
    path: '/api/places',
    host: 'belfry.<domain>/api/v1/places',
    service: 'onboarding',
    auth: 'none for GET ?q=, NIP-98 for POST',
    purpose: 'City lookup for profiles; members add places.',
    source: 'server/services/onboarding/belfry_onboarding/places.py',
  },
  {
    method: 'POST',
    path: '/api/website/publish',
    host: 'belfry.<domain>/api/v1/website/publish',
    service: 'onboarding',
    auth: 'NIP-98 (belfry admins)',
    purpose: 'Publish a shared preview as the community website (nsite).',
    source: 'server/services/onboarding/belfry_onboarding/website.py',
  },
  {
    method: 'POST',
    path: '/api/agent-requests',
    host: 'belfry.<domain>/api/v1/agent-requests',
    service: 'onboarding',
    auth: 'NIP-98 (agent key)',
    purpose:
      'An agent asks to join; instructions at belfry.<domain>/agents.md; /api/v1/agent-requests/me checks its own state.',
    source: 'server/services/onboarding/belfry_onboarding/agentrequests.py',
  },
  {
    method: 'POST',
    path: '/api/nostr',
    host: 'apps.<domain> (also belfry.<domain>/api/v1/nostr)',
    service: 'onboarding (appsignin.py)',
    auth: 'Bearer access token',
    purpose:
      'Remote signing RPC {method, params} -> {result}; methods get_public_key, sign_event, nip44_encrypt/decrypt, nip04_encrypt/decrypt, derive_secret (wallet only); outside apps limited by remoteapps.allowed.',
    source: 'server/services/onboarding/belfry_onboarding/appsignin.py',
  },
  {
    method: 'GET',
    path: '/api/oauth/authorize',
    host: 'apps.<domain>',
    service: 'onboarding (appsignin.py)',
    auth: 'browser; redirects 302',
    purpose:
      'Keycast-shaped OAuth authorize entry point: 302 to belfry.<domain>/connect/authorize with query intact; disabled unless SIGNER=belfry and session secret set.',
    source: 'server/services/onboarding/belfry_onboarding/appsignin.py',
  },
  {
    method: 'POST',
    path: '/api/oauth/token',
    host: 'apps.<domain>',
    service: 'onboarding (appsignin.py)',
    auth: 'client_id + redirect_uri + code_verifier; refresh_token single-use',
    purpose:
      'grant_type authorization_code|refresh_token -> {access_token, refresh_token, token_type:"Bearer", expires_in:3600, pubkey, scope:"policy:belfry-event", bunker_url}; errors access_denied(self_custody|app_not_approved), invalid_grant, invalid_request.',
    source: 'server/services/onboarding/belfry_onboarding/appsignin.py',
  },
  {
    method: 'POST',
    path: '/api/oauth/revoke',
    host: 'apps.<domain>',
    service: 'onboarding (appsignin.py)',
    auth: '{token} (access or refresh), CORS',
    purpose: 'Revoke the grant and end its signer connection; answers {}.',
    source: 'server/services/onboarding/belfry_onboarding/appsignin.py',
  },
  {
    method: 'GET',
    path: '/api/auth/oidc/logout',
    host: 'apps.<domain>',
    service: 'onboarding (appsignin.py)',
    auth: 'none',
    purpose: 'Redirect 303 to belfry.<domain>/connect/logout?return_to=...',
    source: 'server/services/onboarding/belfry_onboarding/appsignin.py',
  },
  {
    method: 'GET',
    path: '/connect/authorize',
    host: 'belfry.<domain>',
    service: 'onboarding (connect.py)',
    auth: 'browser; requires PKCE S256 code_challenge (>=43 chars)',
    purpose:
      'Sign in with <domain> page: OAuth 2.0 authorize; shows app by address/name, sign-in with e-mail+code, passkey or known browser, admin approval offer.',
    source: 'server/services/onboarding/belfry_onboarding/connect.py',
  },
  {
    method: 'POST',
    path: '/connect/token',
    host: 'belfry.<domain>',
    service: 'onboarding (connect.py)',
    auth: 'client_id + redirect_uri + code_verifier (PKCE); code single-use 300s',
    purpose:
      'Exchange authorization code -> {bunker_url, token_type:"bunker", pubkey, npub}; errors invalid_grant, app_not_approved, own_key, key_taken.',
    source: 'server/services/onboarding/belfry_onboarding/connect.py',
  },
  {
    method: 'POST',
    path: '/connect/revoke',
    host: 'belfry.<domain>',
    service: 'onboarding (connect.py)',
    auth: 'none',
    purpose:
      'App forgets its bunker URL; answers {state:"ok"} (the connection is removed on the account page).',
    source: 'server/services/onboarding/belfry_onboarding/connect.py',
  },
  {
    method: 'GET',
    path: '/connect/logout',
    host: 'belfry.<domain>',
    service: 'onboarding (connect.py)',
    auth: 'browser session cookie',
    purpose:
      'End the belfry browser session and signer session, redirect to return_to only when that app is approved.',
    source: 'server/services/onboarding/belfry_onboarding/connect.py',
  },
  {
    method: 'POST',
    path: '/connect/send, /connect/verify, /connect/continue, /connect/approve',
    host: 'belfry.<domain>',
    service: 'onboarding (connect.py, under /console/connect/*)',
    auth: 'same-origin page flow (flow id + csrf + cookie)',
    purpose:
      'Sign-in wizard steps: send code to email, verify 6-digit code, continue as known browser, approve app request; passkey options/verify under /connect/passkey/*.',
    source: 'server/services/onboarding/belfry_onboarding/connect.py',
  },
  {
    method: 'GET',
    path: '/me/login',
    host: 'belfry.<domain>',
    service: 'onboarding (passlogin.py)',
    auth: 'browser; host-origin only',
    purpose:
      'Console sign-in (PASS_SIGNIN=belfry): e-mail then 6-digit mailed code or passkey. Steps /me/login/send, /verify, /passkey/options, /passkey/verify set host-only belfry_console session.',
    source: 'server/services/onboarding/belfry_onboarding/passlogin.py',
  },
  {
    method: 'GET',
    path: '/invite/<token>',
    host: 'belfry.<domain>',
    service: 'onboarding (invite.py)',
    auth: 'none',
    purpose:
      'Membership invite link: name + e-mail, confirmation by mail, then opens membership.',
    source: 'server/services/onboarding/belfry_onboarding/invite.py',
  },
  {
    method: 'GET',
    path: '/apply',
    host: '<domain>',
    service: 'onboarding (apply.py, applyverified.py)',
    auth: 'none for page; /api/apply/* NIP-98',
    purpose:
      'Apply to join; /api/apply/start, /api/apply/verify, /api/apply/status, /api/login/start, /api/login/verify.',
    source: 'server/services/onboarding/belfry_onboarding/apply.py',
  },
  {
    method: 'GET',
    path: '/events/<link>',
    host: '<domain>',
    service: 'onboarding (events.py)',
    auth: 'none',
    purpose: 'Public event page, .ics, cover; GET /events.',
    source: 'server/services/onboarding/belfry_onboarding/events.py',
  },
  {
    method: 'POST',
    path: '/api/events/<link>/chat',
    host: 'belfry.<domain>/api/v1/events/<link>/chat',
    service: 'onboarding (eventchat.py)',
    auth: 'NIP-98',
    purpose:
      'Event chat/participants/photos/links endpoints (/api/events in eventchat.py); events API under /api/events.',
    source: 'server/services/onboarding/belfry_onboarding/eventchat.py',
  },
  {
    method: 'GET',
    path: '/check/<token>',
    host: 'pass.<domain>',
    service: 'onboarding (mypass.py)',
    auth: 'none',
    purpose:
      'Door check page for a QR token (pass id.expiry.HMAC, TTL 90s); shows tier/validity, never a name.',
    source: 'server/services/onboarding/belfry_onboarding/mypass.py',
  },
  {
    method: 'GET',
    path: '/me',
    host: 'pass.<domain>',
    service: 'onboarding (mypass.py)',
    auth: '/me session cookie (PASS_PAGE_SECRET)',
    purpose:
      'Pass on the phone: tier, dates, QR renewed every 30s; /me/qr, /me/login, /me/callback, POST /me/logout, POST /me/invites.',
    source: 'server/services/onboarding/belfry_onboarding/mypass.py',
  },
  {
    method: 'GET',
    path: '/api/v1/guardrail/me',
    host: 'belfry.<domain>',
    service: 'onboarding (guardrails.py)',
    auth: 'session/NIP-98',
    purpose: 'Caller identity and guardrail role for the agent guardrail bridge.',
    source: 'server/services/onboarding/belfry_onboarding/guardrails.py',
  },
  {
    method: 'GET',
    path: '/api/v1/guardrail/status',
    host: 'belfry.<domain>',
    service: 'onboarding (guardrails.py)',
    auth: 'human session: console cookie, NIP-98 or dev header',
    purpose: 'Guardrail status: counts of agents, pending JIT, handoffs, audit allows/denies.',
    source: 'server/services/onboarding/belfry_onboarding/guardrails.py',
  },
  {
    method: 'GET',
    path: '/api/v1/guardrail/agents',
    host: 'belfry.<domain>',
    service: 'onboarding (guardrails.py)',
    auth: 'session/NIP-98; PUT/DELETE admin',
    purpose:
      'List agent role bindings; PUT /agents/{pubkey}/role sets role; DELETE /agents/{pubkey} removes.',
    source: 'server/services/onboarding/belfry_onboarding/guardrails.py',
  },
  {
    method: 'GET',
    path: '/api/v1/guardrail/jit',
    host: 'belfry.<domain>',
    service: 'onboarding (guardrails.py)',
    auth: 'session/NIP-98',
    purpose:
      'Just-in-time elevation requests: GET/POST /jit, POST /jit/{id}/decide; also GET/POST /handoffs, GET /audit, POST /sandbox-data, GET /sandbox-data/{dataset}.',
    source: 'server/services/onboarding/belfry_onboarding/guardrails.py',
  },
  {
    method: 'POST',
    path: '/api/v1/guardrail/check',
    host: 'belfry.<domain>',
    service: 'onboarding (guardrails.py)',
    auth: 'session/NIP-98',
    purpose:
      'Evaluate an agent action (file_read, file_write, shell_exec, git_commit, git_push, secret_access) against policy; appends audit.',
    source: 'server/services/onboarding/belfry_onboarding/guardrails.py',
  },
  {
    method: 'GET',
    path: '/api/v1/guardrail/owners/{pubkey}',
    host: 'belfry.<domain>',
    service: 'onboarding (guardrails.py)',
    auth: 'Bearer GUARDRAIL_OWNER_CHECK_TOKEN (service); 503 unless configured',
    purpose:
      'Whether an agent’s owning key still holds an active member pass (not guest/agent): {pubkey, active}.',
    source: 'server/services/onboarding/belfry_onboarding/guardrails.py',
  },
  {
    method: 'PUT',
    path: '/upload',
    host: 'https://blossom.<domain>',
    service: 'blossom-gate -> blossom',
    auth: 'BUD-02 kind 24242 authorization signed by member key; active pass required to write',
    purpose: 'Upload files (max 25MB body); reads are public; gateway forwards to blossom.',
    source: 'server/infra/proxy/Caddyfile',
  },
  {
    method: 'WS',
    path: '/ (Nostr relay, NIP-42 AUTH)',
    host: 'wss://relay.<domain>, wss://relay.members.<domain>',
    service: 'relay (rnostr)',
    auth: 'members only, NIP-42 AUTH signed by member key (or session)',
    purpose:
      'Community event relay: profiles, calendar, proposals, gift wraps (kind 1059), device lists (8570), conversation keys (8571), framed messages (8572).',
    source: 'server/infra/proxy/Caddyfile',
  },
  {
    method: 'WS',
    path: '/ (NIP-29 groups relay)',
    host: 'wss://groups-relay.<domain>',
    service: 'groups-relay (zooid)',
    auth: 'NIP-42 AUTH; member/guest subscription checked by groups relay',
    purpose:
      'Channels, groups, event chats; kind 9 etc.; member API only on internal host groups-relay:3334.',
    source: 'server/infra/proxy/Caddyfile',
  },
  {
    method: 'WS',
    path: '/ (NIP-46 bunker relay)',
    host: 'wss://bunker.<domain>',
    service: 'keycast-relay',
    auth: 'open to any key; requests are kind 24133 p-tagged to a connection key, NIP-44/NIP-04 encrypted',
    purpose: 'Carries NIP-46 requests/responses between apps and the signer.',
    source: 'server/infra/proxy/Caddyfile',
  },
  {
    method: 'PUT',
    path: '/accounts/{vine_id}',
    host: 'signer internal (signer-api:8200)',
    service: 'signer',
    auth: 'Bearer signer_token (onboarding only)',
    purpose:
      'Create/ensure account with derived key; GET /accounts/{vine_id}; PUT .../username; GET /names/{username}; POST .../status.',
    source: 'server/services/signer/src/api.rs',
  },
  {
    method: 'POST',
    path: '/accounts/{vine_id}/connections',
    host: 'signer internal (signer-api:8200)',
    service: 'signer',
    auth: 'Bearer signer_token',
    purpose:
      'Create/list/revoke bunker connections (NIP-46); POST /accounts/{vine_id}/sign|encrypt|decrypt|derive; GET /health.',
    source: 'server/services/signer/src/api.rs',
  },
];

export const VERIFIED_ENDPOINTS: EndpointInfo[] = RAW_ENDPOINTS.map((endpoint) => {
  const key = `${endpoint.method} ${endpoint.path}`;
  const example = ENDPOINT_EXAMPLES[key];
  if (!example) throw new Error(`Missing example data for endpoint: ${key}`);
  return {
    ...endpoint,
    authType: example.authType,
    curl: example.curl,
    response: example.response,
    responseLang: example.responseLang ?? 'json',
  };
});

export const WELL_KNOWN_FIELDS = [
  { field: 'belfry', value: '1', detail: 'Document version.' },
  { field: 'name / domain / nip05_domain', value: 'string', detail: 'Community name and primary domain; NIP-05 addresses use name@domain.' },
  { field: 'domains', value: '{primary, redirects, also}', detail: 'The one name in links and addresses, plus other domains that redirect or alias.' },
  { field: 'site / pass / console', value: 'URLs', detail: 'Apex website, participant (pass) host, and belfry console origin.' },
  { field: 'api', value: 'object', detail: 'base (https://belfry.<domain>/api/v1) plus me, invites, email_code, session, channel_invites, cards, follows, apply, invite_offer, wallet_pass_tokens.' },
  { field: 'relays', value: '{community, groups, signer[]}', detail: 'Community relay, groups relay, and bunker relay list for NIP-46.' },
  { field: 'blossom / git', value: 'URLs', detail: 'Blossom file server and ngit-grasp git server (relay + Git Smart HTTP).' },
  { field: 'nostr', value: '{pubkey, npub}', detail: 'The belfry’s own key: signs its website (nsite) and receives proposals.' },
  { field: 'encrypted', value: '{format}', detail: 'Format 3 = one key per conversation (advertised on every belfry).' },
  { field: 'sign_in.connect', value: '{authorize, token, logout}', detail: 'Sign in with Belfry OAuth 2.0 + PKCE endpoints.' },
  { field: 'sign_in.sessions', value: '{pubkey, npub, relays[], api, skill}', detail: 'name@domain sign-in for non-redirect apps; api = https://belfry.<domain>/api/v1/session.' },
  { field: 'sign_in.login / sign_in.keycast', value: 'URLs', detail: 'Browser sign-in page and legacy Keycast origin (when used).' },
  { field: 'skills', value: 'map role -> URL', detail: 'Markdown skills served under /skills/<name>.md (visitor, steward, website, theme, app, todos, watch, messages, tests, forms).' },
  { field: 'apps', value: 'array', detail: 'Listed apps: {name, url, description}.' },
  { field: 'agents_join', value: '{instructions, api}', detail: 'Agent join instructions (/agents.md) and API base (…/agent-requests).' },
  { field: 'remote_apps', value: '{bunker}', detail: 'Whether POST /api/v1/remote-apps/bunker can work here.' },
  { field: 'sealed / outside / mail / imap / mint / credential', value: 'optional objects', detail: 'Self-join flag, outside-message relays, mail sender, IMAP settings, wallet mint, credential issuer — present only when configured.' },
];

export const BELFRY_JSON_SAMPLE = `{
  "belfry": 1,
  "name": "OpenBelfry",
  "domain": "example.org",
  "domains": {
    "primary": "example.org",
    "redirects": ["www.example.org"],
    "also": []
  },
  "nip05_domain": "example.org",
  "site": "https://example.org",
  "pass": "https://pass.example.org",
  "console": "https://belfry.example.org",
  "api": {
    "base": "https://belfry.example.org/api/v1",
    "me": "https://belfry.example.org/api/v1/me",
    "invites": "https://belfry.example.org/api/v1/invites",
    "email_code": "https://belfry.example.org/api/v1/email-code",
    "session": "https://belfry.example.org/api/v1/session",
    "channel_invites": "https://belfry.example.org/api/v1/channel-invites",
    "follows": "https://belfry.example.org/api/v1/me/follows"
  },
  "relays": {
    "community": "wss://relay.example.org",
    "groups": "wss://groups-relay.example.org",
    "signer": ["wss://bunker.example.org"]
  },
  "blossom": "https://blossom.example.org",
  "nostr": { "pubkey": "<64-hex>", "npub": "npub1..." },
  "encrypted": { "format": 3 },
  "sign_in": {
    "login": "https://belfry.example.org/me/login",
    "connect": {
      "authorize": "https://belfry.example.org/connect/authorize",
      "token": "https://belfry.example.org/connect/token",
      "logout": "https://belfry.example.org/connect/logout"
    },
    "sessions": {
      "pubkey": "<belfry key, hex>",
      "npub": "npub1...",
      "relays": ["wss://bunker.example.org"],
      "api": "https://belfry.example.org/api/v1/session",
      "skill": "https://example.org/skills/app.md"
    }
  },
  "skills": {
    "app": "https://example.org/skills/app.md",
    "theme": "https://example.org/skills/theme.md"
  }
}`;

export const NOSTR_JSON_SAMPLE = `GET https://<domain>/.well-known/nostr.json?name=xavier

{
  "names": { "xavier": "<64-hex pubkey>" },
  "relays": { "<64-hex pubkey>": ["wss://relay.<domain>"] }
}`;

export const NIP98 = {
  kind: 27235,
  header: 'Authorization: Nostr <base64(JSON event)>',
  tags: [
    ['u', 'full request URL (belfry.<domain>/api/v1/<name>, pass.<domain>/api/<name> or <domain>/api/<name>)'],
    ['method', 'GET | POST | PUT | DELETE …'],
    ['payload', 'SHA-256 hex of the request body, when a body is present'],
  ],
  rules: [
    'created_at within 60 seconds',
    'Event id and Schnorr signature verified',
    'u must name one of the belfry’s public URLs for that endpoint',
    'method matches the request',
    'Event id accepted once — replay is refused',
    'JSON APIs use no cookies',
  ],
  example: `Authorization: Nostr eyJpZCI6IjxldmVudCBpZD4iLCJwdWJrZXkiOiI8NjQtaGV4PiIsImNyZWF0ZWRfYXQiOjE3MDAwMDAwMDAsImtpbmQiOjI3MjM1LCJ0YWdzIjpbWyJ1IiwiaHR0cHM6Ly9iZWxmcnkuZXhhbXBsZS5vcmcvYXBpL3YxL21lIl0sWyJtZXRob2QiLCJHRVQiXV0sImNvbnRlbnQiOiIiLCJzaWciOiI8c2lnPiJ9`,
};

export const SESSION_ERRORS = [
  { status: '404', code: 'unknown', detail: 'No member is called that name, or no active membership.' },
  { status: '403', code: 'app_not_approved', detail: 'After the right code: the app is not approved yet; a request went to the admins.' },
  { status: '409', code: 'no_email', detail: 'Member has no e-mail address to send a code to.' },
  { status: '409', code: 'own_key', detail: 'The member holds their own key: use their own signer.' },
  { status: '409', code: 'mismatch', detail: 'Request does not match the pending session conversation.' },
  { status: '409', code: 'key_taken', detail: 'Session key already bound.' },
  { status: '410', code: 'expired', detail: 'The code or request expired.' },
  { status: '422', code: 'invalid', detail: 'Name the address to sign in with: name@domain.' },
  { status: '422', code: 'wrong_code', detail: 'Wrong 6-digit code (includes tries_left).' },
  { status: '429', code: 'too_many', detail: 'Rate limit / too many attempts.' },
  { status: '503', code: 'signer', detail: 'Signer unavailable; try again.' },
];

export const SESSION_HTTP_FLOW = `POST https://belfry.<domain>/api/v1/session
Authorization: Nostr <base64 kind-27235 event, NIP-98 signed with the fresh session key>
Content-Type: application/json

{ "nip05": "xavier@belfry.sh", "app": "https://your.app/" }

→ { "state": "code_sent", "to": "x•••@example.org", "nip05": "xavier@belfry.sh" }

POST https://belfry.<domain>/api/v1/session/verify
Authorization: Nostr <base64 kind-27235 event, same session key>
Content-Type: application/json

{ "code": "123456" }

→ { "state": "open", "bunker_url": "bunker://…", "pubkey": "<member key>", "npub": "npub1…", "nip05": "xavier@belfry.sh" }`;

export const IDEMPOTENCY = {
  clientId: 'Optional client_id: 8–64 chars of A-Za-z0-9-.',
  replay:
    'First 2xx JSON answer is kept 24 h and replayed with X-Belfry-Replayed: 1; a concurrent repeat gets 409 in_progress.',
  noRetain: 'Never retain answers carrying a session (bunker_url).',
  errors:
    'ApiError(status, "fixed_code", "message") returns {"error","message"} with Cache-Control: no-store; CORS headers stay on API errors; relay failure is 503 relay with Retry-After, never an empty 200.',
};
