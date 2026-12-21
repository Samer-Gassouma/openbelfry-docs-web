import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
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

export function McpAgents() {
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

      <h3>Install, build and run</h3>
      <CodeBlock code={MCP_BUILD} lang="bash" title="Install & build" />
      <p>
        <code>npm install</code> installs <code>@modelcontextprotocol/sdk</code>, <code>zod</code>,{' '}
        <code>tsx</code>, <code>vitest</code> and friends. <code>npm run index</code> rebuilds{' '}
        <code>data/index.json</code> from the OpenBelfry repos. <code>npm run build</code> compiles{' '}
        <code>src/</code> to <code>dist/</code> (entry point <code>dist/cli.js</code>).
      </p>
      <CodeBlock code={MCP_HTTP} lang="bash" title="Streamable HTTP transport (optional)" />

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

      <h3>setup syntax</h3>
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
        write files instead of only printing snippets.
      </p>
      <div className="client-grid">
        {MCP_CLIENTS.map((client) => (
          <article className="client-card" key={client.id}>
            <div className="client-head">
              <h3>{client.name}</h3>
              <Pill tone="lime">--client {client.id}</Pill>
            </div>
            <div className="client-path">
              <span>config file</span>
              <code>{client.configPath}</code>
            </div>
            <CodeBlock code={client.setupCommand} lang="bash" title="One command" />
            {client.manualCommand && (
              <CodeBlock code={client.manualCommand} lang="bash" title="Or add via CLI" />
            )}
            <CodeBlock code={client.snippet} lang={client.id === 'codex' ? 'toml' : 'json'} title={client.snippetLabel} />
            <p className="client-note">{client.note}</p>
          </article>
        ))}
      </div>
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
      <h3>Headless flags</h3>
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
                <h3><code>{tool.name}</code></h3>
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
            <CodeBlock code={tool.inputJson} lang="json" title="Example arguments" />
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
      <h3>Environment overrides</h3>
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
