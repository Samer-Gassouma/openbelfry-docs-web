import type { ReactNode } from 'react';

type CalloutType = 'info' | 'tip' | 'warn' | 'danger';

interface CalloutProps {
  type?: CalloutType;
  title?: string;
  children: ReactNode;
}

const GLYPH: Record<CalloutType, string> = {
  info: 'i',
  tip: '✦',
  warn: '!',
  danger: '×',
};

export function Callout({ type = 'info', title, children }: CalloutProps) {
  return (
    <div className={`callout callout-${type}`} role={type === 'danger' || type === 'warn' ? 'note' : undefined}>
      <div className="callout-icon" aria-hidden="true">
        {GLYPH[type]}
      </div>
      <div className="callout-body">
        {title && <div className="callout-title">{title}</div>}
        <div className="callout-content">{children}</div>
      </div>
    </div>
  );
}
