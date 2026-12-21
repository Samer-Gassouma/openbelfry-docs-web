import { BrandMark } from '../components/BrandMark';
import { Callout } from '../components/Callout';
import { CodeBlock } from '../components/CodeBlock';
import { PageHeader } from '../components/PageHeader';
import { Pill } from '../components/Pill';
import { formatVideoTime } from '../components/VideoWalkthrough';
import { NAV_SECTIONS } from '../data/nav';
import { VIDEO_WALKTHROUGHS } from '../data/videos';

const SHIPPED = [
  'onboarding :8100',
  'signer :8200 (internal)',
  'relay (rnostr)',
  'groups-relay (zooid, NIP-29)',
  'bunker relay (keycast-relay)',
  'blossom-gate → blossom',
  'git (ngit-grasp)',
  'mail-in :2525',
  'chat (shipped static)',
  'Caddy proxy',
];

const OPTIONAL = [
  'Odoo 19 + Postgres 16 (--odoo, shop.<domain>)',
  'Vote anonymous polls',
  'Village: people, market, photos, programme',
  'calendar, groups, wallet static apps',
  'mint (Cashu), issuer / verifier (walt.id)',
  'push-gateway (PUSH_GATEWAY=1)',
  'Keycast + Authentik (legacy)',
];

const QUICKSTART_CARDS = [
  {
    id: 'nextjs',
    href: '#nextjs-starter',
    tag: 'Web app',
    title: 'Ship a Next.js app with Sign in with Belfry',
    body: 'Clone the Next.js 15 starter, set five env vars, and get OAuth 2.0 + PKCE, a signed HttpOnly session cookie, a dashboard and CSV/JSON export.',
    code: `cp .env.example .env.local
openssl rand -hex 32      # paste into SESSION_SECRET
npm install && npm run dev`,
    lang: 'bash',
    link: 'Open the Next.js starter guide',
  },
  {
    id: 'mcp',
    href: '#mcp-agents',
    tag: 'Agents',
    title: 'Connect your agent over MCP',
    body: 'One command signs you in through the browser on 127.0.0.1:43123 and prints or writes config for Claude Code, Cursor, Codex and OpenCode.',
    code: `openbelfry-mcp setup --belfry example.org`,
    lang: 'bash',
    link: 'See all 10 MCP tools',
  },
  {
    id: 'oauth',
    href: '#sign-in',
    tag: 'OAuth 2.0',
    title: 'Integrate Sign in with Belfry yourself',
    body: 'Redirect to /connect/authorize with PKCE S256, exchange the single-use code at /connect/token, and connect to the returned bunker:// URL over NIP-46.',
    code: `GET https://belfry.<domain>/connect/authorize
  ?client_id=<your app>&redirect_uri=<your page>
  &state=<random>&code_challenge=<S256>
  &code_challenge_method=S256`,
    lang: 'http',
    link: 'Read the sign-in specification',
  },
  {
    id: 'contribute',
    href: '#contributing',
    tag: 'Core',
    title: 'Contribute to server or chat',
    body: 'Use the verified recipes for onboarding API endpoints and chat screens, the shared invariants, and the full SKILL.md and AGENTS.md files.',
    code: `cd server/services/onboarding
pytest
ruff check . && ruff format --check .`,
    lang: 'bash',
    link: 'Open the contributor guide',
  },
];

