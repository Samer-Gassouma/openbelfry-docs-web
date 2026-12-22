import { CopyButton } from './CopyButton';

interface CodeBlockProps {
  code: string;
  lang?: string;
  title?: string;
  className?: string;
  wrap?: boolean;
}

export function CodeBlock({ code, lang, title, className = '', wrap = false }: CodeBlockProps) {
  const language = lang ?? 'text';
  return (
    <div className={`code-block ${className}`.trim()}>
      <div className="code-block-head">
        <div className="code-block-meta">
          {title && <span className="code-block-title">{title}</span>}
          <span className="code-block-lang">{language}</span>
        </div>
        <CopyButton text={code} label="code" />
      </div>
      <pre className={`code-block-pre${wrap ? ' is-wrap' : ''}`}>
        <code>{code}</code>
      </pre>
    </div>
  );
}
