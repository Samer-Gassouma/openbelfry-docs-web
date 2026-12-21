import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { SkillViewer } from '../components/SkillViewer';
import { VideoWalkthrough } from '../components/VideoWalkthrough';
import { videoBySection } from '../data/videos';

const ENDPOINT_MODULE_CODE = `# services/onboarding/belfry_onboarding/ping.py
from __future__ import annotations

import json
from typing import Any

from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from starlette.concurrency import run_in_threadpool

from . import holder_invites, retries
from .holder_invites import ApiError


def register(app: FastAPI) -> None:
    @app.post("/api/ping")
    @retries.repeatable
    async def ping(request: Request) -> JSONResponse:
        raw = await request.body()
        services = request.app.state.services
        # NIP-98 check: kind 27235, u/method/payload tags, 60 s window, single-use id.
        # Returns the signing pubkey or raises ApiError(401, "unauthorized", ...).
        who = await run_in_threadpool(
            holder_invites.authenticate,
            services,
            request.app.state.api_seen,
            request.headers.get("authorization"),
            "POST",
            "/api/ping",
            raw,
        )

        try:
            data: Any = json.loads(raw or b"{}")
        except ValueError as exc:
            raise ApiError(400, "invalid_json", "Send a JSON object.") from exc
        if not isinstance(data, dict):
            raise ApiError(400, "invalid_json", "Send a JSON object.")

        # Idempotent write: optional client_id (8-64 [A-Za-z0-9-]). Replays the first 2xx
        # answer for 24 h with X-Belfry-Replayed: 1; concurrent repeat -> 409 in_progress.
        await retries.begin(request, who, data)

        return JSONResponse(
            {"ok": True, "pubkey": who},
            headers={"Cache-Control": "no-store"},
        )`;

const ENDPOINT_TEST_CODE = `# services/onboarding/tests/test_ping.py
from fastapi.testclient import TestClient

from belfry_onboarding.app import create_app


def test_ping_requires_nip98(services):
    with TestClient(create_app(services)) as client:
        response = client.post("/api/ping", json={})
        assert response.status_code == 401
        assert response.json()["error"] == "unauthorized"


# Signed + idempotent requests: reuse the NIP-98 helper pattern from
# tests/test_holder_invites.py (nip98, post) against TestClient(create_app(services)).
# Cover: auth rejection, replay with client_id, fixed error codes, CORS on errors;
# use reserved domains (*.test, *.invalid) and never real PII.`;

const CADDY_STEPS = [
  'Add the service to server/infra/docker-compose.yml with its dev host port mapping (for example ports: ["3610:8080"]), hardened settings (read_only, tmpfs, security_opt, pids_limit, cap_drop), a healthcheck, and networks: [edge] if browsers reach it through Caddy. Production does not publish it: docker-compose.prod.yml overrides ports with ports: !reset [] and Caddy proxies over the Compose network.',
  'Add a site block in server/infra/proxy/Caddyfile for myapp.{$BELFRY_DOMAIN}: import security (TLS via CADDY_TLS_ARG/ACME_EMAIL, HSTS, nosniff, Referrer-Policy, X-Frame-Options), optional import csp for browser apps, optional import limit for unauthenticated endpoints, optional import admin_only for management paths, then reverse_proxy myapp:<container-port> { header_up X-Forwarded-For {client_ip} }.',
  'Point DNS (A/AAAA) for myapp.<domain> at the belfry host. Caddy obtains the certificate automatically; every hostname in the Caddyfile needs its DNS record before TLS can succeed.',
  'Keep secrets in server/infra/secrets/<lowercase_name> and reference them under the service’s secrets: list (never in .env or git); put non-secret URLs/settings in infra/.env. Update infra/README.md and the bootstrap scripts when a new token is needed.',
  'For a static app served by onboarding under <domain>/<name>/ (belfry app install writes route files) or the OSV app suite, also register it in OSV_APPS / EXTRA_APPS and apps.<domain> as appropriate. Keep the Caddyfile’s (osv-app) snippet so disabled apps redirect cleanly.',
  'Validate and smoke-test: docker compose -f infra/docker-compose.yml config, then the same with -f infra/docker-compose.prod.yml, validate the Caddyfile with the proxy image, run make up-app and make smoke, and curl the new hostname over HTTPS including rate-limit / admin_only behavior.',
];

