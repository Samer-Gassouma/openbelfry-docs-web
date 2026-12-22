import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { searchEntries, type SearchEntry } from '../data/search';

interface SearchModalProps {
  open: boolean;
  entries: SearchEntry[];
  onClose: () => void;
  onSelect: (entry: SearchEntry) => void;
}

const DEFAULT_RESULTS = 7;

export function SearchModal({ open, entries, onClose, onSelect }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  const results = useMemo<SearchEntry[]>(() => {
    if (!query.trim()) {
      return entries.filter((e) => e.kind === 'Section').slice(0, DEFAULT_RESULTS);
    }
    return searchEntries(entries, query).slice(0, 24);
  }, [entries, query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelected(0);
      const id = window.setTimeout(() => inputRef.current?.focus(), 20);
      const previous = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      return () => {
        window.clearTimeout(id);
        document.body.style.overflow = previous;
      };
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    setSelected(0);
  }, [query]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  useEffect(() => {
    if (!open) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${selected}"]`);
    node?.scrollIntoView({ block: 'nearest' });
  }, [selected, open]);

  if (!open) return null;

  const choose = (entry: SearchEntry | undefined) => {
    if (!entry) return;
    onSelect(entry);
    onClose();
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (results.length) setSelected((i) => (i + 1) % results.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (results.length) setSelected((i) => (i - 1 + results.length) % results.length);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[selected]);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setSelected(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setSelected(Math.max(0, results.length - 1));
    }
  };

  const trimmed = query.trim();

  return (
    <div
      className="search-overlay"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="search-dialog" role="dialog" aria-modal="true" aria-label="Search documentation">
        <div className="search-input-row">
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" className="search-input-icon">
            <circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="m20 20-3.5-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
          </svg>
          <input
            ref={inputRef}
            className="search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Search docs, endpoints, MCP tools…"
            aria-label="Search documentation"
            autoComplete="off"
            spellCheck={false}
          />
          <button type="button" className="search-esc" onClick={onClose} aria-label="Close search">
            esc
          </button>
        </div>

        <div className="search-results" ref={listRef} role="listbox" aria-label="Search results">
          <div className="search-results-label">
            {trimmed ? `${results.length} result${results.length === 1 ? '' : 's'}` : 'Jump to a section'}
          </div>
          {results.length === 0 ? (
            <div className="search-empty">
              <p>No matches for “{trimmed}”.</p>
              <p className="search-empty-hint">
                Try “video”, “PKCE”, “bunker”, “export”, “MCP”, “43123”, “Format 3”, “Caddy”
                or “/connect/token”.
              </p>
            </div>
          ) : (
            results.map((entry, i) => (
              <button
                key={`${entry.section}-${entry.title}-${i}`}
                type="button"
                role="option"
                aria-selected={i === selected}
                data-index={i}
                className={`search-result${i === selected ? ' is-selected' : ''}`}
                onMouseMove={() => setSelected(i)}
                onClick={() => choose(entry)}
              >
                <span className={`search-kind kind-${entry.kind.toLowerCase().replace(/\s+/g, '-')}`}>
                  {entry.kind}
                </span>
                <span className="search-result-main">
                  <span className="search-result-title">{entry.title}</span>
                  <span className="search-result-subtitle">{entry.subtitle}</span>
                </span>
                <span className="search-result-arrow" aria-hidden="true">
                  ↵
                </span>
              </button>
            ))
          )}
        </div>

        <div className="search-footer">
          <span>
            <kbd>↑</kbd>
            <kbd>↓</kbd> navigate
          </span>
          <span>
            <kbd>↵</kbd> open
          </span>
          <span>
            <kbd>esc</kbd> close
          </span>
          <span className="search-footer-brand">OpenBelfry Docs</span>
        </div>
      </div>
    </div>
  );
}
