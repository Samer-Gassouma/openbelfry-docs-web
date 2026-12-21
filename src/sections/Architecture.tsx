import { Callout } from '../components/Callout';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import {
  ARCH_KEY_RULES,
  DATA_STORES,
  E2EE,
  INTERNAL_PORTS,
  REPO_MAP,
  SERVICES,
  SUBDOMAINS,
} from '../data/architecture';

const SYS_LAYERS = [
  {
    label: 'Clients',
    tone: 'client',
    items: ['Browsers', 'Phone apps'],
  },
  {
    label: 'Public entry',
    tone: 'proxy',
    items: ['Caddy proxy — TLS, per-IP rate limits, CSP, admin_only by ADMIN_NETS'],
  },
  {
    label: 'Public services',
    tone: 'service',
    items: [
      'onboarding :8100',
      'chat :3300 / shipped static',
      'relay (rnostr)',
      'groups-relay (zooid)',
      'blossom-gate :3100 → blossom :3000',
      'bunker relay',
      'git :3170',
      'mail-in :2525',
      'vote / village (optional)',
    ],
  },
  {
    label: 'Internal & data',
    tone: 'data',
    items: [
      'signer :8200 internal',
      'Postgres',
      'register-data SQLite / optional Odoo',
      'community-relay volumes',
      'blossom-data',
      'signer-data',
    ],
  },
];

const SYS_LINKS = [
  'onboarding → signer :8200 internal, relay, groups-relay, blossom, mail-in, push-gateway (optional)',
  'signer ↔ bunker relay (NIP-46 over the bunker relay)',
  'Caddy → onboarding, chat, relay, groups-relay, blossom-gate, bunker relay, git, mail-in, vote / village (optional)',
];

