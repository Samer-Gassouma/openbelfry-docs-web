interface BrandMarkProps {
  size?: number;
  title?: string;
}

/** Belfry's Arms shield mark, rendered with theme-aware currentColor. */
export function BrandMark({ size = 28, title = 'OpenBelfry' }: BrandMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 64 70"
      width={size}
      height={(size * 70) / 64}
      role="img"
      aria-label={title}
      className="brand-mark"
    >
      <path
        fill="currentColor"
        d="M8 6a2 2 0 0 1 2-2h44a2 2 0 0 1 2 2v24c0 17-11 29-24 35C19 59 8 47 8 30Z"
      />
      <path
        fill="var(--bg)"
        d="M22 43V24h-2v-6h4v3h3v-3h4v3h2v-3h4v3h3v-3h4v6h-2v19Z"
      />
      <path fill="currentColor" d="M29 43v-5a3 3 0 0 1 6 0v5Z" />
      <path
        d="M16 49q4-2.5 8 0t8 0t8 0t8 0"
        fill="none"
        stroke="var(--bg)"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  );
}
