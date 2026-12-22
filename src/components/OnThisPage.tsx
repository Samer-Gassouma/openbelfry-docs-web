import { useCallback, useEffect, useRef, useState } from 'react';

interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

interface OnThisPageProps {
  section: string;
}

function cleanHeadingText(node: Element): string {
  const clone = node.cloneNode(true) as HTMLElement;
  clone.querySelectorAll('.heading-anchor').forEach((a) => a.remove());
  return (clone.textContent ?? '').replace(/\s+/g, ' ').trim();
}

export function OnThisPage({ section }: OnThisPageProps) {
  const [headings, setHeadings] = useState<TocHeading[]>([]);
  const [activeId, setActiveId] = useState<string>('');
  const activeRef = useRef<string>('');

  useEffect(() => {
    let cancelled = false;
    const collect = () => {
      if (cancelled) return;
      const nodes = Array.from(
        document.querySelectorAll<HTMLElement>('.section h2[id], .section h3[id]'),
      );
      const next = nodes.map((node) => ({
        id: node.id,
        text: cleanHeadingText(node),
        level: (node.tagName === 'H3' ? 3 : 2) as 2 | 3,
      }));
      setHeadings(next);
      if (next.length > 0) {
        const initial = next.find((h) => h.id === activeRef.current)?.id ?? next[0].id;
        activeRef.current = initial;
        setActiveId(initial);
      } else {
        activeRef.current = '';
        setActiveId('');
      }
    };

    collect();
    const timer = window.setTimeout(collect, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [section]);

  useEffect(() => {
    if (headings.length === 0) return undefined;
    const elements = headings
      .map((heading) => document.getElementById(heading.id))
      .filter((el): el is HTMLElement => Boolean(el));
    if (elements.length === 0) return undefined;

    const pickActive = () => {
      const threshold = 120;
      let candidate = elements[0].id;
      for (const el of elements) {
        if (el.getBoundingClientRect().top <= threshold) candidate = el.id;
        else break;
      }
      const atBottom =
        window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      if (atBottom) candidate = elements[elements.length - 1].id;
      if (candidate !== activeRef.current) {
        activeRef.current = candidate;
        setActiveId(candidate);
      }
    };

    const observer = new IntersectionObserver(
      () => pickActive(),
      { rootMargin: '-15% 0px -70% 0px', threshold: [0, 1] },
    );
    for (const el of elements) observer.observe(el);
    window.addEventListener('scroll', pickActive, { passive: true });
    window.addEventListener('resize', pickActive);
    pickActive();

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', pickActive);
      window.removeEventListener('resize', pickActive);
    };
  }, [headings]);

  const jumpTo = useCallback((id: string) => {
    const target = document.getElementById(id);
    if (!target) return;
    activeRef.current = id;
    setActiveId(id);
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, []);

  return (
    <aside className="toc-sidebar" aria-label="On this page">
      <div className="toc-inner">
        <div className="toc-label">On this page</div>
        {headings.length === 0 ? (
          <p className="toc-empty">No headings on this page.</p>
        ) : (
          <nav className="toc-nav">
            {headings.map((heading) => (
              <button
                key={heading.id}
                type="button"
                className={`toc-link toc-level-${heading.level}${heading.id === activeId ? ' is-active' : ''}`}
                onClick={() => jumpTo(heading.id)}
                aria-current={heading.id === activeId ? 'location' : undefined}
              >
                {heading.text}
              </button>
            ))}
          </nav>
        )}
      </div>
    </aside>
  );
}
