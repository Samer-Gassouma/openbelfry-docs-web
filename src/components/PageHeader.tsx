import type { ReactNode } from 'react';

interface PageHeaderProps {
  num: string;
  kicker: string;
  title: string;
  lead: ReactNode;
  pills?: ReactNode;
}

export function PageHeader({ num, kicker, title, lead, pills }: PageHeaderProps) {
  return (
    <header className="page-header">
      <div className="page-eyebrow">
        <span className="page-num">{num}</span>
        <span>{kicker}</span>
      </div>
      <h1>{title}</h1>
      <p className="page-lead">{lead}</p>
      {pills && <div className="page-header-pills">{pills}</div>}
    </header>
  );
}
