import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BrandMark } from './components/BrandMark';
import { OnThisPage } from './components/OnThisPage';
import { SearchModal } from './components/SearchModal';
import { NAV_GROUPS, NAV_SECTIONS, resolveHash, type SectionId } from './data/nav';
import { buildSearchIndex, type SearchEntry } from './data/search';
import { ApiReference } from './sections/ApiReference';
import { Architecture } from './sections/Architecture';
import { Contributing } from './sections/Contributing';
import { McpAgents } from './sections/McpAgents';
import { Nip46 } from './sections/Nip46';
import { Overview } from './sections/Overview';
import { RunLocally } from './sections/RunLocally';
import { SignIn } from './sections/SignIn';

type Theme = 'dark' | 'light';
const THEME_KEY = 'openbelfry-theme';

function readTheme(): Theme {
  if (typeof document !== 'undefined') {
    const attr = document.documentElement.getAttribute('data-theme');
    if (attr === 'light' || attr === 'dark') return attr;
  }
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') return saved;
  } catch {
    // ignore storage errors
  }
  return 'dark';
}

function SectionView({ section }: { section: SectionId }) {
  switch (section) {
    case 'overview':
      return <Overview />;
    case 'run-locally':
      return <RunLocally />;
    case 'sign-in':
      return <SignIn />;
    case 'nip46':
      return <Nip46 />;
    case 'mcp-agents':
      return <McpAgents />;
    case 'contributing':
      return <Contributing />;
    case 'architecture':
      return <Architecture />;
    case 'api-reference':
      return <ApiReference />;
  }
}

