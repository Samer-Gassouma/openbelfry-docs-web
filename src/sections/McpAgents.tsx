import { useState } from 'react';
import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { VideoWalkthrough } from '../components/VideoWalkthrough';
import {
  FEATURE_RECIPES,
  MCP_ALL_CLIENTS,
  MCP_BUILD,
  MCP_CLIENTS,
  MCP_ENV_OVERRIDES,
  MCP_HEADLESS_FLAGS,
  MCP_HTTP,
  MCP_INDEX_REFRESH,
  MCP_LOGIN_COMMANDS,
  MCP_OVERVIEW,
  MCP_PATH_NOTE,
  MCP_SESSION_NOTES,
  MCP_SETUP_ONELINER,
  MCP_SETUP_OPTIONS,
  MCP_SETUP_STEPS,
  MCP_SETUP_SYNTAX,
  MCP_TOOLS,
} from '../data/mcp';
import { videoBySection } from '../data/videos';

const MCP_INSTALL_WALKTHROUGH = `# 1. Install, rebuild the context index and compile the CLI (Node >= 20)
cd openbelfry-mcp
npm install
npm run index          # rebuilds data/index.json from /home/ivan/openbelfry (or --repos-dir)
npm run build          # compiles src/ -> dist/, entry point dist/cli.js

# 2. Expose the package.json bin name, or call dist/cli.js directly
npm link               # provides the "openbelfry-mcp" command
# or: alias openbelfry-mcp="node $(pwd)/dist/cli.js"

# 3. Browser sign-in on fixed callback port 43123 + print client configs
openbelfry-mcp setup --belfry valleyofthecommons.com

# Same command with the built entry, if you did not npm link:
node /home/ivan/openbelfry-dev-kit/openbelfry-mcp/dist/cli.js setup --belfry valleyofthecommons.com

# Useful variants
openbelfry-mcp setup --belfry valleyofthecommons.com --client claude --write-config
openbelfry-mcp setup --belfry valleyofthecommons.com --client all --write-config --silent
openbelfry-mcp setup --belfry valleyofthecommons.com --port 43123 --no-browser
openbelfry-mcp setup --belfry valleyofthecommons.com --client none`;

const MCP_FAIL_CLOSED_EXAMPLE = `{
  "content": [
    {
      "type": "text",
      "text": "Unauthorized: Not signed in to Belfry. Run: openbelfry-mcp setup --belfry <domain>"
    }
  ],
  "isError": true
}`;

const MCP_REMOTE_CADDY = `# 1. Run the Streamable HTTP transport on the belfry host (binds 127.0.0.1 only)
node /home/ivan/openbelfry-dev-kit/openbelfry-mcp/dist/cli.js --http --port 3456
# MCP endpoint: http://127.0.0.1:3456/mcp   (POST / GET / DELETE; stateless per request)

# 2. Sign in on that host first so the local session file exists:
openbelfry-mcp setup --belfry valleyofthecommons.com --client none

# 3. server/infra/proxy/Caddyfile — first-party Remote MCP behind Caddy TLS
mcp.{$BELFRY_DOMAIN} {
    import security
    # The HTTP transport has no built-in auth and uses the host's session.json.
    # Restrict it to the admin network (or put an authenticating proxy in front);
    # never expose /mcp anonymously on the public internet.
    import admin_only /mcp / /
    reverse_proxy 127.0.0.1:3456 {
        header_up X-Forwarded-For {client_ip}
    }
}`;

function ClientConfigTabs() {
  const [activeId, setActiveId] = useState<string>('claude');
  const active = MCP_CLIENTS.find((client) => client.id === activeId) ?? MCP_CLIENTS[0];
  return (
    <div className="client-tabs">
      <div className="client-tab-list" role="tablist" aria-label="MCP client configuration">
        {MCP_CLIENTS.map((client) => (
          <button
            key={client.id}
            type="button"
            role="tab"
            id={`client-tab-${client.id}`}
            aria-selected={client.id === activeId}
            aria-controls={`client-panel-${client.id}`}
            className={`client-tab${client.id === activeId ? ' is-active' : ''}`}
            onClick={() => setActiveId(client.id)}
          >
            {client.name}
          </button>
        ))}
      </div>
      <div
        className="client-tab-panel"
        role="tabpanel"
        id={`client-panel-${active.id}`}
        aria-labelledby={`client-tab-${active.id}`}
      >
        <div className="client-tab-panel-head">
          <h4>{active.name} configuration</h4>
          <span className="client-tab-path">
            <span>config file</span>
            <code>{active.configPath}</code>
          </span>
        </div>
        <CodeBlock code={active.setupCommand} lang="bash" title="Generate or write config" />
        {active.manualCommand && (
          <CodeBlock code={active.manualCommand} lang="bash" title="Or add via CLI" />
        )}
        <CodeBlock
          code={active.snippet}
          lang={active.id === 'codex' ? 'toml' : 'json'}
          title={active.snippetLabel}
        />
        <p className="client-tab-note">{active.note}</p>
      </div>
    </div>
  );
}

