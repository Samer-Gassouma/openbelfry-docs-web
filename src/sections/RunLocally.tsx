import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { Tabs } from '../components/Tabs';

const DOCKER_COMMANDS = `# Compose
docker compose up -d --build

# Single container
docker build -t openbelfry-local . && docker run -d --name openbelfry-local -p 8180:8100 -v belfry-data:/data openbelfry-local

# Logs (see 6-digit login codes)
docker logs -f openbelfry-local`;

const PODMAN_COMMANDS = `# Compose
podman compose up -d --build

# Single container
podman build -t openbelfry-local . && podman run -d --name openbelfry-local -p 8180:8100 -v belfry-data:/data openbelfry-local

# Logs
podman logs -f openbelfry-local`;

const HELPER_COMMANDS = `./run.sh up      # auto-detects Docker or Podman
./run.sh down
./run.sh logs
./run.sh status
./run.sh reset`;

const LOCAL_ENDPOINTS = [
  ['Home', 'http://127.0.0.1:8180/'],
  ['Discovery', 'http://127.0.0.1:8180/.well-known/belfry.json'],
  ['Sign in (OAuth/PKCE)', 'http://127.0.0.1:8180/connect/authorize'],
  ['Admin Console', 'http://127.0.0.1:8180/console'],
  ['App Approvals', 'http://127.0.0.1:8180/apps'],
  ['Health', 'http://127.0.0.1:8180/health'],
];

const MCP_LOCAL_SETUP = `OPENBELFRY_ORIGIN=http://127.0.0.1:8180 node dist/cli.js setup`;

export function RunLocally() {
  return (
    <div className="section">
      <PageHeader
        num="02"
        kicker="Run Locally (Docker & Podman)"
        title="Bring up the OpenBelfry stack on your machine."
        lead={
          <>
            The <code>openbelfry-local-container</code> repository runs a complete local belfry with
            Docker or Podman. It is rootless-safe (<code>USER 1000:0</code>) and needs zero{' '}
            <code>.env</code>, external database or SMTP server: it bundles the real Rust{' '}
            <code>belfry-signer</code> and Python <code>belfry-onboarding</code> on SQLite, a built-in{' '}
            <code>aiosmtpd</code> dev mail catcher, and an auto-seeded admin{' '}
            <code>dev@belfry.local</code>.
          </>
        }
        pills={
          <>
            <Pill tone="neutral">Docker Compose</Pill>
            <Pill tone="neutral">Podman</Pill>
            <Pill tone="lime">Rootless-safe</Pill>
            <Pill tone="orange">Zero .env</Pill>
          </>
        }
      />

      <Callout type="info" title="Batteries included — no external services">
        <p>
          <code>openbelfry-local-container</code> runs the real Rust <code>belfry-signer</code> and
          Python <code>belfry-onboarding</code> on SQLite, plus a built-in <code>aiosmtpd</code> dev
          mail catcher. Login codes are printed to the container logs, so no SMTP setup is required.
        </p>
      </Callout>

      <h2 id="run-locally-prerequisites">Prerequisites</h2>
      <ul className="check-list">
        <li><code>git</code> to clone the <code>openbelfry-local-container</code> repository.</li>
        <li>Docker Engine with the Compose plugin, or Podman with <code>podman compose</code>.</li>
        <li>No <code>.env</code> file, external database or SMTP server is required.</li>
      </ul>

      <h2 id="run-locally-quickstart">Quick start</h2>
      <p>
        Choose your container runtime. Both expose the local stack on{' '}
        <code>http://127.0.0.1:8180</code>.
      </p>
      <Tabs
        label="Container runtime"
        items={[
          {
            id: 'docker',
            label: 'Docker',
            content: (
              <>
                <CodeBlock code={DOCKER_COMMANDS} lang="bash" title="Docker — build, run and logs" />
                <p className="tabs-note">
                  Follow the logs with <code>docker logs -f openbelfry-local</code> to see the 6-digit
                  login codes.
                </p>
              </>
            ),
          },
          {
            id: 'podman',
            label: 'Podman',
            content: (
              <>
                <CodeBlock code={PODMAN_COMMANDS} lang="bash" title="Podman — build, run and logs" />
                <p className="tabs-note">
                  Follow the logs with <code>podman logs -f openbelfry-local</code> to see the 6-digit
                  login codes.
                </p>
              </>
            ),
          },
        ]}
      />

      <h3>Auto-detect helper</h3>
      <p>
        <code>run.sh</code> detects whether Docker or Podman is available and wraps the common
        lifecycle commands.
      </p>
      <CodeBlock code={HELPER_COMMANDS} lang="bash" title="run.sh — auto-detect Docker or Podman" />

      <h2 id="run-locally-endpoints">Live Local Endpoints</h2>
      <p>
        Once the stack is running, these endpoints are live on <code>127.0.0.1:8180</code>.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Endpoint</th>
              <th>URL</th>
            </tr>
          </thead>
          <tbody>
            {LOCAL_ENDPOINTS.map(([label, url]) => (
              <tr key={url}>
                <td>{label}</td>
                <td><code>{url}</code></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="run-locally-sign-in">Test Sign in with Belfry locally (zero SMTP)</h2>
      <ol className="check-list">
        <li>
          Sign in with the seeded admin <code>dev@belfry.local</code>.
        </li>
        <li>
          Grab the 6-digit code printed in{' '}
          <code>docker logs -f openbelfry-local</code> (or{' '}
          <code>podman logs -f openbelfry-local</code>).
        </li>
        <li>
          Approve local apps at <code>http://127.0.0.1:8180/apps</code>.
        </li>
      </ol>
      <p>Point <code>openbelfry-mcp</code> at your local instance with:</p>
      <CodeBlock code={MCP_LOCAL_SETUP} lang="bash" title="openbelfry-mcp against the local belfry" />

      <h2 id="run-locally-next-steps">Next steps</h2>
      <ul className="check-list">
        <li>
          Review the <a href="#architecture-ports">complete service &amp; port table</a> in the
          architecture reference.
        </li>
        <li>
          Connect an app with <a href="#sign-in">Sign in with Belfry</a>.
        </li>
        <li>
          Give your agent a session with <a href="#mcp-agents">openbelfry-mcp</a>.
        </li>
      </ul>
    </div>
  );
}
