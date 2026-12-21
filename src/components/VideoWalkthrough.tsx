import { useRef, useState } from 'react';
import type { VideoChapterInfo } from '../data/videos';
import { Pill } from './Pill';

interface VideoWalkthroughProps {
  title: string;
  subtitle: string;
  duration: string;
  src: string;
  chapters: VideoChapterInfo[];
  sectionHref?: string;
  sectionLabel?: string;
  className?: string;
}

export function formatVideoTime(seconds: number): string {
  const whole = Math.max(0, Math.floor(seconds));
  const minutes = Math.floor(whole / 60);
  const rest = whole % 60;
  return `${minutes}:${String(rest).padStart(2, '0')}`;
}

export function VideoWalkthrough({
  title,
  subtitle,
  duration,
  src,
  chapters,
  sectionHref,
  sectionLabel,
  className = '',
}: VideoWalkthroughProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [activeChapter, setActiveChapter] = useState(0);

  const seekTo = (chapter: VideoChapterInfo, index: number) => {
    const video = videoRef.current;
    if (!video) return;
    setActiveChapter(index);
    video.currentTime = chapter.seconds;
    const played = video.play();
    if (played && typeof played.catch === 'function') played.catch(() => undefined);
  };

  const syncChapter = () => {
    const video = videoRef.current;
    if (!video) return;
    const t = video.currentTime;
    let next = 0;
    for (let i = 0; i < chapters.length; i += 1) {
      if (chapters[i].seconds <= t + 0.25) next = i;
    }
    setActiveChapter(next);
  };

  return (
    <section className={`video-walkthrough ${className}`.trim()} aria-label={`Video walkthrough: ${title}`}>
      <div className="video-walkthrough-head">
        <div className="video-walkthrough-heading">
          <div className="video-walkthrough-kicker">
            <span className="video-walkthrough-dot" aria-hidden="true" />
            Video walkthrough
          </div>
          <div className="video-walkthrough-title">{title}</div>
          <p className="video-walkthrough-subtitle">{subtitle}</p>
        </div>
        <div className="video-walkthrough-badges">
          <Pill tone="lime">{duration}</Pill>
          <Pill tone="neutral">H.264 MP4</Pill>
        </div>
      </div>

      <div className="video-player-frame">
        <video
          ref={videoRef}
          className="video-player"
          controls
          playsInline
          preload="metadata"
          src={src}
          onTimeUpdate={syncChapter}
          onLoadedMetadata={syncChapter}
        >
          Your browser cannot play this walkthrough video. Download it instead.
        </video>
      </div>

      <div className="video-chapters" aria-label="Video chapters">
        {chapters.map((chapter, index) => (
          <button
            key={`${chapter.seconds}-${chapter.label}`}
            type="button"
            className={`video-chapter${activeChapter === index ? ' is-active' : ''}`}
            onClick={() => seekTo(chapter, index)}
            aria-label={`Jump to ${formatVideoTime(chapter.seconds)} ${chapter.label}`}
          >
            <span className="video-chapter-time">{formatVideoTime(chapter.seconds)}</span>
            <span className="video-chapter-label">{chapter.label}</span>
          </button>
        ))}
      </div>

      <div className="video-walkthrough-foot">
        <a className="video-download" href={src} download>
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
          <span>Download MP4</span>
        </a>
        {sectionHref && sectionLabel && (
          <a className="video-section-link" href={sectionHref}>
            {sectionLabel} <span aria-hidden="true">→</span>
          </a>
        )}
      </div>
    </section>
  );
}