export function App() {
  const initialHash = useMemo(() => resolveHash(window.location.hash), []);
  const [section, setSection] = useState<SectionId>(initialHash.section);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState<Theme>(() => readTheme());
  const [pendingAnchor, setPendingAnchor] = useState<string | null>(initialHash.anchor);
  const pendingRef = useRef<string | null>(initialHash.anchor);
  const anchorTimer = useRef<number | undefined>(undefined);
  const searchIndex = useMemo(() => buildSearchIndex(), []);

  useEffect(() => {
    if (!window.location.hash || !resolveHash(window.location.hash).anchor && !window.location.hash) {
      window.history.replaceState(null, '', `#${initialHash.section}`);
    }
  }, [initialHash.section]);

  useEffect(() => {
    const onHashChange = () => {
      const next = resolveHash(window.location.hash);
      pendingRef.current = next.anchor;
      setPendingAnchor(next.anchor);
      setSection(next.section);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore storage errors
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'light' ? '#ffffff' : '#09090b');
  }, [theme]);

  useEffect(() => {
    if (!pendingRef.current) window.scrollTo({ top: 0, behavior: 'auto' });
    setDrawerOpen(false);
  }, [section]);

  useEffect(() => {
    if (!pendingAnchor) return undefined;
    const anchor = pendingAnchor;
    if (anchorTimer.current) window.clearTimeout(anchorTimer.current);
    anchorTimer.current = window.setTimeout(() => {
      const el = document.getElementById(anchor);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      pendingRef.current = null;
      setPendingAnchor(null);
    }, 90);
    return () => {
      if (anchorTimer.current) window.clearTimeout(anchorTimer.current);
    };
  }, [pendingAnchor, section]);

  // Add a hover '#' anchor link to every h2/h3 inside the page content.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      document.querySelectorAll<HTMLElement>('.section h2[id], .section h3[id]').forEach((heading) => {
        if (heading.querySelector(':scope > .heading-anchor')) return;
        const label = (heading.textContent ?? '').trim();
        const link = document.createElement('a');
        link.className = 'heading-anchor';
        link.href = `#${heading.id}`;
        link.textContent = '#';
        link.setAttribute('aria-label', `Link to ${label}`);
        link.addEventListener('click', (event) => {
          event.preventDefault();
          const target = document.getElementById(heading.id);
          if (!target) return;
          target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          window.history.replaceState(null, '', `#${heading.id}`);
        });
        heading.appendChild(link);
      });
    }, 0);
    return () => window.clearTimeout(timer);
  }, [section]);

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
        if (target?.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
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

  const handleSearchSelect = useCallback(
    (entry: SearchEntry) => {
      setSearchOpen(false);
      if (entry.section === section) {
        if (entry.anchor) setPendingAnchor(entry.anchor);
        else window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      pendingRef.current = entry.anchor ?? null;
      if (entry.anchor) setPendingAnchor(entry.anchor);
      window.location.hash = entry.section;
    },
    [section],
  );

  const activeIndex = NAV_SECTIONS.findIndex((s) => s.id === section);
  const prev = activeIndex > 0 ? NAV_SECTIONS[activeIndex - 1] : null;
  const next = activeIndex < NAV_SECTIONS.length - 1 ? NAV_SECTIONS[activeIndex + 1] : null;
  const toggleTheme = () => setTheme((current) => (current === 'dark' ? 'light' : 'dark'));

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="top-header">
        <div className="header-left">
          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setDrawerOpen(true)}
            aria-label="Open navigation menu"
            aria-expanded={drawerOpen}
          >
            <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <a className="header-brand" href="#overview">
            <BrandMark size={20} />
            <span className="header-title">OpenBelfry Docs</span>
            <span className="header-badge">docs</span>
          </a>
        </div>
        <div className="header-right">
          <button
            type="button"
            className="header-search"
            onClick={() => setSearchOpen(true)}
            aria-label="Search docs"
          >
            <svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-3.5-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
            <span>Search docs...</span>
            <kbd>⌘K</kbd>
          </button>
          <button
            type="button"
            className="icon-btn header-search-mobile"
            onClick={() => setSearchOpen(true)}
            aria-label="Search docs"
          >
            <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
              <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
              <path d="m20 20-3.5-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </button>
          <button
            type="button"
            className="icon-btn theme-toggle"
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {theme === 'dark' ? (
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="2" />
                <path
                  d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" width="17" height="17" aria-hidden="true">
                <path
                  d="M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5Z"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </button>
        </div>
      </header>

      <div className="shell-body">
        <div
          className={`drawer-backdrop${drawerOpen ? ' is-visible' : ''}`}
          onClick={() => setDrawerOpen(false)}
          aria-hidden="true"
        />

        <aside className={`sidebar${drawerOpen ? ' is-open' : ''}`} aria-label="Documentation navigation">
          <div className="sidebar-mobile-head">
            <span className="sidebar-mobile-title">Navigation</span>
            <button
              type="button"
              className="icon-btn"
              onClick={() => setDrawerOpen(false)}
              aria-label="Close navigation"
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path d="M6 6l12 12M18 6 6 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
          <nav className="sidebar-nav">
            {NAV_GROUPS.map((group) => (
              <div className="nav-group" key={group.label}>
                <div className="nav-group-label">{group.label}</div>
                {group.items.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`sidebar-link${item.id === section ? ' is-active' : ''}`}
                    aria-current={item.id === section ? 'page' : undefined}
                    onClick={() => setDrawerOpen(false)}
                  >
                    {item.label}
                  </a>
                ))}
              </div>
            ))}
          </nav>
        </aside>

        <main className="content" id="main-content">
          <div className="content-inner">
            <SectionView section={section} />

            <nav className="pager" aria-label="Page navigation">
              {prev ? (
                <a className="pager-link pager-prev" href={`#${prev.id}`}>
                  <span className="pager-dir">Previous</span>
                  <span className="pager-title">{prev.label}</span>
                </a>
              ) : (
                <span className="pager-spacer" />
              )}
              {next ? (
                <a className="pager-link pager-next" href={`#${next.id}`}>
                  <span className="pager-dir">Next</span>
                  <span className="pager-title">{next.label}</span>
                </a>
              ) : (
                <span className="pager-spacer" />
              )}
            </nav>

            <footer className="site-footer">
              <span>OpenBelfry Documentation</span>
              <span className="site-footer-sep">·</span>
              <span>Hash-routed static export</span>
            </footer>
          </div>
        </main>

        <OnThisPage section={section} />
      </div>

      <SearchModal
        open={searchOpen}
        entries={searchIndex}
        onClose={() => setSearchOpen(false)}
        onSelect={handleSearchSelect}
      />
    </div>
  );
}