const CADDY_SNIPPET = `# server/infra/proxy/Caddyfile — behind Caddy only
# Optional per-IP limit for unauthenticated endpoints (see snippet (limit)):
# import limit myapp 120 1m /myapp/*

myapp.{$BELFRY_DOMAIN} {
    import security
    # Optional CSP for a browser app (see snippet (csp)):
    # import csp "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; connect-src 'self' https://apps.{$BELFRY_DOMAIN} wss://relay.{$BELFRY_DOMAIN} wss://bunker.{$BELFRY_DOMAIN}"
    # Optional admin-only paths from ADMIN_NETS (see snippet (admin_only)):
    # import admin_only /admin/*

    reverse_proxy myapp:8080 {
        header_up X-Forwarded-For {client_ip}
    }
}`;

const CADDY_COMPOSE_SNIPPET = `# server/infra/docker-compose.yml (dev host port; prod override resets ports)
services:
  myapp:
    profiles: ["osv-apps", "app-myapp"]   # or ["app"] for a core service
    build: ../services/myapp             # or ./apps/myapp
    read_only: true
    tmpfs: ["/tmp"]
    security_opt: ["no-new-privileges:true"]
    pids_limit: 1024
    cap_drop: [ALL]
    group_add: ["10001"]
    secrets: [myapp_secret]              # file: ./secrets/myapp_secret (mode 640, group 10001)
    networks: [edge]
    ports: ["3610:8080"]                 # dev only; production overlay sets !reset []

# server/infra/docker-compose.prod.yml
  myapp:
    ports: !reset []
    restart: unless-stopped`;

const CHAT_VIEW_CODE = `// chat/src/ui/Ping.tsx
import { useEffect, useState } from 'react'
import { BELFRY } from '../config'
import { belfryFetch } from '../core/net'

export function PingView() {
  const [ok, setOk] = useState<boolean | null>(null)

  useEffect(() => {
    void belfryFetch(\`\${BELFRY.api}/ping\`)
      .then((r) => r.json())
      .then((b) => setOk(b.ok === true))
      .catch(() => setOk(false))
  }, [])

  return (
    <div className="screen">
      <h2>Belfry</h2>
      <p>{ok === null ? 'Checking…' : ok ? 'Reachable' : 'Not reachable'}</p>
    </div>
  )
}`;

const CHAT_ROUTE_WIRING = `// chat/src/ui/App.tsx — lazy view + <Village> route dispatch
const PingView = lazyOf(() => import('./Ping'), 'PingView')

// inside the <Village> route dispatch:
else if (section === 'ping') view = <PingView />

// Navigate with go('ping') from chat/src/ui/common.tsx (hash route #/ping).
// Use a direct useRoute() check in App() only for routes that must work before login.`;

const SKILL_INSTALL = `# One-command skill install paths (run from the docs-skill kit checkout)
KIT=/path/to/openbelfry-docs-skill
REPO=/path/to/open-belfry/server          # or /path/to/open-belfry/chat

# Shared kit docs + repo-root agent instructions
mkdir -p "$REPO/.openbelfry"
cp "$KIT/ARCHITECTURE.md" "$KIT/CONTRIBUTING.md" "$KIT/SKILL.md" "$REPO/.openbelfry/"
cp "$KIT/AGENTS.md" "$REPO/AGENTS.md"

# Cursor: project skill at .cursor/skills/openbelfry/SKILL.md
mkdir -p "$REPO/.cursor/skills/openbelfry" "$REPO/.cursor/rules"
cp "$KIT/SKILL.md" "$REPO/.cursor/skills/openbelfry/SKILL.md"
{ printf '%s\\n' '---' 'description: OpenBelfry contributor rules' 'alwaysApply: true' '---'; cat "$KIT/AGENTS.md"; } > "$REPO/.cursor/rules/openbelfry.mdc"

# Claude Code: project skill at .claude/skills/openbelfry/SKILL.md + @AGENTS.md import
mkdir -p "$REPO/.claude/skills/openbelfry"
cp "$KIT/SKILL.md" "$REPO/.claude/skills/openbelfry/SKILL.md"
if [ -f "$REPO/CLAUDE.md" ]; then
  grep -qxF '@AGENTS.md' "$REPO/CLAUDE.md" || echo '@AGENTS.md' >> "$REPO/CLAUDE.md"
else
  printf '@AGENTS.md\\n' > "$REPO/CLAUDE.md"
fi

# Cursor one-liner only:
#   mkdir -p "$REPO/.cursor/skills/openbelfry" && cp "$KIT/SKILL.md" "$REPO/.cursor/skills/openbelfry/SKILL.md"
# Claude Code one-liner only:
#   mkdir -p "$REPO/.claude/skills/openbelfry" && cp "$KIT/SKILL.md" "$REPO/.claude/skills/openbelfry/SKILL.md"`;