export function McpAgents() {
  const video = videoBySection('mcp-agents');
  return (
    <div className="section">
      <PageHeader
        num="05"
        kicker="MCP Server & Agent Setup"
        title="Give your agent a Belfry session in one command."
        lead={
          <>
            <code>openbelfry-mcp</code> is a lightweight MCP server for OpenBelfry: six low-token context
            tools grounded in <code>data/index.json</code> and four Belfry auth tools (
            <code>connect_belfry</code> plus fail-closed <code>whoami</code>, <code>check_pass</code>,{' '}
            <code>export_data_csv</code>).
          </>
        }
        pills={
          <>
            <Pill tone="lime">10 tools</Pill>
            <Pill tone="neutral">Fixed callback port 43123</Pill>
            <Pill tone="neutral">stdio + Streamable HTTP</Pill>
            <Pill tone="orange">Fail-closed auth tools</Pill>
          </>
        }
      />

      <VideoWalkthrough
        title={video.title}
        subtitle={video.subtitle}
        duration={video.duration}
        src={video.src}
        chapters={video.chapters}
        sectionHref="#mcp-setup"
        sectionLabel="Setup walkthrough & flags"
      />

      <h2 id="mcp-overview">What is openbelfry-mcp?</h2>
      <ul className="check-list">
        {MCP_OVERVIEW.map((line) => (
          <li key={line}>{line}</li>
        ))}
      </ul>
      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <h3>Context tools — no auth</h3>
            <Pill tone="lime">6 tools</Pill>
          </div>
          <div className="pill-list">
            {MCP_TOOLS.filter((t) => t.auth === 'None').map((t) => (
              <Pill key={t.name} tone="neutral"><code>{t.name}</code></Pill>
            ))}
          </div>
          <p className="panel-note">
            Grounded in <code>data/index.json</code>: architecture, repo map, auth flow, endpoint
            catalog, BM25 doc search, feature recipes.
          </p>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h3>Belfry auth tools</h3>
            <Pill tone="orange">4 tools</Pill>
          </div>
          <div className="pill-list">
            {MCP_TOOLS.filter((t) => t.auth !== 'None').map((t) => (
              <Pill key={t.name} tone="neutral"><code>{t.name}</code></Pill>
            ))}
          </div>
          <p className="panel-note">
            <code>connect_belfry</code> is non-blocking guidance; the other three never make an
            unauthenticated request and tell the caller to run setup when there is no valid session.
          </p>
        </div>
      </div>

      <h3 id="mcp-install">Install, build and run</h3>
      <CodeBlock code={MCP_BUILD} lang="bash" title="Install & build" />
      <p>
        <code>npm install</code> installs <code>@modelcontextprotocol/sdk</code>, <code>zod</code>,{' '}
        <code>tsx</code>, <code>vitest</code> and friends. <code>npm run index</code> rebuilds{' '}
        <code>data/index.json</code> from the OpenBelfry repos. <code>npm run build</code> compiles{' '}
        <code>src/</code> to <code>dist/</code> (entry point <code>dist/cli.js</code>, exposed as the{' '}
        <code>openbelfry-mcp</code> bin by <code>package.json</code>).
      </p>
      <CodeBlock code={MCP_HTTP} lang="bash" title="Streamable HTTP transport (optional)" />
      <CodeBlock
        code={MCP_INSTALL_WALKTHROUGH}
        lang="bash"
        title="Full install → setup walkthrough on valleyofthecommons.com"
      />

      <h2 id="mcp-setup">One-command setup: browser sign-in + MCP config</h2>
      <CodeBlock code={MCP_SETUP_ONELINER} lang="bash" title="One command" />
      <ol className="steps">
        {MCP_SETUP_STEPS.map((step, i) => (
          <li key={step}>
            <div className="step-title">
              {['Discover', 'Local callback on :43123', 'Browser sign-in', 'Opt-in --silent', 'Errors & approval', 'Print or write client config'][i]}
            </div>
            <p>{step}</p>
          </li>
        ))}
      </ol>

      <div className="flow-strip" aria-label="Setup flow">
        <Pill tone="neutral">GET /.well-known/belfry.json</Pill>
        <span className="flow-arrow" aria-hidden="true">→</span>
        <Pill tone="lime">127.0.0.1:43123/callback</Pill>
        <span className="flow-arrow" aria-hidden="true">→</span>
        <Pill tone="lime">/connect/authorize (PKCE S256)</Pill>
        <span className="flow-arrow" aria-hidden="true">→</span>
        <Pill tone="orange">POST /connect/token</Pill>
        <span className="flow-arrow" aria-hidden="true">→</span>
        <Pill tone="neutral">session.json (0600) + client config</Pill>
      </div>

      <h3 id="mcp-setup-syntax">setup syntax</h3>
      <CodeBlock code={MCP_SETUP_SYNTAX} lang="text" title="openbelfry-mcp setup" />
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Option</th>
              <th>Meaning</th>
            </tr>
          </thead>
          <tbody>
            {MCP_SETUP_OPTIONS.map((o) => (
              <tr key={o.option}>
                <td><code>{o.option}</code></td>
                <td>{o.meaning}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Callout type="warn" title="Port 43123 and the one-time approval">
        <p>
          The printed <code>redirect_uri</code> (<code>http://127.0.0.1:43123/callback</code>) must be
          approved once at <code>https://belfry.&lt;domain&gt;/apps</code>. If port 43123 is busy, the CLI
          falls back to an ephemeral port and logs the bound port plus a note to stderr: the fallback
          redirect URI needs its own approval. State mismatches always return HTTP 400 (CSRF protection)
          and never save a session.
        </p>
      </Callout>

      <h2 id="mcp-clients">MCP client setup: Claude Code, Cursor, Codex, OpenCode</h2>
      <p>
        <code>setup</code> prints or writes the client config for you. Use <code>--client</code> to pick
        one, <code>all</code> (default), or <code>none</code>, and add <code>--write-config</code> to
        write files instead of only printing snippets. Switch tabs to copy the exact config for each
        client.
      </p>
      <ClientConfigTabs />
      <CodeBlock code={MCP_ALL_CLIENTS} lang="bash" title="All clients / print only" />
      <Callout type="info" title="Absolute entry path">
        <p>{MCP_PATH_NOTE}</p>
      </Callout>

      <h2 id="mcp-login">login, status, logout &amp; headless flags</h2>
      <p>
        <code>openbelfry-mcp login --belfry &lt;domain&gt;</code> uses the exact same{' '}
        <code>runBrowserAuthFlow</code> as <code>setup</code> without MCP config output, and also keeps
        headless flags.
      </p>
      <CodeBlock code={MCP_LOGIN_COMMANDS} lang="bash" title="Session commands" />
      <h3 id="mcp-login-flags">Headless flags</h3>
      <ul className="check-list">
        {MCP_HEADLESS_FLAGS.map((flag) => (
          <li key={flag}>
            <code>{flag}</code>
          </li>
        ))}
      </ul>
      <ul className="check-list">
        {MCP_SESSION_NOTES.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>

      <h2 id="mcp-tools">All 10 MCP tools</h2>
      <p>
        Exact registered tool names, inputs and behavior from <code>src/tools/contextTools.ts</code> and{' '}
        <code>src/tools/authTools.ts</code>.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Tool</th>
              <th>Auth</th>
              <th>Input</th>
              <th>What it does</th>
            </tr>
          </thead>
          <tbody>
            {MCP_TOOLS.map((tool) => (
              <tr key={tool.name}>
                <td><code>{tool.name}</code></td>
                <td>
                  <Pill tone={tool.auth === 'None' ? 'lime' : tool.auth === 'Session' ? 'orange' : 'neutral'}>
                    {tool.auth}
                  </Pill>
                </td>
                <td><code className="cell-code">{tool.input}</code></td>
                <td>{tool.behavior}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="tool-list">
        {MCP_TOOLS.map((tool, i) => (
          <article className="tool-card" key={tool.name}>
            <div className="tool-head">
              <div className="tool-title-row">
                <span className="tool-index">{String(i + 1).padStart(2, '0')}</span>
                <h3 id={`mcp-tool-${tool.name}`}><code>{tool.name}</code></h3>
                <Pill tone={tool.auth === 'None' ? 'lime' : tool.auth === 'Session' ? 'orange' : 'neutral'}>
                  {tool.auth === 'None' ? 'No auth' : tool.auth === 'Session' ? 'Session · fail-closed' : 'Checks session'}
                </Pill>
              </div>
              <div className="tool-subtitle">{tool.title}</div>
            </div>
            <p>{tool.behavior}</p>
            <div className="tool-input-row">
              <span className="tool-input-label">Input schema</span>
              <code className="cell-code">{tool.input}</code>
            </div>
            <span className="tool-section-label">Parameters</span>
            <div className="table-wrap compact-table">
              <table>
                <thead>
                  <tr>
                    <th>Parameter</th>
                    <th>Type</th>
                    <th>Required</th>
                    <th>Description</th>
                  </tr>
                </thead>
                <tbody>
                  {tool.params.length === 0 ? (
                    <tr>
                      <td colSpan={4}>
                        None — call with <code>{'{}'}</code>.
                      </td>
                    </tr>
                  ) : (
                    tool.params.map((param) => (
                      <tr key={param.name}>
                        <td><code>{param.name}</code></td>
                        <td><code className="cell-code">{param.type}</code></td>
                        <td>
                          <Pill tone={param.required === 'Yes' ? 'lime' : 'neutral'}>
                            {param.required}
                          </Pill>
                        </td>
                        <td>{param.description}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <CodeBlock code={tool.inputJson} lang="json" title="Example arguments" />
            <span className="tool-section-label">Example response</span>
            <CodeBlock code={tool.response} lang={tool.responseLang} title={tool.responseLabel} />
            {tool.detail && (
              <ul className="tool-details">
                {tool.detail.map((d) => (
                  <li key={d}>{d}</li>
                ))}
              </ul>
            )}
          </article>
        ))}
      </div>

      <h2 id="mcp-security">Fail-closed security model</h2>
      <p>
        The MCP server is a local, single-user process. All Belfry credentials live in one session file
        — never in the model context, tool schemas or logs.
      </p>
      <ul className="check-list">
        <li>
          <strong>Session file permissions:</strong>{' '}
          <code>~/.config/openbelfry-mcp/session.json</code> is written atomically (temp file +
          rename) with mode <code>0600</code> inside a <code>0700</code> directory. Override the path
          with <code>OPENBELFRY_SESSION_PATH</code>. It may hold the bunker URL, OAuth tokens, or an
          optional NIP-98 secret key (<code>--nip98-secret</code>), all local-only.
        </li>
        <li>
          <strong>No secrets returned to the model:</strong> <code>connect_belfry</code> returns only
          domain, pubkey, npub, mode and expiry when authenticated; <code>whoami</code>,{' '}
          <code>check_pass</code> and <code>export_data_csv</code> never emit tokens, bunker URLs or
          signing keys. CLI <code>status</code> prints credential-presence booleans; <code>setup</code>{' '}
          prints “bunker URL saved (not printed)”.
        </li>
        <li>
          <strong>Strict fail-closed gate:</strong> <code>requireSession()</code> rejects a missing
          file, malformed JSON, an expired <code>expiresAt</code>, or a session with no usable
          credentials. <code>whoami</code>, <code>check_pass</code> and <code>export_data_csv</code>{' '}
          return <code>isError: true</code> with the exact setup command and never make an
          unauthenticated HTTP request.
        </li>
        <li>
          <strong>Data minimization:</strong> context tools read only the local deterministic{' '}
          <code>data/index.json</code> (603 doc chunks, 48 endpoints, 5 repo maps, 4 recipes, 21
          subdomains); <code>export_data_csv</code> emits only authenticated <code>/api/v1/me</code>{' '}
          and <code>/api/v1/me/sessions</code> fields with no secrets.
        </li>
      </ul>
      <CodeBlock
        code={MCP_FAIL_CLOSED_EXAMPLE}
        lang="json"
        title="Fail-closed tool result when no valid session exists"
      />
      <Callout type="danger" title="Fail-closed by design">
        <p>
          <code>whoami</code>, <code>check_pass</code> and <code>export_data_csv</code> are strictly
          fail-closed: no session, an expired session, or missing credentials returns{' '}
          <code>isError: true</code> telling the caller to run{' '}
          <code>openbelfry-mcp setup --belfry &lt;domain&gt;</code> — they never make an unauthenticated
          request. Call <code>connect_belfry</code> first when unauthenticated, then ask the user to run
          the printed setup command in a terminal.
        </p>
      </Callout>

      <h2 id="mcp-remote">Deploy as a first-party Belfry Remote MCP behind Caddy</h2>
      <p>
        For a community-hosted Remote MCP endpoint, run the optional Streamable HTTP transport on port{' '}
        <strong>3456</strong> and put it behind the belfry’s Caddy at <code>mcp.&lt;domain&gt;</code>.
        The transport is stateless: every request gets a fresh <code>McpServer</code> and transport, and
        accepts <code>POST</code>, <code>GET</code> and <code>DELETE</code> at{' '}
        <code>/mcp</code> (or <code>/</code>); other paths return a JSON 404 and other methods a JSON
        405.
      </p>
      <CodeBlock
        code={MCP_REMOTE_CADDY}
        lang="caddyfile"
        title="mcp.<domain> — Streamable HTTP on 127.0.0.1:3456 behind Caddy"
      />
      <Callout type="warn" title="Authenticate before you expose /mcp">
        <p>
          <code>startHttpServer</code> binds <code>127.0.0.1</code> and has no built-in authentication;
          authenticated tools act with the host’s session file. Keep <code>mcp.&lt;domain&gt;</code>{' '}
          restricted with <code>import admin_only</code> (admin network), an authenticating reverse
          proxy, or both — never publish an anonymous <code>/mcp</code>. Run the process on the belfry
          host so Caddy can reach loopback, sign in once with{' '}
          <code>openbelfry-mcp setup --belfry &lt;domain&gt; --client none</code>, and restart the
          process after re-indexing or re-signing in.
        </p>
      </Callout>
      <ul className="check-list">
        <li>
          Point DNS <code>mcp.&lt;domain&gt;</code> at the belfry host; <code>import security</code>{' '}
          gives TLS, HSTS, nosniff, Referrer-Policy and X-Frame-Options through the existing Caddy
          snippet.
        </li>
        <li>
          Clients connect to <code>https://mcp.&lt;domain&gt;/mcp</code> with Streamable HTTP; the
          stdio transport remains the default for local Claude Code, Cursor, Codex and OpenCode configs.
        </li>
        <li>
          Set <code>OPENBELFRY_SESSION_PATH</code> if the long-running MCP service should use a dedicated
          session file; <code>OPENBELFRY_INDEX_PATH</code> and <code>OPENBELFRY_REPOS_DIR</code> override
          the context index location and re-index source.
        </li>
      </ul>

      <h2 id="mcp-recipes">Feature recipes exposed to agents</h2>
      <p>
        <code>get_feature_recipe</code> returns files to touch, a checklist and test commands for these
        four tasks.
      </p>
      <div className="recipe-grid">
        {FEATURE_RECIPES.map((recipe) => (
          <article className="recipe-card" key={recipe.task}>
            <Pill tone="lime">{recipe.task}</Pill>
            <h3>{recipe.title}</h3>
            <p>{recipe.summary}</p>
            <div className="recipe-tests">
              <span>Test commands</span>
              <CodeBlock code={recipe.tests.join('\n')} lang="bash" />
            </div>
          </article>
        ))}
      </div>

      <h2 id="mcp-index">Refreshing the context index</h2>
      <p>
        <code>data/index.json</code> is generated by <code>scripts/build-index.ts</code> (which runs{' '}
        <code>src/index/builder.ts</code>). Re-run it whenever OpenBelfry repos change (docs, Caddyfile,
        endpoints, recipes). It scans <code>server/docs</code>, <code>server/skills</code>, server/chat
        READMEs and contract docs into bounded BM25 chunks, parses subdomains from{' '}
        <code>server/infra/proxy/Caddyfile</code>, and combines them with the curated architecture, repo
        maps, endpoint catalog and recipes. Output is deterministic (sorted paths, no timestamps or
        secrets). Restart the MCP server after re-indexing; <code>search_docs</code> caches the loaded
        index per process.
      </p>
      <CodeBlock code={MCP_INDEX_REFRESH} lang="bash" title="Re-index" />
      <h3 id="mcp-index-env">Environment overrides</h3>
      <ul className="check-list">
        {MCP_ENV_OVERRIDES.map((item) => (
          <li key={item}>
            <code>{item}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}
