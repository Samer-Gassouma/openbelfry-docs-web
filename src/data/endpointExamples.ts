export type EndpointAuthType = 'Public' | 'NIP-98' | 'OAuth' | 'Session' | 'Internal';

export interface EndpointExample {
  authType: EndpointAuthType;
  curl: string;
  response: string;
  responseLang?: string;
}

const NIP98_HEADER = '-H "Authorization: Nostr <base64(kind-27235 event)>"';

export const ENDPOINT_EXAMPLES: Record<string, EndpointExample> = {
  'GET /.well-known/belfry.json': {
    authType: 'Public',
    curl: 'curl -sS https://example.org/.well-known/belfry.json | jq',
    responseLang: 'json',
    response: `{
  "belfry": 1,
  "name": "OpenBelfry",
  "domain": "example.org",
  "nip05_domain": "example.org",
  "site": "https://example.org",
  "api": {
    "base": "https://belfry.example.org/api/v1",
    "me": "https://belfry.example.org/api/v1/me",
    "session": "https://belfry.example.org/api/v1/session"
  },
  "relays": {
    "community": "wss://relay.example.org",
    "groups": "wss://groups-relay.example.org",
    "signer": ["wss://bunker.example.org"]
  },
  "encrypted": { "format": 3 },
  "sign_in": {
    "connect": {
      "authorize": "https://belfry.example.org/connect/authorize",
      "token": "https://belfry.example.org/connect/token",
      "logout": "https://belfry.example.org/connect/logout"
    },
    "sessions": {
      "pubkey": "<64-hex belfry pubkey>",
      "npub": "npub1…",
      "relays": ["wss://bunker.example.org"],
      "api": "https://belfry.example.org/api/v1/session"
    }
  }
}`,
  },
  'GET /.well-known/nostr.json?name=<name>': {
    authType: 'Public',
    curl: "curl -sS 'https://example.org/.well-known/nostr.json?name=xavier'",
    responseLang: 'json',
    response: `{
  "names": { "xavier": "<64-hex member pubkey>" },
  "relays": { "<64-hex member pubkey>": ["wss://relay.example.org"] }
}`,
  },
  'GET /health': {
    authType: 'Public',
    curl: 'curl -sS https://pass.example.org/health',
    responseLang: 'json',
    response: `{ "status": "ok" }`,
  },
  'GET /api/me': {
    authType: 'NIP-98',
    curl: `curl -sS https://belfry.example.org/api/v1/me \\\n  ${NIP98_HEADER}`,
    responseLang: 'json',
    response: `{
  "pubkey": "<64-hex>",
  "npub": "npub1…",
  "member": true,
  "steward": false,
  "nip05": "xavier@example.org",
  "email": "xavier@example.org",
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
  },
  'GET /api/me/sessions': {
    authType: 'NIP-98',
    curl: `curl -sS https://belfry.example.org/api/v1/me/sessions \\\n  ${NIP98_HEADER}`,
    responseLang: 'json',
    response: `{
  "sessions": [
    {
      "application_name": "Belfry app",
      "redirect_origin": "https://chat.example.org",
      "bunker_pubkey": "<64-hex>",
      "client_pubkey": "<64-hex>",
      "created_at": "2026-12-01T10:00:00Z",
      "last_activity": "2026-12-21T09:30:00Z",
      "activity_count": 42
    }
  ]
}`,
  },
  'POST /api/me/sessions/revoke': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/me/sessions/revoke \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"bunker_pubkey":"<64-hex>"}'`,
    responseLang: 'json',
    response: `{ "state": "revoked" }`,
  },
  'GET /api/me/follows': {
    authType: 'NIP-98',
    curl: `curl -sS https://belfry.example.org/api/v1/me/follows \\\n  ${NIP98_HEADER}`,
    responseLang: 'json',
    response: `{
  "email": "xavier@example.org",
  "follows": [
    { "channel": "general", "frequency": "weekly", "state": "active" }
  ]
}`,
  },
  'POST /api/session': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/session \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"nip05":"xavier@example.org","app":"https://your.app/","client":"my-bot"}'`,
    responseLang: 'json',
    response: `{
  "state": "code_sent",
  "to": "x•••@example.org",
  "nip05": "xavier@example.org"
}`,
  },
  'POST /api/session/verify': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/session/verify \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"code":"123456"}'`,
    responseLang: 'json',
    response: `{
  "state": "open",
  "bunker_url": "bunker://<connection-pubkey>?relay=wss%3A%2F%2Fbunker.example.org&secret=<secret>",
  "pubkey": "<64-hex>",
  "npub": "npub1…",
  "nip05": "xavier@example.org"
}`,
  },
  'POST /api/whois': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/whois \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"pubkeys":["<64-hex>"]}'`,
    responseLang: 'json',
    response: `{
  "people": { "<64-hex>": "member" },
  "roles": { "<64-hex>": "member" },
  "testers": []
}`,
  },
  'POST /api/email-code': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/email-code \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"email":"xavier@example.org"}'`,
    responseLang: 'json',
    response: `{ "state": "sent", "expires_at": 1790000000 }`,
  },
  'GET /api/invites': {
    authType: 'NIP-98',
    curl: `curl -sS https://belfry.example.org/api/v1/invites \\\n  ${NIP98_HEADER}`,
    responseLang: 'json',
    response: `{ "steward": false, "invites": [] }`,
  },
  'GET /api/channel-invites/<token>': {
    authType: 'Public',
    curl: 'curl -sS https://belfry.example.org/api/v1/channel-invites/<token>',
    responseLang: 'json',
    response: `{
  "community": "OpenBelfry",
  "channel": "general",
  "channel_name": "General",
  "about": "",
  "inviter": "Xavier",
  "state": "open",
  "days": 30,
  "role": null
}`,
  },
  'POST /api/guest/save': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/guest/save \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"email":"guest@example.org","name":"Guest"}'`,
    responseLang: 'json',
    response: `{ "sent": true }  // HTTP 202; next: POST /api/guest/save/verify {"email","code","name"}`,
  },
  'POST /api/username': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/username \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"username":"xavier"}'`,
    responseLang: 'json',
    response: `{ "username": "xavier", "nip05": "xavier@example.org" }`,
  },
  'POST /api/admins': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/admins \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"pubkey":"<64-hex>","admin":true}'`,
    responseLang: 'json',
    response: `{ "ok": true, "admins": ["<64-hex>"] }`,
  },
  'GET /api/places': {
    authType: 'Public',
    curl: "curl -sS 'https://belfry.example.org/api/v1/places?q=Ghent&limit=8'",
    responseLang: 'json',
    response: `{
  "places": [
    {
      "id": "gn:2797656",
      "name": "Ghent",
      "region": "Flemish Region",
      "country": "BE",
      "lat": 51.05,
      "lon": 3.72
    }
  ],
  "attribution": "Places: GeoNames (CC BY 4.0)"
}`,
  },
  'POST /api/website/publish': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/website/publish \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"ref":"nsite:<npub>","message":"<64-hex>"}'`,
    responseLang: 'json',
    response: `{
  "ok": true,
  "files": 42,
  "paths": [],
  "added": 42,
  "changed": 0,
  "removed": 0,
  "preview": "https://preview.example.org/v/<code>",
  "summary": "",
  "screenshots": []
}`,
  },
  'POST /api/agent-requests': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/agent-requests \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"name":"Research agent","about":"Reads public docs"}'`,
    responseLang: 'json',
    response: `{ "id": 17, "state": "pending" }  // HTTP 202 when new; state checked via POST /api/v1/agent-requests/me`,
  },
  'POST /api/nostr': {
    authType: 'OAuth',
    curl: `curl -sS -X POST https://apps.example.org/api/nostr \\\n  -H "Authorization: Bearer <access_token>" \\\n  -H "Content-Type: application/json" \\\n  -d '{"method":"get_public_key","params":[]}'`,
    responseLang: 'json',
    response: `{ "result": "<64-hex member pubkey>" }`,
  },
  'GET /api/oauth/authorize': {
    authType: 'OAuth',
    curl: `curl -i 'https://apps.example.org/api/oauth/authorize?client_id=my-app&redirect_uri=https%3A%2F%2Fyour.app%2Fcallback&state=abc&code_challenge=<S256>&code_challenge_method=S256'`,
    responseLang: 'http',
    response: `HTTP/1.1 302 Found
Location: https://belfry.example.org/connect/authorize?client_id=my-app&redirect_uri=https%3A%2F%2Fyour.app%2Fcallback&state=abc&code_challenge=<S256>&code_challenge_method=S256`,
  },
  'POST /api/oauth/token': {
    authType: 'OAuth',
    curl: `curl -sS -X POST https://apps.example.org/api/oauth/token \\\n  -H "Content-Type: application/json" \\\n  -d '{"grant_type":"authorization_code","code":"<code>","client_id":"my-app","redirect_uri":"https://your.app/callback","code_verifier":"<verifier>"}'`,
    responseLang: 'json',
    response: `{
  "access_token": "<bearer token>",
  "refresh_token": "<single-use rotating token>",
  "token_type": "Bearer",
  "expires_in": 3600,
  "pubkey": "<64-hex>",
  "scope": "policy:belfry-event",
  "bunker_url": "bunker://<connection-pubkey>?relay=wss%3A%2F%2Fbunker.example.org&secret=<secret>"
}`,
  },
  'POST /api/oauth/revoke': {
    authType: 'OAuth',
    curl: `curl -sS -X POST https://apps.example.org/api/oauth/revoke \\\n  -H "Content-Type: application/json" \\\n  -d '{"token":"<access-or-refresh-token>"}'`,
    responseLang: 'json',
    response: `{}`,
  },
  'GET /api/auth/oidc/logout': {
    authType: 'OAuth',
    curl: `curl -i 'https://apps.example.org/api/auth/oidc/logout?return_to=https%3A%2F%2Fyour.app%2F'`,
    responseLang: 'http',
    response: `HTTP/1.1 303 See Other
Location: https://belfry.example.org/connect/logout?return_to=https%3A%2F%2Fyour.app%2F`,
  },
  'GET /connect/authorize': {
    authType: 'OAuth',
    curl: `curl -i 'https://belfry.example.org/connect/authorize?client_id=openbelfry-nextjs-starter&redirect_uri=http%3A%2F%2Flocalhost%3A3000%2Fapi%2Fauth%2Fcallback&state=<state>&code_challenge=<S256>&code_challenge_method=S256'`,
    responseLang: 'http',
    response: `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html>… Sign in with example.org … (e-mail + 6-digit code, passkey, or Continue)
# prompt=none: 302 back with ?code&state when approved + signed in;
#               302 ?error=login_required&state when approved + signed out;
#               403 HTML page when the app/redirect_uri is not approved.`,
  },
  'POST /connect/token': {
    authType: 'OAuth',
    curl: `curl -sS -X POST https://belfry.example.org/connect/token \\\n  -H "Content-Type: application/json" \\\n  -d '{"grant_type":"authorization_code","code":"<code>","client_id":"openbelfry-nextjs-starter","redirect_uri":"http://localhost:3000/api/auth/callback","code_verifier":"<verifier>"}'`,
    responseLang: 'json',
    response: `{
  "bunker_url": "bunker://<connection-pubkey>?relay=wss%3A%2F%2Fbunker.example.org&secret=<secret>",
  "token_type": "bunker",
  "pubkey": "<64-hex>",
  "npub": "npub1…"
}
// errors: HTTP 400/403/409 {"error":"invalid_grant"|"app_not_approved"|"own_key"|"key_taken"|"invalid_request"}`,
  },
  'POST /connect/revoke': {
    authType: 'OAuth',
    curl: 'curl -sS -X POST https://belfry.example.org/connect/revoke',
    responseLang: 'json',
    response: `{ "state": "ok" }`,
  },
  'GET /connect/logout': {
    authType: 'Session',
    curl: `curl -i 'https://belfry.example.org/connect/logout?return_to=https%3A%2F%2Fyour.app%2F' \\\n  -b cookies.txt`,
    responseLang: 'http',
    response: `HTTP/1.1 303 See Other
Location: https://your.app/
# return_to is honored only when that app address is approved; otherwise "/"`,
  },
  'POST /connect/send, /connect/verify, /connect/continue, /connect/approve': {
    authType: 'Session',
    curl: `curl -sS -X POST https://belfry.example.org/console/connect/send \\\n  -H "Content-Type: application/json" \\\n  -H "Origin: https://belfry.example.org" \\\n  -b cookies.txt \\\n  -d '{"flow":"<flow id>","csrf":"<csrf>","email":"xavier@example.org"}'`,
    responseLang: 'json',
    response: `{ "to": "xavier@example.org" }
// verify: {"flow","csrf","code"} -> {"next":"in","to":"redirect..."} or {"next":"pending","others":0}
// continue: {"flow","csrf"} -> outcome using known_member; approve: {"flow","csrf"} -> {"next":"in","to":"..."}`,
  },
  'GET /me/login': {
    authType: 'Session',
    curl: 'curl -i https://belfry.example.org/me/login',
    responseLang: 'http',
    response: `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html>… Console sign-in (PASS_SIGNIN=belfry): e-mail, then 6-digit mailed code or passkey …
# Steps: POST /me/login/send, /me/login/verify, /me/login/passkey/options, /me/login/passkey/verify`,
  },
  'GET /invite/<token>': {
    authType: 'Public',
    curl: 'curl -i https://belfry.example.org/invite/<token>',
    responseLang: 'http',
    response: `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html>… membership invite: name + e-mail, confirmation by mail, then opens membership …`,
  },
  'GET /apply': {
    authType: 'Public',
    curl: 'curl -i https://example.org/apply',
    responseLang: 'http',
    response: `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html>… apply to join …
# API: /api/apply/start, /api/apply/verify, /api/apply/status (NIP-98), /api/login/start, /api/login/verify`,
  },
  'GET /events/<link>': {
    authType: 'Public',
    curl: 'curl -i https://example.org/events/<link>',
    responseLang: 'http',
    response: `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html>… public event page …
# Also: GET /events/<link>.ics (text/calendar attachment), GET /events/<link>/cover`,
  },
  'POST /api/events/<link>/chat': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/events/<link>/chat \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"content":"See you there","client_id":"event-chat-0001"}'`,
    responseLang: 'json',
    response: `{
  "id": "<event id>",
  "pubkey": "<64-hex>",
  "created_at": 1790000000,
  "content": "See you there"
}
// HTTP 201; reads: GET .../chat, .../photos, .../links, .../participants (public)`,
  },
  'GET /check/<token>': {
    authType: 'Public',
    curl: 'curl -i https://pass.example.org/check/<token>',
    responseLang: 'http',
    response: `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html>… door check page: tier/validity for a QR token (pass id.expiry.HMAC, TTL 90 s), never a name …`,
  },
  'GET /me': {
    authType: 'Session',
    curl: 'curl -i https://pass.example.org/me -b pass-cookies.txt',
    responseLang: 'http',
    response: `HTTP/1.1 200 OK
Content-Type: text/html; charset=utf-8

<!doctype html>… pass on the phone: tier, dates, QR renewed every 30 s …`,
  },
  'GET /api/v1/guardrail/me': {
    authType: 'NIP-98',
    curl: `curl -sS https://belfry.example.org/api/v1/guardrail/me \\\n  ${NIP98_HEADER}`,
    responseLang: 'json',
    response: `{
  "pubkey": "<64-hex>",
  "name": "Xavier",
  "belfry_role": "member",
  "is_admin": false,
  "active": true,
  "guardrail_role": "member",
  "policy": {
    "allowed_paths": [],
    "denied_paths": [],
    "actions": ["file_read", "file_write", "git_commit"],
    "read_only_elsewhere": true,
    "allowed_commands": [],
    "data_tier": "synthetic_only",
    "allowed_synthetic_datasets": []
  },
  "agents": []
}`,
  },
  'GET /api/v1/guardrail/status': {
    authType: 'NIP-98',
    curl: `curl -sS https://belfry.example.org/api/v1/guardrail/status \\\n  ${NIP98_HEADER}`,
    responseLang: 'json',
    response: `{
  "ok": true,
  "service": "agentguard",
  "dev_mode": false,
  "guardd": { "reachable": true, "url": "http://127.0.0.1:8300" },
  "counts": { "agents": 2, "audit_allow": 120, "audit_deny": 7 },
  "policies": {},
  "timestamp": "2026-12-21T10:00:00Z"
}`,
  },
  'GET /api/v1/guardrail/agents': {
    authType: 'NIP-98',
    curl: `curl -sS 'https://belfry.example.org/api/v1/guardrail/agents?active=true' \\\n  ${NIP98_HEADER}`,
    responseLang: 'json',
    response: `{
  "agents": [
    {
      "pubkey": "<64-hex agent pubkey>",
      "agent_id": "agent-1a2b3c4d",
      "role": "reader",
      "data_tier": "synthetic_only",
      "allowed_synthetic_datasets": ["events"],
      "allowed_paths": [],
      "overrides": { "data_tier": null, "allowed_paths": null }
    }
  ],
  "count": 1
}`,
  },
  'GET /api/v1/guardrail/jit': {
    authType: 'NIP-98',
    curl: `curl -sS 'https://belfry.example.org/api/v1/guardrail/jit?state=pending' \\\n  ${NIP98_HEADER}`,
    responseLang: 'json',
    response: `{
  "jit_requests": [
    {
      "id": "jit_1",
      "agent_id": "agent-1a2b3c4d",
      "pubkey": "<64-hex agent pubkey>",
      "action": "file_write",
      "target": "src/config.ts",
      "reason": "Fix typo",
      "state": "pending",
      "ttl_seconds": 300
    }
  ],
  "count": 1
}`,
  },
  'POST /api/v1/guardrail/check': {
    authType: 'NIP-98',
    curl: `curl -sS -X POST https://belfry.example.org/api/v1/guardrail/check \\\n  ${NIP98_HEADER} \\\n  -H "Content-Type: application/json" \\\n  -d '{"agent_id":"agent-1a2b3c4d","pubkey":"<64-hex agent pubkey>","action":"file_read","target":"README.md"}'`,
    responseLang: 'json',
    response: `{
  "decision": "allow",
  "reason": "Allowed by role policy.",
  "rule_id": "rbac.reader.allow.file_read",
  "matched_role": "reader",
  "jit_grant_id": null,
  "injection_detected": false,
  "audit_id": "aud_1",
  "timestamp": "2026-12-21T10:00:01Z"
}`,
  },
  'GET /api/v1/guardrail/owners/{pubkey}': {
    authType: 'Internal',
    curl: `curl -sS https://belfry.example.org/api/v1/guardrail/owners/<64-hex> \\\n  -H "Authorization: Bearer $GUARDRAIL_OWNER_CHECK_TOKEN"`,
    responseLang: 'json',
    response: `{ "pubkey": "<64-hex>", "active": true }`,
  },
  'PUT /upload': {
    authType: 'NIP-98',
    curl: `curl -sS -X PUT https://blossom.example.org/upload \\\n  -H "Authorization: Nostr <base64(kind-24242 BUD-02 event)>" \\\n  -H "Content-Type: image/png" \\\n  -H "Content-Length: <bytes>" \\\n  --data-binary @image.png`,
    responseLang: 'json',
    response: `{
  "url": "https://blossom.example.org/<sha256>",
  "sha256": "<64-hex>",
  "size": 12345,
  "type": "image/png",
  "uploaded": 1790000000
}
// 401 no/bad BUD-02 auth; 403 valid auth but no active pass or wrong verb; 25 MB body cap`,
  },
  'WS / (Nostr relay, NIP-42 AUTH)': {
    authType: 'Session',
    curl: `# WebSocket relay — connect with any Nostr client, authenticate with NIP-42.
curl -i -N --http1.1 \\
  -H "Connection: Upgrade" -H "Upgrade: websocket" \\
  -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" \\
  https://relay.example.org/`,
    responseLang: 'http',
    response: `HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade

# After AUTH (kind 22242): send ["REQ","sub",{"kinds":[8570,8571,8572],"#p":["<64-hex>"]}]`,
  },
  'WS / (NIP-29 groups relay)': {
    authType: 'Session',
    curl: `# WebSocket NIP-29 relay (zooid) — NIP-42 AUTH required before reading groups.
curl -i -N --http1.1 \\
  -H "Connection: Upgrade" -H "Upgrade: websocket" \\
  -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" \\
  https://groups-relay.example.org/`,
    responseLang: 'http',
    response: `HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade

# Channels, groups, event chats; member API only at internal groups-relay:3334`,
  },
  'WS / (NIP-46 bunker relay)': {
    authType: 'Public',
    curl: `# WebSocket relay open to any key; carries NIP-46 kind 24133 p-tagged to a connection key.
curl -i -N --http1.1 \\
  -H "Connection: Upgrade" -H "Upgrade: websocket" \\
  -H "Sec-WebSocket-Version: 13" -H "Sec-WebSocket-Key: dGhlIHNhbXBsZSBub25jZQ==" \\
  https://bunker.example.org/`,
    responseLang: 'http',
    response: `HTTP/1.1 101 Switching Protocols
Upgrade: websocket
Connection: Upgrade

# Apps use nostr-tools BunkerSigner against the returned bunker:// URL`,
  },
  'PUT /accounts/{vine_id}': {
    authType: 'Internal',
    curl: `curl -sS -X PUT http://signer-api:8200/accounts/odoo-partner-1 \\\n  -H "Authorization: Bearer $SIGNER_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d '{"username":"xavier"}'`,
    responseLang: 'json',
    response: `{
  "vine_id": "odoo-partner-1",
  "pubkey": "<64-hex>",
  "custody": "derived",
  "key_version": 1,
  "status": "active",
  "username": "xavier"
}`,
  },
  'POST /accounts/{vine_id}/connections': {
    authType: 'Internal',
    curl: `curl -sS -X POST http://signer-api:8200/accounts/odoo-partner-1/connections \\\n  -H "Authorization: Bearer $SIGNER_TOKEN" \\\n  -H "Content-Type: application/json" \\\n  -d '{"app":"Belfry app · Firefox","client_pubkey":"<64-hex>","scope":"own","kind":"nip46"}'`,
    responseLang: 'json',
    response: `{
  "id": "conn_1",
  "bunker_url": "bunker://<connection-pubkey>?relay=wss://bunker.example.org&secret=<secret>",
  "bunker_pubkey": "<64-hex>",
  "pubkey": "<64-hex>",
  "app": "Belfry app · Firefox",
  "scope": "own",
  "kind": "nip46",
  "decrypt": false,
  "origin": "https://chat.example.org",
  "created_at": 1790000000,
  "client_pubkey": "<64-hex>"
}`,
  },
};