export function Overview() {
  return (
    <div className="section">
      <PageHeader
        num="01"
        kicker="Overview & Quickstart"
        title="Run a belfry. Sign people in. Ship apps."
        lead={
          <>
            OpenBelfry is a community-run server: one Docker Compose project (<code>belfry</code>) plus
            browser and phone apps. Caddy is the only public entry point. Everything on this site is
            grounded in the actual repositories — verified endpoints, ports, CLI flags and contracts.
          </>
        }
        pills={
          <>
            <Pill tone="lime">7 guides</Pill>
            <Pill tone="neutral">48 verified endpoints</Pill>
            <Pill tone="neutral">10 MCP tools</Pill>
            <Pill tone="orange">3 video walkthroughs</Pill>
          </>
        }
      />

      <div className="hero-card">
        <div className="hero-card-brand">
          <BrandMark size={54} />
          <div>
            <div className="hero-card-title">Belfry dark forest palette</div>
            <div className="hero-card-sub">Native docs surface · zero external font dependencies</div>
          </div>
        </div>
        <div className="swatches" aria-label="Theme colors">
          {[
            ['#1a231d', 'bg'],
            ['#2b3a31', 'surface'],
            ['#33453a', 'surface-2'],
            ['#d6ff52', 'accent'],
            ['#f89b0e', 'orange'],
            ['#f3f6f1', 'text'],
          ].map(([hex, name]) => (
            <div className="swatch" key={name}>
              <span className="swatch-dot" style={{ background: hex }} />
              <span className="swatch-name">{name}</span>
              <span className="swatch-hex">{hex}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="stat-grid">
        <div className="stat-card">
          <div className="stat-value">1</div>
          <div className="stat-label">Docker Compose project, Caddy as the only public entry</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">3</div>
          <div className="stat-label">Sign-in paths: OAuth PKCE, NIP-17 DM / HTTPS sessions, MCP browser flow</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">8570–8575</div>
          <div className="stat-label">Format 3 E2EE kinds: device lists, envelopes, messages, key packs, asks/answers</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">43123</div>
          <div className="stat-label">Fixed local callback port for openbelfry-mcp setup and login</div>
        </div>
      </div>

      <h2 id="overview-start">What is OpenBelfry?</h2>
      <p>
        OpenBelfry is a community-run server: one Docker Compose project (<code>belfry</code>) plus
        browser/phone apps. Caddy is the only public entry point. A default install runs Belfry’s own
        signer (<code>SIGNER=belfry</code>), own SQLite register (<code>REGISTER=belfry</code>),
        community relay (rnostr), groups relay (zooid, NIP-29), Blossom, mail, console, chat, and git.
      </p>

      <div className="feature-grid">
        <div className="feature-card">
          <div className="feature-icon" aria-hidden="true">⌂</div>
          <h3>Every member has a belfry address</h3>
          <p>
            A NIP-05 name like <code>xavier@belfry.sh</code> whose key the belfry’s signer holds. Apps
            never see that key — they open a session and ask the signer to sign.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" aria-hidden="true">✦</div>
          <h3>OAuth 2.0 + PKCE for web apps</h3>
          <p>
            <code>belfry.&lt;domain&gt;/connect/authorize</code> returns a <code>bunker_url</code> over
            NIP-46. Only apps an admin approved at <code>belfry.&lt;domain&gt;/apps</code> get a session.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" aria-hidden="true">⇄</div>
          <h3>Headless sign-in for agents and phones</h3>
          <p>
            Non-redirect apps sign in as <code>name@domain</code> with a NIP-17 gift-wrapped DM or NIP-98
            signed HTTPS calls to <code>/api/v1/session</code> and <code>/api/v1/session/verify</code>.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon" aria-hidden="true">◆</div>
          <h3>Format 3 end-to-end encryption</h3>
          <p>
            One conversation key pair per conversation; each message names its key. Device keys never
            leave the device, and signer identity keys do not decrypt conversations.
          </p>
        </div>
      </div>

      <h2 id="overview-videos">Video Walkthroughs</h2>
      <p>
        Three screen-recorded walkthroughs cover the core developer paths. Play each preview inline
        or jump straight to the full section with embedded chapters, copyable code and troubleshooting.
      </p>
      <div className="video-showcase-grid">
        {VIDEO_WALKTHROUGHS.map((video, index) => (
          <article className="video-showcase-card" key={video.id}>
            <div className="video-showcase-preview">
              <video
                controls
                playsInline
                preload="metadata"
                src={video.src}
                aria-label={`${video.title} preview`}
              >
                Your browser cannot play {video.filename}.
              </video>
            </div>
            <div className="video-showcase-body">
              <div className="video-showcase-top">
                <span className="video-showcase-num">Walkthrough {String(index + 1).padStart(2, '0')}</span>
                <Pill tone="lime">{video.duration}</Pill>
              </div>
              <h3 className="video-showcase-title">{video.title}</h3>
              <p>{video.subtitle}</p>
              <div className="video-showcase-chapters">
                {video.chapters.map((chapter) => (
                  <span className="video-showcase-chapter" key={`${video.id}-${chapter.seconds}`}>
                    <strong>{formatVideoTime(chapter.seconds)}</strong>
                    {chapter.label}
                  </span>
                ))}
              </div>
              <div className="video-showcase-links">
                <a className="video-showcase-jump" href={video.sectionHref}>
                  {video.sectionLabel} <span aria-hidden="true">→</span>
                </a>
                <a className="video-showcase-download" href={video.src} download>
                  Download MP4
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      <h2 id="overview-quickstart">Choose your quickstart</h2>
      <p>
        Four verified entry points. Each card links to the full section, and every snippet copies in one
        click.
      </p>
      <div className="quickstart-grid">
        {QUICKSTART_CARDS.map((card, i) => (
          <div className="quickstart-card" key={card.id}>
            <div className="quickstart-head">
              <span className="quickstart-step">{String(i + 1).padStart(2, '0')}</span>
              <Pill tone={i === 1 ? 'lime' : 'neutral'}>{card.tag}</Pill>
            </div>
            <h3>{card.title}</h3>
            <p>{card.body}</p>
            <CodeBlock code={card.code} lang={card.lang} />
            <a className="card-link" href={card.href}>
              {card.link} <span aria-hidden="true">→</span>
            </a>
          </div>
        ))}
      </div>

      <h2 id="overview-defaults">Default install at a glance</h2>
      <div className="two-col">
        <div className="panel">
          <div className="panel-head">
            <h3>Shipped by default</h3>
            <Pill tone="lime">SIGNER=belfry · REGISTER=belfry</Pill>
          </div>
          <div className="pill-list">
            {SHIPPED.map((item) => (
              <Pill key={item} tone="neutral">{item}</Pill>
            ))}
          </div>
          <p className="panel-note">
            A belfry on <code>SIGNER=belfry</code> and <code>REGISTER=belfry</code> needs neither Odoo,
            Authentik, Keycast nor Redis. Identity keys live in <code>services/signer</code>.
          </p>
        </div>
        <div className="panel">
          <div className="panel-head">
            <h3>Optional &amp; legacy</h3>
            <Pill tone="orange">opt-in profiles</Pill>
          </div>
          <ul className="check-list muted-checks">
            {OPTIONAL.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <Callout type="info" title="Source of truth">
        <p>
          Requirements in <code>server/docs/requirements/*.md</code> outrank older docs; code is the last
          word when they disagree. Public docs live at <code>https://openbelfry.org/docs</code>. Never
          invent paths, ports, env vars, endpoints, kinds or commands.
        </p>
      </Callout>

      <h2 id="overview-map">All sections</h2>
      <div className="section-map">
        {NAV_SECTIONS.map((s) => (
          <a key={s.id} className="section-map-item" href={`#${s.id}`}>
            <span className="section-map-num">{s.num}</span>
            <span className="section-map-body">
              <span className="section-map-title">{s.label}</span>
              <span className="section-map-blurb">{s.blurb}</span>
            </span>
            <span className="section-map-arrow" aria-hidden="true">→</span>
          </a>
        ))}
      </div>
    </div>
  );
}
