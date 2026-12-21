import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import {
  ARCH_KEY_RULES,
  DATA_STORES,
  E2EE,
  INTERNAL_PORTS,
  MONOREPO_TREE,
  REPO_MAP,
  SERVICE_PORTS,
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

const E2EE_DEVICE_LIST = `kind 8570, pubkey = <belfry key>  (written by the belfry; a regular, never-replaced event)
tags:
  ["p", <account>]
  ["n", "<counter, from 1>"]
  ["prev", <id of list n-1>]          # absent for n = 1
  ["device", <device pubkey>] ...     # 0-20 live chat devices, sorted
content: ""

# Current list for an account = valid 8570 with the highest n whose prev chain is intact.
# Devices = the account's live chat sessions used in the last 30 days, newest 20.`;

const E2EE_KEY_RUMOR = `// Key rumor carried inside kind 8571 envelopes (never published in clear)
{
  "kind": 8571,
  "pubkey": "<maker device pubkey>",
  "created_at": 1790000000,
  "content": "<k hex: the conversation secret>",
  "tags": [
    ["K", "<K hex: public half, names the key>"],
    ["p", "<account>"], ...
    ["list", "<account>", "<list id>"], ...
    ["h", "<group id>"]                  // private groups only
  ]
}`;

const E2EE_ENVELOPES = `# People conversation envelope — one per person, community relay
kind 8571, pubkey = <one-time key E>, created_at = now
tags: ["p", <account>], ["d", <alias>]
content: JSON {
  "<device pubkey>": nip44(conv(E secret, device pubkey),
                       <seal JSON>),
  ...
}
# seal = kind 13 signed by the maker device,
#   content = nip44(conv(maker device secret, device pubkey), key rumor JSON)
# alias = hex(sha256("belfry:key:" + K + ":" + account))
# A device that meets an unknown K fetches {kinds:[8571], "#p":[me], "#d":[alias]}.

# Private group envelope — one event for the whole group, groups relay
kind 8571, pubkey = <maker's account (signed through the signer)>
tags: ["h", <group id>], ["d", <K>]
content: JSON {
  "<device pubkey>": nip44(conv(maker device secret, device pubkey), key rumor JSON),
  ...,
  "maker": "<maker device pubkey>"
}`;

const E2EE_MESSAGES = `# People conversation (one copy per person, sender included) — community relay
kind 8572, pubkey = <one-time key>, created_at = now
tags: ["p", <account>], ["d", <alias of K for that account>],
      ["silent", "1"] on the sender's own copy
content: nip44(conv(one-time secret, K), <seal JSON>)

# seal = kind 13 signed by the sending device,
#   content = nip44(conv(device secret, K), rumor JSON)
# rumor = unsigned event: kinds 14/15/7/5/1301 in people conversations,
#         to-dos 2100-2103 in Notes to myself, every group event in private groups.

# Private group — one event, groups relay, outer pubkey = sender's account
kind 8572, pubkey = <sender's account (through the signer)>, created_at = now
tags: ["h", <group id>], ["d", <K>]
content: <seal JSON>

# Typing indicators use the same framing with ephemeral outer kind 28572
# and a kind 20100 rumor, only with a key already held (docs/typing.md).`;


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

      <h2 id="architecture-ports">Complete service &amp; port table</h2>
      <p>
        Every service in the Compose project, its Caddy hostname, its local host port mapping, and what
        it does. Ports are Compose host mappings in <code>infra/docker-compose.yml</code>; the production
        overlay publishes nothing except Caddy.
      </p>
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Service</th>
              <th>Host / subdomain</th>
              <th>Local port</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {SERVICE_PORTS.map((svc) => (
              <tr key={svc.service}>
                <td><strong>{svc.service}</strong></td>
                <td><code className="cell-code">{svc.host}</code></td>
                <td><code className="nowrap">{svc.port}</code></td>
                <td>{svc.notes}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 id="architecture-monorepo">Monorepo directory map</h2>
      <p>
        The full directory layout across the core server, chat and dev-kit repositories. Requirements in{' '}
        <code>server/docs/requirements/*.md</code> outrank older docs; code is the last word when they
        disagree.
      </p>
      <CodeBlock
        code={MONOREPO_TREE}
        lang="text"
        title="Verified monorepo directory map"
      />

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

      <h3 id="architecture-not-caddy">Not Caddy hosts</h3>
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
      <h3 id="architecture-e2ee-keys">Keys: device keys, conversation keys and NIP-44</h3>
      <p>
        Format 3 replaces the older per-person letterbox key with a <strong>group key per
        conversation</strong>. Every device (browser or installed app) makes its own device key at
        sign-in — the NIP-46 session’s client key, generated on the device and never sent anywhere.
        The belfry publishes each person’s device list as kind <code>8570</code> containing public keys
        only; the highest <code>n</code> with an intact <code>prev</code> chain is the current list.
      </p>
      <p>
        The sending device creates a conversation key pair <code>K/k</code> (a 32-byte x-only public
        key <code>K</code> naming the key, and secret <code>k</code>). It encrypts <code>k</code> once
        per participant device using <strong>NIP-44</strong> with a conversation key derived from the
        maker’s device secret and that device’s public key:{' '}
        <code>nip44(conv(makerSecret, devicePub), key_rumor)</code>. Every message is then encrypted
        for the conversation key’s public half with NIP-44:{' '}
        <code>nip44(conv(deviceSecret, K), rumor)</code>. The belfry’s signer holds identity keys and
        never has any part in this encryption.
      </p>
      <CodeBlock code={E2EE_DEVICE_LIST} lang="text" title="Kind 8570 — device list written by the belfry" />
      <CodeBlock code={E2EE_KEY_RUMOR} lang="json" title="Kind 8571 — key rumor inside an envelope" />

      <h3 id="architecture-e2ee-envelopes">Envelopes (8571) and messages (8572)</h3>
      <p>
        A key envelope is published before the first message that uses the key. In a people
        conversation (a private message, a group message, Notes to myself), one envelope is written per
        participant account on the community relay, with the key’s <code>d</code> tag set to{' '}
        <code>sha256("belfry:key:" + K + ":" + account)</code> so other relay members cannot tell which
        people share a key. Each device finds its own entry in the content map and keeps <code>k</code>{' '}
        locally. In a private group, a single envelope is published on the groups relay with tags{' '}
        <code>h</code> (group id) and <code>d</code> (<code>K</code>), signed through the signer as the
        maker’s account.
      </p>
      <CodeBlock code={E2EE_ENVELOPES} lang="text" title="Kind 8571 — people envelope vs private-group envelope" />
      <p>
        Message rumors keep their normal kinds (14, 15, 7, 5, 1301; personal to-dos 2100–2103 in Notes
        to myself; every event in a private group). The sending device wraps each rumor in a kind{' '}
        <code>13</code> seal signed with its device key, encrypts the seal with <code>k</code> for{' '}
        <code>K</code>, then wraps that in a kind <code>8572</code> outer event using a one-time key.
        Receivers open the outer event, fetch <code>k</code> via the <code>d</code> tag if needed,
        verify the seal’s signature and check that the signer is a device on the author’s current (or
        recently removed) device list.
      </p>
      <CodeBlock code={E2EE_MESSAGES} lang="text" title="Kind 8572 — people copies vs private-group message" />

      <h3 id="architecture-e2ee-channels">Encrypted channels: people conversations vs private groups</h3>
      <div className="two-col">
        <div className="panel">
          <h3 id="architecture-e2ee-people">People conversations</h3>
          <p>
            A conversation is the set of accounts in the rumor’s <code>p</code> tags plus the author
            (one person only = Notes to myself). Its device set is the union of the current kind 8570
            lists of its people. It is encrypted with Format 3 when the device set has 1–100 devices and
            the belfry’s switch is on; over 100 devices it simply has no lock.
          </p>
        </div>
        <div className="panel">
          <h3 id="architecture-e2ee-groups">Private groups</h3>
          <p>
            A private group is a NIP-29 group whose metadata is private. Its people are read from the
            group member list (kind 39002) on the groups relay, and its events live on the groups relay
            with an <code>h</code> tag. Every group event — messages, replies, reactions, edits,
            deletions, files, to-dos, polls — is framed with the group’s conversation key. The groups
            relay hides private-group events from non-members and accepts 8571/8572 from members.
          </p>
        </div>
      </div>
      <p>
        Rotation is lazy and conflict-free: the next sender creates a fresh key when any device list
        changed or the current key is 30 days old, and publishes its envelopes <em>before</em> the
        first message naming it. Two senders making a key at the same moment is fine because every
        message names its own key and every device can fetch both.
      </p>

      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <h3 id="architecture-e2ee-model">Key model</h3>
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
            <h3 id="architecture-e2ee-kinds">Event kinds</h3>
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

      <h3 id="architecture-e2ee-lifecycle">New devices, key packs, limits and privacy boundary</h3>
      <ul className="check-list">
        <li>
          <strong>New device:</strong> it signs in (6-digit code), the belfry writes a new 8570 list, and
          from the next message every sender’s key includes it. It reads and writes new messages at
          once; earlier messages need keys it lacks, so it asks with kind <code>8574</code>. An older
          device shows “Share earlier messages / Remove this device”, shares keys in kind{' '}
          <code>8573</code> key packs (≤ 40,000 bytes each) or revokes the session, and answers with
          kind <code>8575</code>.
        </li>
        <li>
          <strong>Removal:</strong> revoking the session writes a new device list; the removed device
          gets no later keys, is signed out, and deletes its messages and keys the next time it is
          online. It keeps whatever it already fetched.
        </li>
        <li>
          <strong>Limits:</strong> 20 devices per person; people conversations encrypt up to 100 devices
          and have no lock above that; private groups encrypt up to 1,000 devices (envelopes may span
          several 8571 events with the same <code>d</code>, at most 200 entries each) and refuse to send
          above 1,000 rather than fall back.
        </li>
        <li>
          <strong>Files:</strong> private-group files are AES-256-GCM encrypted on the device before
          Blossom upload.
        </li>
        <li>
          <strong>The belfry as a sender:</strong> e-mail in/out is a sender whose device is the belfry
          key (rumor kind 1301 or group inbox card); the belfry makes a conversation key, publishes
          envelopes, forgets clear text, and stores mail encrypted. Push announces kind 8572 without
          content.
        </li>
        <li>
          <strong>What is not protected:</strong> metadata (who writes to whom, when, how much) is
          visible to the belfry. A dishonest belfry or a mailbox takeover can add a device and read{' '}
          <em>new</em> messages from then on, never earlier ones; every device of that person shows the
          addition with Remove. Anyone holding an unlocked device reads what that device can read.
        </li>
      </ul>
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
