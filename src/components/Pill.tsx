import type { ReactNode } from 'react';

interface PillProps {
  tone?: 'lime' | 'orange' | 'neutral' | 'danger' | 'outline';
  children: ReactNode;
  className?: string;
}

export function Pill({ tone = 'neutral', children, className = '' }: PillProps) {
  return <span className={`pill pill-${tone} ${className}`.trim()}>{children}</span>;
}
