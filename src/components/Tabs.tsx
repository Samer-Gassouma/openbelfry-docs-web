import { useState, type ReactNode } from 'react';

export interface TabItem {
  id: string;
  label: string;
  content: ReactNode;
}

interface TabsProps {
  items: TabItem[];
  label?: string;
  defaultId?: string;
  className?: string;
}

export function Tabs({ items, label = 'Tabs', defaultId, className = '' }: TabsProps) {
  const [activeId, setActiveId] = useState<string>(defaultId ?? items[0]?.id ?? '');
  const active = items.find((item) => item.id === activeId) ?? items[0];
  if (!active) return null;

  const onKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
    e.preventDefault();
    const nextIndex = e.key === 'ArrowRight' ? (index + 1) % items.length : (index - 1 + items.length) % items.length;
    const next = items[nextIndex];
    setActiveId(next.id);
    document.getElementById(`${label}-${next.id}`)?.focus();
  };

  return (
    <div className={`tabs ${className}`.trim()}>
      <div className="tabs-list" role="tablist" aria-label={label}>
        {items.map((item, index) => (
          <button
            key={item.id}
            type="button"
            role="tab"
            id={`${label}-${item.id}`}
            aria-selected={item.id === active.id}
            aria-controls={`${label}-panel-${item.id}`}
            tabIndex={item.id === active.id ? 0 : -1}
            className={`tabs-tab${item.id === active.id ? ' is-active' : ''}`}
            onClick={() => setActiveId(item.id)}
            onKeyDown={(e) => onKeyDown(e, index)}
          >
            {item.label}
          </button>
        ))}
      </div>
      <div
        className="tabs-panel"
        role="tabpanel"
        id={`${label}-panel-${active.id}`}
        aria-labelledby={`${label}-${active.id}`}
      >
        {active.content}
      </div>
    </div>
  );
}
