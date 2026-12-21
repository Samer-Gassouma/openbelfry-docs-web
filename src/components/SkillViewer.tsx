import { useMemo, useState } from 'react';
import skillRaw from '../content/SKILL.md?raw';
import agentsRaw from '../content/AGENTS.md?raw';
import { CopyButton } from './CopyButton';

interface SkillDoc {
  id: string;
  filename: string;
  title: string;
  description: string;
  text: string;
}

const DOCS: SkillDoc[] = [
  {
    id: 'skill',
    filename: 'SKILL.md',
    title: 'openbelfry-contributor',
    description:
      'Contributor workflow for server and chat: repo map, invariants, verified build/test commands, and recipes for onboarding API endpoints, chat routes, and external Sign in with Belfry.',
    text: skillRaw,
  },
  {
    id: 'agents',
    filename: 'AGENTS.md',
    title: 'OpenBelfry Agent Instructions',
    description:
      'Drop-in repo-root instructions for Codex, Cursor, Claude Code, and OpenCode: hard invariants, verification commands and workflow rules.',
    text: agentsRaw,
  },
];

function downloadText(filename: string, text: string, mime = 'text/markdown;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export function SkillViewer() {
  const [activeId, setActiveId] = useState<string>('skill');
  const [expanded, setExpanded] = useState(false);
  const doc = DOCS.find((d) => d.id === activeId) ?? DOCS[0];

  const stats = useMemo(() => {
    const lines = doc.text.split('\n').length;
    const bytes = new TextEncoder().encode(doc.text).length;
    return { lines, bytes };
  }, [doc]);

  return (
    <div className="skill-viewer">
      <div className="skill-tabs" role="tablist" aria-label="Skill documents">
        {DOCS.map((d) => (
          <button
            key={d.id}
            type="button"
            role="tab"
            aria-selected={d.id === activeId}
            className={`skill-tab${d.id === activeId ? ' is-active' : ''}`}
            onClick={() => {
              setActiveId(d.id);
              setExpanded(false);
            }}
          >
            <span className="skill-tab-file">{d.filename}</span>
            <span className="skill-tab-title">{d.title}</span>
          </button>
        ))}
      </div>

      <div className="skill-panel">
        <div className="skill-panel-head">
          <div className="skill-panel-info">
            <div className="skill-panel-title">
              {doc.filename}
              <span className="skill-panel-meta">
                {stats.lines} lines · {(stats.bytes / 1024).toFixed(1)} KB · verified source
              </span>
            </div>
            <p className="skill-panel-desc">{doc.description}</p>
          </div>
          <div className="skill-actions">
            <CopyButton text={doc.text} label={`${doc.filename}`} />
            <button
              type="button"
              className="action-btn"
              onClick={() => downloadText(doc.filename, doc.text)}
            >
              <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                <path
                  d="M12 3v12m0 0 4-4m-4 4-4-4M4 19h16"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Download {doc.filename}</span>
            </button>
            <button
              type="button"
              className="action-btn"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
            >
              {expanded ? 'Collapse view' : 'Expand view'}
            </button>
          </div>
        </div>

        <div className={`skill-source${expanded ? ' is-expanded' : ''}`} tabIndex={0} aria-label={`${doc.filename} contents`}>
          <div className="skill-source-head">
            <span>{doc.filename}</span>
            <span className="skill-source-lang">markdown</span>
          </div>
          <pre>
            <code>{doc.text}</code>
          </pre>
        </div>
      </div>
    </div>
  );
}