const CLONE_COMMANDS = `git clone https://github.com/open-belfry/server.git
git clone https://github.com/open-belfry/chat.git`;

const ONBOARDING_DIRECT = `cd server/services/onboarding
python3.12 -m venv .venv
. .venv/bin/activate
pip install -e '.[dev]'
uvicorn belfry_onboarding.app:app --port 8100 --http h11`;

const COMPOSE_COMMANDS = `make up          # postgres, odoo, authentik, keycast, relay (not onboarding)
make bootstrap   # databases/users/tokens/secrets
make up-app      # build + start onboarding and apps
make smoke       # end-to-end check
make down        # keep volumes; make logs follows logs`;

const CHAT_COMMANDS = `cd chat
npm install
npm run dev      # vite --host`;

const VERIFY_COMMANDS = `# Onboarding (from services/onboarding; or \`make test-onboarding\` from repo root)
pytest
BELFRY_TEST_SIGNER=belfry pytest
ruff check . && ruff format --check .

# Signer (from services/signer)
cargo test
cargo clippy --all-targets -- -D warnings
BUNKER_TEST_RELAY=ws://127.0.0.1:7791 cargo test -- --ignored

# Chat (from chat root)
npm run typecheck && npm run build
VITE_THEME=belfry npx vite build
node tools/vectors/check.mjs`;

const PREREQS = [
  'Docker with Compose v2, make, curl, jq, python3, openssl, about 6 GB RAM for the full local stack.',
  'Python 3.12+ for services/onboarding (repo docs use python3.12 -m venv + pip; uv is fine if you use it).',
  'Node 20+ and npm for chat.',
  'Rust/Cargo for services/signer.',
  'pytest/ruff come from the onboarding dev extra (pip install -e \'.[dev]\').',
];

const ENDPOINT_STEPS = [
  {
    title: 'Contract first',
    body: 'Read the relevant docs/requirements/*.md and docs/*.md. Never invent a kind, tag, or endpoint in one platform: write the contract and shared vectors before shipping; prefer an existing NIP.',
  },
  {
    title: 'Create a module',
    body: 'Create services/onboarding/belfry_onboarding/<name>.py exposing register(app: FastAPI) -> None. Define routes at /api/<name>; belfry.<domain>/api/v1/<name> is rewritten to /api/<name> by console.map_host (console.py). Use run_in_threadpool for blocking I/O.',
  },
  {
    title: 'Authenticate',
    body: 'For signed calls, read the raw body and call holder_invites.authenticate(svc, request.app.state.api_seen, request.headers.get("authorization"), method, "/api/<name>", body); it returns the signing pubkey. It checks NIP-98 kind 27235, id/signature, created_at within 60 s, method, u (including belfry.<domain>/api/v1/...), payload SHA-256, and single-use event ids. Check active membership/pass with register helpers when the call requires a member.',
  },
  {
    title: 'Make writes idempotent',
    body: 'Annotate the handler with @retries.repeatable; after signature and JSON parsing call await retries.begin(request, who, data) (retries.py). Optional client_id is 8–64 chars of A-Za-z0-9-; first 2xx JSON answer is kept 24 h and replayed with X-Belfry-Replayed: 1; concurrent repeat is 409 in_progress. Never retain answers carrying a session (bunker_url). See docs/retries.md.',
  },
  {
    title: 'Errors and CORS',
    body: 'Parse JSON strictly (400 invalid_json for non-objects) and raise ApiError(status, "fixed_code", "message") (holder_invites.py). Its handler returns {"error", "message"} with Cache-Control: no-store; the /api/* CORS middleware in discovery.py keeps CORS headers on API errors. A relay failure must be 503 relay with Retry-After, never an empty 200 (retries.strictly/run). Log no secrets, tokens, full e-mails, or member PII.',
  },
  {
    title: 'Register it',
    body: 'Register it in create_app() in belfry_onboarding/app.py beside existing calls such as places.register(app). holder_invites.register(app) must remain (it installs api_seen and the ApiError handler); discovery.register(app) installs /api/* CORS.',
  },
  {
    title: 'Test',
    body: 'Test in services/onboarding/tests/test_<name>.py. Use the TestClient(create_app(services)) fixture pattern and in-memory fakes (tests/fakes.py); for the own-register path use SQLite Register as in tests/test_places.py (rsvc). Sign NIP-98 requests with the helper pattern in tests/test_holder_invites.py (nip98, post). Cover auth rejection, replay/client_id, fixed error codes, CORS on errors, and use reserved domains (*.test, *.invalid) with no real PII.',
  },
  {
    title: 'Run targeted tests, then the checks',
    body: 'Run pytest tests/test_<name>.py, then the full pytest and ruff check . && ruff format --check . commands below.',
  },
];

