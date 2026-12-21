import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { Tabs } from '../components/Tabs';

const DOCKER_PLACEHOLDER = `# Placeholder commands — NOT yet verified against the repository.
# Verified build/run commands and ports are coming soon.

# 1. Clone the server repository
git clone https://github.com/openbelfry/open-belfry.git
cd open-belfry/server

# 2. Prepare local environment (placeholder)
cp .env.example .env

# 3. Build and start the stack (placeholder)
docker compose up -d --build

# 4. Inspect running services (placeholder)
docker compose ps

# 5. Follow logs (placeholder)
docker compose logs -f

# 6. Stop the stack (placeholder)
docker compose down`;

const PODMAN_PLACEHOLDER = `# Placeholder commands — NOT yet verified against the repository.
# Verified build/run commands and ports are coming soon.

# 1. Clone the server repository
git clone https://github.com/openbelfry/open-belfry.git
cd open-belfry/server

# 2. Prepare local environment (placeholder)
cp .env.example .env

# 3. Build and start the stack (placeholder; requires podman compose or podman-compose)
podman compose up -d --build

# 4. Inspect running services (placeholder)
podman compose ps

# 5. Follow logs (placeholder)
podman compose logs -f

# 6. Stop the stack (placeholder)
podman compose down`;

const PORTS_PLACEHOLDER = `# Placeholder port notes — NOT verified yet.
# The authoritative host mappings live in server/infra/docker-compose.yml.
# Verified ports and URLs will be documented here soon.

# Local entry point (placeholder):  http://localhost:8100
# Additional service ports (placeholder):  8200 (internal only), 3000, 3170, 2525`;

export function RunLocally() {
  return (
    <div className="section">
      <PageHeader
        num="02"
        kicker="Run Locally (Docker & Podman)"
        title="Bring up the OpenBelfry stack on your machine."
        lead={
          <>
            OpenBelfry runs as a single Docker Compose project (<code>belfry</code>). This page covers
            the local build-and-run workflow with either Docker or Podman. The commands below are
            placeholders until the verified commands and ports are published.
          </>
        }
        pills={
          <>
            <Pill tone="neutral">Docker Compose</Pill>
            <Pill tone="neutral">Podman</Pill>
            <Pill tone="orange">Coming soon</Pill>
          </>
        }
      />

      <Callout type="warn" title="Placeholder: verified commands and ports coming soon">
        <p>
          The Docker and Podman commands on this page are reasonable placeholders and are clearly
          marked as unverified. They have not yet been confirmed against the repository. Verified build
          and run commands, required environment variables, and the full local port list are coming
          soon.
        </p>
      </Callout>

      <h2 id="run-locally-prerequisites">Prerequisites</h2>
      <ul className="check-list">
        <li>Docker Engine with the Compose plugin, or Podman with <code>podman compose</code> / <code>podman-compose</code>.</li>
        <li>Git to clone the <code>open-belfry/server</code> repository.</li>
        <li>Node.js 20+ for the chat PWA and dev-kit tooling (optional for the server stack).</li>
      </ul>

      <h2 id="run-locally-quickstart">Quick start</h2>
      <p>
        Choose your container runtime. The commands below are placeholders — verify them against the
        repository README before relying on them.
      </p>
      <Tabs
        label="Container runtime"
        items={[
          {
            id: 'docker',
            label: 'Docker',
            content: (
              <>
                <CodeBlock code={DOCKER_PLACEHOLDER} lang="bash" title="Docker — placeholder commands" />
                <p className="tabs-note">
                  Placeholder only: <code>docker compose up -d --build</code> and the rest of the
                  workflow are not yet verified against the repository.
                </p>
              </>
            ),
          },
          {
            id: 'podman',
            label: 'Podman',
            content: (
              <>
                <CodeBlock code={PODMAN_PLACEHOLDER} lang="bash" title="Podman — placeholder commands" />
                <p className="tabs-note">
                  Placeholder only: if <code>podman compose</code> is not available, install{' '}
                  <code>podman-compose</code> and substitute it in the commands above.
                </p>
              </>
            ),
          },
        ]}
      />

      <h2 id="run-locally-ports">Ports &amp; URLs</h2>
      <p>
        The verified local port table is coming soon. Until then, the host mappings in{' '}
        <code>server/infra/docker-compose.yml</code> are the source of truth.
      </p>
      <CodeBlock code={PORTS_PLACEHOLDER} lang="text" title="Ports — placeholder notes" />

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
