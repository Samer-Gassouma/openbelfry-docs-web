import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { SkillViewer } from '../components/SkillViewer';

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

      <h2 id="contributing-start">Prerequisites &amp; local run</h2>
      <ul className="check-list">
        {PREREQS.map((p) => (
          <li key={p}>{p}</li>
        ))}
      </ul>
      <h3>Clone</h3>
      <CodeBlock code={CLONE_COMMANDS} lang="bash" title="Core repositories" />
      <h3>Onboarding directly (no external services; tests use in-process fakes)</h3>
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
      <h3>Chat</h3>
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
        code={`# From services/onboarding after adding tests/test_<name>.py
pytest tests/test_<name>.py
pytest
ruff check . && ruff format --check .`}
        lang="bash"
        title="Targeted checks for a new endpoint"
      />

      <h2 id="contributing-chat">Recipe B — add a UI view/route (chat)</h2>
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

      <h2 id="contributing-verify">Verification commands</h2>
      <CodeBlock code={VERIFY_COMMANDS} lang="bash" title="Run before claiming done" />
      <p>
        <code>package.json</code> has no <code>test</code> or <code>lint</code> script; typecheck,
        builds, and vector/Node scripts are the gates. Run targeted tests for changed files, then the
        relevant full commands. Report failures with output; do not say a step passed if it was skipped.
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

      <h2 id="contributing-skill">Full SKILL.md and AGENTS.md</h2>
      <p>
        The verified skill and repo-root agent instructions, embedded byte-for-byte. Switch tabs to view
        each file, copy it to the clipboard, or download the real <code>.md</code> file.
      </p>
      <SkillViewer />
    </div>
  );
}