const CHAT_STEPS = [
  {
    title: 'Logic lives in chat/src/core/',
    body: 'No UI: models, store, IndexedDB, outbox, actions, encryption, auth. Put reusable logic there; the UI calls it. Use belfryFetch (src/core/net.ts) for public/time-bounded calls and signedFetch (src/core/sync.ts) for NIP-98 JSON APIs; keep offline-first outbox behavior.',
  },
  {
    title: 'Create the screen',
    body: 'Create chat/src/ui/<Name>.tsx (React + TypeScript). Read routes with useRoute() and navigate with go("...") from src/ui/common.tsx; routes are hash paths (#/...).',
  },
  {
    title: 'Wire the route',
    body: 'Wire the route in chat/src/ui/App.tsx: lazy-load with the existing lazyOf(() => import("./<Name>"), "<Export>") helper, then add an else if (section === "<route>") view = <... /> branch in the <Village> route dispatch. Add direct useRoute() checks only for routes that must work before login.',
  },
  {
    title: 'Follow UI rules',
    body: 'No npub, hex key, group/event id, or token as text (UI-30…35): use names, "Somebody", neutral placeholders; event links use slugs; the belfry’s service keys never show as people; in-app links render as preview boxes. Never render text from the URL. No member PII.',
  },
  {
    title: 'Verify',
    body: 'Run npm run typecheck, npm run build, and VITE_THEME=belfry npx vite build when touching config/theme/index. If model or wire behavior changed, run node tools/vectors/check.mjs. Try the screen with npm run dev (?backend=demo keeps data local).',
  },
];

const INVARIANTS = [
  {
    tag: 'Keys · PRIV-30',
    text: 'Private keys never leave the device that made them or services/signer. No export/import or “move to my own key”. No secrets in code, URLs, logs, or commits (PRIV-31).',
  },
  {
    tag: 'API · SRV-40…42',
    text: 'Every endpoint returns fixed JSON {"error", "message"} codes; /api/* CORS stays on errors; relay failure is 503 relay with Retry-After, never an empty 200; NIP-98 on signed calls; idempotent creates (client_id); session endpoints only for chat/approved apps.',
  },
  {
    tag: 'NIP-98',
    text: 'Authorization: Nostr <base64 kind-27235 event>; u, method, payload (body SHA-256) tags; timestamp within 60 s; single-use event id; no cookies for JSON APIs.',
  },
  {
    tag: 'Privacy/UI · UI-30…35',
    text: 'Never show npub, hex keys, group/event ids, or tokens as text; use names, slugs, “Somebody”, neutral placeholders; in-app links are preview boxes; never render text from the URL; no member PII in code, tests, fixtures, or logs (fixtures use *.test/*.invalid).',
  },
  {
    tag: 'Wire contracts',
    text: 'Do not invent a format in one platform. Update server/docs/*.md and shared vectors (chat/vectors/, services/signer/vectors/limits.json) before code; prefer existing NIPs.',
  },
  {
    tag: 'E2EE format 3',
    text: 'One conversation key per conversation; device lists kind 8570; envelopes 8571; messages 8572; key packs 8573; asks/answers 8574/8575. Identity keys do not decrypt conversations.',
  },
  {
    tag: 'No community look · SRV-3',
    text: 'Base theme only; looks are theme folders.',
  },
  {
    tag: 'Idempotency',
    text: 'client_id is 8–64 [A-Za-z0-9-]; first 2xx JSON answer kept 24 h and replayed with X-Belfry-Replayed: 1; never retain answers with bunker_url.',
  },
];

