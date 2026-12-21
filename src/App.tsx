import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { OnThisPage } from './components/OnThisPage';
import { SearchModal } from './components/SearchModal';
import { isSectionId, NAV_SECTIONS, type SectionId } from './data/nav';
import { buildSearchIndex, type SearchEntry } from './data/search';
import { ApiReference } from './sections/ApiReference';
import { Architecture } from './sections/Architecture';
import { Contributing } from './sections/Contributing';
import { McpAgents } from './sections/McpAgents';
import { NextjsStarter } from './sections/NextjsStarter';
import { Overview } from './sections/Overview';
import { SignIn } from './sections/SignIn';

function readSectionFromHash(): SectionId {
  const raw = window.location.hash.replace(/^#\/?/, '').split('?')[0];
  return isSectionId(raw) ? raw : 'overview';
}

function SectionView({ section }: { section: SectionId }) {
  switch (section) {
    case 'overview':
      return <Overview />;
    case 'architecture':
      return <Architecture />;
    case 'sign-in':
      return <SignIn />;
    case 'nextjs-starter':
      return <NextjsStarter />;
    case 'mcp-agents':
      return <McpAgents />;
    case 'contributing':
      return <Contributing />;
    case 'api-reference':
      return <ApiReference />;
  }
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform);

export function App() {
  const [section, setSection] = useState<SectionId>(() => readSectionFromHash());
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(null);
  const anchorTimer = useRef<number | undefined>(undefined);
  const searchIndex = useMemo(() => buildSearchIndex(), []);

  useEffect(() => {
    if (!window.location.hash || !isSectionId(window.location.hash.replace(/^#/, ''))) {
      window.history.replaceState(null, '', `#${readSectionFromHash()}`);
    }
    const onHashChange = () => {
      setSection(readSectionFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setDrawerOpen(false);
  }, [section]);

  useEffect(() => {
    if (!pendingAnchor) return undefined;
    const anchor = pendingAnchor;
    if (anchorTimer.current) window.clearTimeout(anchorTimer.current);
    anchorTimer.current = window.setTimeout(() => {
      const el = document.getElementById(anchor);
      if (el) {
        const rect = el.getBoundingClientRect();
        const offset = window.innerWidth <= 960 ? 78 : 24;
        window.scrollTo({ top: Math.max(0, rect.top + window.scrollY - offset), behavior: 'smooth' });
      }
      setPendingAnchor(null);
    }, 90);
    return () => {
      if (anchorTimer.current) window.clearTimeout(anchorTimer.current);
    };
  }, [pendingAnchor, section]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === '/' && !searchOpen) {
        const target = e.target as HTMLElement | null;
        const tag = target?.tagName;
        if (
          target?.isContentEditable ||
          tag === 'INPUT' ||
          tag === 'TEXTAREA' ||
          tag === 'SELECT'
        ) {
          return;
        }
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  useEffect(() => {
    if (!drawerOpen) return undefined;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [drawerOpen]);

  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null;
      const link = target?.closest?.('a[href^="#"]') as HTMLAnchorElement | null;
      if (!link) return;
      const raw = (link.getAttribute('href') ?? '').slice(1);
      if (!raw || isSectionId(raw)) return;
      const el = document.getElementById(raw);
      if (!el) return;
      event.preventDefault();
      const offset = window.innerWidth <= 960 ? 78 : 24;
      const rect = el.getBoundingClientRect();
      window.scrollTo({ top: Math.max(0, rect.top + window.scrollY - offset), behavior: 'smooth' });
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  const handleSearchSelect = useCallback((entry: SearchEntry) => {
    setSearchOpen(false);
    if (entry.section === section) {
      if (entry.anchor) {
        setPendingAnchor(entry.anchor);
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
      return;
    }
    if (entry.anchor) setPendingAnchor(entry.anchor);
    window.location.hash = entry.section;
  }, [section]);

  const activeIndex = NAV_SECTIONS.findIndex((s) => s.id === section);
  const prev = activeIndex > 0 ? NAV_SECTIONS[activeIndex - 1] : null;
  const next = activeIndex < NAV_SECTIONS.length - 1 ? NAV_SECTIONS[activeIndex + 1] : null;

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <div
        className={`drawer-backdrop${drawerOpen ? ' is-visible' : ''}`}
        onClick={() => setDrawerOpen(false)}
        aria-hidden="true"
      />

      <aside className={`sidebar${drawerOpen ? ' is-open' : ''}`} aria-label="Documentation navigation">
        <div className="sidebar-brand-row">
          <a className="sidebar-brand" href="#overview" onClick={() => setDrawerOpen(false)}>
            <BrandMark size={32} />
            <span className="sidebar-brand-text">
              <span className="sidebar-brand-name">OpenBelfry</span>
              <span className="sidebar-brand-sub">Documentation</span>
            </span>
          </a>
          <button
            type="button"
            className="sidebar-close"
            onClick={() => setDrawerOpen(false)}
            aria-label="Close navigation"
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path
                d="M6 6l12 12M18 6 6 18"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </div>

        <button type="button" className="search-trigger" onClick={() => setSearchOpen(true)}>
          <span className="search-trigger-left">
            <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <path
                d="m20 20-3.5-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
            <span>Search docs…</span>
          </span>
          <span className="search-trigger-keys">
            <kbd>/</kbd>
            <kbd>{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </span>
        </button>

        <div className="sidebar-section-label">Guides</div>
        <nav className="sidebar-nav">
          {NAV_SECTIONS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              className={`sidebar-link${item.id === section ? ' is-active' : ''}`}
              aria-current={item.id === section ? 'page' : undefined}
              onClick={() => setDrawerOpen(false)}
            >
              <span className="sidebar-link-num">{item.num}</span>
              <span className="sidebar-link-body">
                <span className="sidebar-link-label">{item.label}</span>
              </span>
            </a>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="sidebar-badge-row">
            <span className="pill pill-lime">Verified source</span>
            <span className="pill pill-neutral">Static export</span>
          </div>
          <p className="sidebar-footer-note">
            Self-hosted fonts: Source Serif 4, Inter and JetBrains Mono. No external requests.
          </p>
        </div>
      </aside>

      <div className="main-column">
        <header className="mobile-topbar">
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">
              <path
                d="M4 7h16M4 12h16M4 17h16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
          <a className="topbar-brand" href="#overview">
            <BrandMark size={22} />
            <span>OpenBelfry Docs</span>
          </a>
          <button
            type="button"
            className="topbar-icon-btn"
            onClick={() => setSearchOpen(true)}
            aria-label="Search documentation"
          >
            <svg viewBox="0 0 24 24" width="21" height="21" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <path
                d="m20 20-3.5-3.5"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </button>
        </header>

        <main className="content" id="main-content">
          <SectionView section={section} />

          <nav className="pager" aria-label="Section navigation">
            {prev ? (
              <a className="pager-link pager-prev" href={`#${prev.id}`}>
                <span className="pager-dir">← Previous</span>
                <span className="pager-title">
                  <span className="pager-num">{prev.num}</span>
                  {prev.label}
                </span>
              </a>
            ) : (
              <span className="pager-spacer" />
            )}
            {next ? (
              <a className="pager-link pager-next" href={`#${next.id}`}>
                <span className="pager-dir">Next →</span>
                <span className="pager-title">
                  <span className="pager-num">{next.num}</span>
                  {next.label}
                </span>
              </a>
            ) : (
              <span className="pager-spacer" />
            )}
          </nav>

          <footer className="site-footer">
            <div className="site-footer-brand">
              <BrandMark size={20} />
              <span>OpenBelfry Documentation</span>
            </div>
            <p>
              Synthesized from the OpenBelfry repositories, skill files, Next.js starter and MCP server.
              Hash-routed static export — every section link is shareable.
            </p>
          </footer>
        </main>
      </div>

      <OnThisPage section={section} />

      <SearchModal
        open={searchOpen}
        entries={searchIndex}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSearchSelect}
      />
    </div>
  );
}