export function Architecture() {
  return (
    <div className="section">
      <PageHeader
        num="02"
        kicker="Architecture & Repo Map"
        title="One Compose project, one public door."
        lead={
          <>
            OpenBelfry is a community-run server: one Docker Compose project (<code>belfry</code>) plus
            browser and phone apps. Caddy is the only public entry point. This page maps every service,
            subdomain, port, data store, repository area and the Format 3 encryption model.
          </>
        }
        pills={
          <>
            <Pill tone="lime">Caddy only public entry</Pill>
            <Pill tone="neutral">Python 3.12+ · FastAPI</Pill>
            <Pill tone="neutral">Rust signer</Pill>
            <Pill tone="orange">Postgres / internal Redis</Pill>
          </>
        }
      />

      <h2 id="architecture-system">System map &amp; request path</h2>
      <p>
        Browsers and phone apps reach Caddy, which fans out to the public services. Onboarding talks to
        the internal signer and the relays/storage; the signer speaks NIP-46 through the bunker relay.
      </p>
      <div className="sysmap" aria-label="OpenBelfry system map">
        {SYS_LAYERS.map((layer, idx) => (
          <div className="sysmap-block" key={layer.label}>
            <div className={`sysmap-box sysmap-${layer.tone}`}>
              <div className="sysmap-label">{layer.label}</div>
              <div className="sysmap-items">
                {layer.items.map((item) => (
                  <span className="sysmap-node" key={item}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
            {idx < SYS_LAYERS.length - 1 && (
              <div className="sysmap-arrow" aria-hidden="true">
                <span />
                ▼
                <span />
              </div>
            )}
          </div>
        ))}
      </div>
      <div className="link-list">
        {SYS_LINKS.map((line) => (
          <div className="link-row" key={line}>
            <span className="link-arrow" aria-hidden="true">→</span>
            <span>{line}</span>
          </div>
        ))}
      </div>

      <Callout type="info" title="Ports are Compose host mappings">
        <p>
          Ports are Compose host mappings in <code>infra/docker-compose.yml</code>. Production adds{' '}
          <code>infra/docker-compose.prod.yml</code>, removing published ports and putting Caddy in front.
          Caddy terminates TLS and applies per-IP rate limits.
        </p>
      </Callout>

      <h2 id="architecture-services">Services &amp; components</h2>
      <div className="service-grid">
        {SERVICES.map((svc) => (
          <article className="service-card" key={svc.name}>
            <div className="service-head">
              <h3>{svc.name}</h3>
              <Pill tone="lime">{svc.service}</Pill>
            </div>
            <dl className="service-meta">
              <div>
                <dt>Host</dt>
                <dd>{svc.host}</dd>
              </div>
              <div>
                <dt>Port</dt>
                <dd>{svc.port}</dd>
              </div>
            </dl>
            <p>{svc.description}</p>
            <div className="service-source">
              <span>source</span>
              <code>{svc.source}</code>
            </div>
          </article>
        ))}
      </div>

      <h2 id="architecture-subdomains">Hosts, subdomains &amp; local ports</h2>
      <p>
        Caddy hosts from <code>server/infra/proxy/Caddyfile</code>, paired with Compose host ports from{' '}
        <code>infra/docker-compose.yml</code>. Optional apps are opt-in via <code>OSV_APPS</code>,{' '}
        <code>EXTRA_APPS</code> or migration.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Caddy host / subdomain</th>
              <th>Backend</th>
              <th>Host port</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {SUBDOMAINS.map((s) => (
              <tr key={s.host}>
                <td>
                  <code className="nowrap">{s.host}</code>
                </td>
                <td>{s.backend}</td>
                <td>
                  <code className="nowrap">{s.port}</code>
                </td>
                <td>{s.note}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h3>Not Caddy hosts</h3>
      <div className="mini-table-grid">
        {INTERNAL_PORTS.map((p) => (
          <div className="mini-table-card" key={p.name}>
            <div className="mini-table-title">
              {p.name} <code>{p.port}</code>
            </div>
            <div className="mini-table-detail">{p.note}</div>
          </div>
        ))}
      </div>

      <h2 id="architecture-data">Data stores &amp; volumes</h2>
      <div className="three-col">
        {DATA_STORES.map((store) => (
          <div className="panel" key={store.name}>
            <h3>{store.name}</h3>
            <p>{store.detail}</p>
          </div>
        ))}
      </div>
      <Callout type="warn" title="Back up signer-data and the custody seed">
        <p>
          <code>signer-data</code> holds <code>/data/signer.sqlite3</code>, keys sealed with{' '}
          <code>signer_master_key</code>. Read the custody seed read-only from{' '}
          <code>CUSTODY_SEED_DIR</code> (default <code>./secrets/custody</code>). Back up both. Secrets
          live in <code>infra/secrets/</code>, not in environment variables.
        </p>
      </Callout>

      <h2 id="architecture-repos">Repository map</h2>
      <p>
        Anchors for the core repositories and the dev-kit companions. Never invent paths — these are the
        real entry points referenced by the contributor skill.
      </p>
      <div className="repo-grid">
        {REPO_MAP.map((repo) => (
          <article className="repo-card" key={repo.repo}>
            <div className="repo-card-head">
              <h3>{repo.repo}</h3>
              <code>{repo.root}</code>
            </div>
            <p>{repo.description}</p>
            <ul className="path-list">
              {repo.paths.map((p) => (
                <li key={p}>
                  <code>{p}</code>
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <h2 id="architecture-e2ee">Format 3 end-to-end encryption</h2>
      <p>{E2EE.since}</p>
      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <h3>Key model</h3>
            <Pill tone="lime">one key pair per conversation</Pill>
          </div>
          <p>{E2EE.model}</p>
          <h4>Rotation</h4>
          <p>{E2EE.rotation}</p>
          <h4>Device limits</h4>
          <div className="pill-list">
            {E2EE.limits.map((limit) => (
              <Pill key={limit} tone="orange">{limit}</Pill>
            ))}
          </div>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h3>Event kinds</h3>
            <Pill tone="neutral">Nostr</Pill>
          </div>
          <ul className="kind-list">
            {E2EE.kinds.map((k) => (
              <li key={k.kind}>
                <span className="kind-num">{k.kind}</span>
                <span className="kind-body">
                  <strong>{k.label}</strong>
                  <span>{k.detail}</span>
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <ul className="check-list">
        {E2EE.notes.map((note) => (
          <li key={note}>{note}</li>
        ))}
      </ul>

      <h2 id="architecture-invariants">Key invariants &amp; API rules</h2>
      <div className="invariant-grid">
        {ARCH_KEY_RULES.map((rule, i) => (
          <div className="invariant-card" key={rule}>
            <span className="invariant-num">{String(i + 1).padStart(2, '0')}</span>
            <p>{rule}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