const GIT_RULES = [
  'main is protected. Branch from updated main (feat/..., fix/...); keep commits small and atomic with tests included; imperative subject, short why; no co-author trailers. Stage files by path, never git add -A.',
  'Never commit infra/.env, infra/secrets/, keys, custody seeds, *.sqlite*, dist/, node_modules/, tsconfig.tsbuildinfo, or generated test/vector bundles.',
  'A PR states which requirement/contract it serves, commands run and results, and any deploy-time action (env vars, CLI steps, migrations).',
  'SRV-40…42: fixed JSON error codes, CORS also on errors, 503 relay instead of empty 200, NIP-98 on every signed call, idempotent creates; session endpoints serve only the chat and approved apps.',
  'PRIV-30: a private key never leaves the machine that made it. No key export/import or “move to my own key”; keys live only in the signer (or on the device that made them). Never print secrets (PRIV-31).',
  'No PII in code, fixtures, tests, logs, or pages; never log full e-mail addresses or tokens. Never render text from a URL.',
  'Wire formats are shared contracts with vectors (chat/vectors/, services/signer/vectors/limits.json, onboarding vector tests); do not change a kind, tag, or endpoint without the contract and all-platform vectors.',
  'Keep community-specific look out of code (SRV-3: one base theme, looks are theme folders).',
];

export function Contributing() {
  const video = videoBySection('contributing');
  return (
    <div className="section">
      <PageHeader
        num="06"
        kicker="Contributor Guide & SKILL.md"
        title="Change the core without breaking the contracts."
        lead={
          <>
            Core repos: <code>open-belfry/server</code> (onboarding API, signer, relay config, proxy,
            contracts) and <code>open-belfry/chat</code> (TypeScript/React PWA served at{' '}
            <code>chat.&lt;domain&gt;</code>). Requirements in <code>docs/requirements/*.md</code> outrank
            older docs; code is the last word when they disagree.
          </>
        }
        pills={
          <>
            <Pill tone="lime">Python 3.12+</Pill>
            <Pill tone="neutral">Node 20+</Pill>
            <Pill tone="neutral">Rust/Cargo</Pill>
            <Pill tone="orange">Atomic commits</Pill>
          </>
        }
      />

      <VideoWalkthrough
        title={video.title}
        subtitle={video.subtitle}
        duration={video.duration}
        src={video.src}
        chapters={video.chapters}
        sectionHref="#architecture"
        sectionLabel="Architecture, services & port table"
      />

      <h2 id="contributing-start">Prerequisites &amp; local run</h2>
      <ul className="check-list">
        {PREREQS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <h3 id="contributing-clone">Clone</h3>
      <CodeBlock code={CLONE_COMMANDS} lang="bash" title="Core repositories" />
      <p>
        For the full directory layout across <code>server/</code>, <code>chat/</code> and the dev-kit
        repos, see the <a href="#architecture-monorepo">monorepo directory map</a> and the{' '}
        <a href="#architecture-ports">complete service &amp; port table</a>.
      </p>
      <h3 id="contributing-onboarding-direct">Onboarding directly (no external services; tests use in-process fakes)</h3>
      <CodeBlock code={ONBOARDING_DIRECT} lang="bash" title="services/onboarding" />
      <Callout type="info" title="--http h11 is required">
        <p>
          <code>--http h11</code> is required for the walt.id Java client. From <code>server/</code>,
          the full Compose stack uses the make targets below.
        </p>
      </Callout>
      <CodeBlock code={COMPOSE_COMMANDS} lang="bash" title="Full Compose stack from server/" />
      <Callout type="warn" title="Local smoke may lag production defaults">
        <p>
          <code>README.md</code> warns that the local stack/smoke test has not been re-verified against
          the production default (<code>SIGNER=belfry</code>, <code>REGISTER=belfry</code>); read{' '}
          <code>make</code> output before assuming it passes.
        </p>
      </Callout>
      <h3 id="contributing-chat-local">Chat</h3>
      <CodeBlock code={CHAT_COMMANDS} lang="bash" title="chat/" />

      <h2 id="contributing-endpoint">Recipe A — add a backend endpoint (services/onboarding)</h2>
      <ol className="steps">
        {ENDPOINT_STEPS.map((step, i) => (
          <li key={step.title}>
            <div className="step-title">
              {i + 1}. {step.title}
            </div>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <CodeBlock
        code={ENDPOINT_MODULE_CODE}
        lang="python"
        title="Example module: services/onboarding/belfry_onboarding/ping.py"
      />
      <CodeBlock
        code={ENDPOINT_TEST_CODE}
        lang="python"
        title="Example test: services/onboarding/tests/test_ping.py"
      />
      <CodeBlock
        code={`# From services/onboarding after adding tests/test_<name>.py
pytest tests/test_<name>.py
pytest
BELFRY_TEST_SIGNER=belfry pytest
ruff check . && ruff format --check .`}
        lang="bash"
        title="Targeted checks for a new endpoint"
      />

      <h2 id="contributing-caddy">Recipe B — add a service behind Caddy</h2>
      <p>
        Every public service sits behind the single Caddy entry point in{' '}
        <code>server/infra/proxy/Caddyfile</code>. Local development publishes a Compose host port;
        production runs <code>docker-compose.prod.yml</code>, which resets published ports and routes
        only through Caddy.
      </p>
      <ol className="steps">
        {CADDY_STEPS.map((step, i) => (
          <li key={step}>
            <div className="step-title">{i + 1}. {['Compose service', 'Caddy site block', 'DNS and TLS', 'Secrets and settings', 'App registration', 'Validate and smoke-test'][i]}</div>
            <p>{step}</p>
          </li>
        ))}
      </ol>
      <CodeBlock code={CADDY_COMPOSE_SNIPPET} lang="yaml" title="docker-compose.yml + prod overlay pattern" />
      <CodeBlock code={CADDY_SNIPPET} lang="caddyfile" title="Caddyfile site block pattern" />
      <Callout type="warn" title="Never publish a port in production">
        <p>
          <code>docker-compose.prod.yml</code> uses <code>ports: !reset []</code> for every service except
          the proxy (and mail/IMAP ports where documented). If your service needs public reachability,
          add a hostname block to the Caddyfile instead of publishing a port.
        </p>
      </Callout>

      <h2 id="contributing-chat">Recipe C — add a UI view/route (chat)</h2>
      <ol className="steps">
        {CHAT_STEPS.map((step, i) => (
          <li key={step.title}>
            <div className="step-title">
              {i + 1}. {step.title}
            </div>
            <p>{step.body}</p>
          </li>
        ))}
      </ol>
      <CodeBlock code={CHAT_VIEW_CODE} lang="tsx" title="New screen: chat/src/ui/Ping.tsx" />
      <CodeBlock code={CHAT_ROUTE_WIRING} lang="tsx" title="Wire the route in chat/src/ui/App.tsx" />

      <h2 id="contributing-verify">Verification commands</h2>
      <CodeBlock code={VERIFY_COMMANDS} lang="bash" title="Run before claiming done" />
      <p>
        <strong>pytest</strong> (Python onboarding, default fakes and the own-signer path),{' '}
        <strong>ruff</strong> (lint + format check), <strong>cargo test / clippy</strong> (Rust signer,
        warnings denied), <strong>tsc</strong> via <code>npm run typecheck</code> and{' '}
        <code>npx tsc --noEmit -p .</code> (Next.js starter and chat), and <strong>Vite builds</strong>{' '}
        are the exact gates. <code>package.json</code> in chat has no <code>test</code> or{' '}
        <code>lint</code> script; typecheck, builds, and vector/Node scripts are the gates. Run targeted
        tests for changed files, then the relevant full commands. Report failures with output; do not
        say a step passed if it was skipped.
      </p>

      <h2 id="contributing-invariants">Non-negotiable invariants</h2>
      <div className="invariant-grid">
        {INVARIANTS.map((inv) => (
          <div className="invariant-card" key={inv.tag}>
            <span className="invariant-tag">{inv.tag}</span>
            <p>{inv.text}</p>
          </div>
        ))}
      </div>

      <h2 id="contributing-git">Git, PRs and pitfalls</h2>
      <ul className="check-list">
        {GIT_RULES.map((rule) => (
          <li key={rule}>{rule}</li>
        ))}
      </ul>
      <h3 id="contributing-pr-checklist">PR &amp; git hygiene checklist</h3>
      <ul className="todo-checklist">
        {[
          'Branched from updated main (feat/... or fix/...), not committed directly to protected main.',
          'Commits are small and atomic with tests; imperative subject explains the why; no AI/tool co-author trailers.',
          'Files staged by explicit path (never git add -A); infra/.env, infra/secrets/, keys, custody seeds, *.sqlite*, dist/, node_modules/, tsconfig.tsbuildinfo and generated vector bundles are excluded.',
          'Requirement / contract id named in the PR description, with links to docs/requirements/*.md or docs/*.md.',
          'Exact commands run and their results pasted (pytest, ruff, cargo test/clippy, npm run typecheck/build, vector check).',
          'Deploy-time actions listed: env vars, secrets, CLI steps, migrations, Caddyfile reload.',
          'No PII, secrets, tokens, full e-mail addresses or rendered URL text in code, tests, logs or pages.',
          'Wire-format changes include updated contract docs and shared vectors (chat/vectors/, services/signer/vectors/limits.json).',
        ].map((item) => (
          <li key={item}>
            <span className="todo-box" aria-hidden="true" />
            <span>{item}</span>
          </li>
        ))}
      </ul>

      <h2 id="contributing-skill">Full SKILL.md and AGENTS.md</h2>
      <p>
        The verified skill and repo-root agent instructions, embedded byte-for-byte. Switch tabs to view
        each file, copy it to the clipboard, or download the real <code>.md</code> file.
      </p>
      <SkillViewer />
      <h3 id="contributing-skill-install">One-command install paths: Cursor &amp; Claude Code</h3>
      <p>
        Drop the skill and agent instructions into the core repo, then point Cursor at{' '}
        <code>.cursor/skills/openbelfry/SKILL.md</code> and Claude Code at{' '}
        <code>.claude/skills/openbelfry/SKILL.md</code>. Each code block has its own Copy button, and
        the viewer above can download either file directly.
      </p>
      <CodeBlock code={SKILL_INSTALL} lang="bash" title="Install SKILL.md + AGENTS.md into Cursor and Claude Code" />
      <div className="two-col">
        <div className="panel">
          <h4>Cursor</h4>
          <CodeBlock
            code={`mkdir -p "$REPO/.cursor/skills/openbelfry"\ncp "$KIT/SKILL.md" "$REPO/.cursor/skills/openbelfry/SKILL.md"`}
            lang="bash"
            title=".cursor/skills/openbelfry/SKILL.md"
          />
          <p className="panel-note">
            Optional always-on rule file: prepend frontmatter to <code>AGENTS.md</code> and write it to{' '}
            <code>.cursor/rules/openbelfry.mdc</code>.
          </p>
        </div>
        <div className="panel">
          <h4>Claude Code</h4>
          <CodeBlock
            code={`mkdir -p "$REPO/.claude/skills/openbelfry"\ncp "$KIT/SKILL.md" "$REPO/.claude/skills/openbelfry/SKILL.md"`}
            lang="bash"
            title=".claude/skills/openbelfry/SKILL.md"
          />
          <p className="panel-note">
            Claude Code reads repo-root <code>CLAUDE.md</code>. Add <code>@AGENTS.md</code> without
            overwriting an existing file (see the full command above).
          </p>
        </div>
      </div>
    </div>
  );
}
