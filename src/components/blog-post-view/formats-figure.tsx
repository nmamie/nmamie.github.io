import { ReactElement, useEffect, useRef, useState } from 'react';

/**
 * "One story, four formats": a single (hypothetical) news item that reflows between an article,
 * an audio briefing, a vertical video and a conversation. The frame itself changes shape, so the
 * story visibly *becomes* each format instead of being swapped out. It advances by itself while
 * in view; once the reader picks a format, it stays on that one.
 */

const FORMATS = [
  { id: 'text', label: 'Article' },
  { id: 'audio', label: 'Audio' },
  { id: 'video', label: 'Video' },
  { id: 'chat', label: 'Conversation' },
] as const;
type Format = (typeof FORMATS)[number]['id'];

const DWELL_MS = 5200;

const HEADLINE = 'Night trams return to the old town';
const PROFILE = 'Commutes by tram · works late shifts';

const Article = () => (
  <div className="fx-article">
    <p className="fx-kicker">Local · 3 min read</p>
    <p className="fx-headline">{HEADLINE}</p>
    <div className="fx-lines" aria-hidden>
      <span style={{ width: '96%' }} />
      <span style={{ width: '88%' }} />
    </div>
    <p className="fx-personal">
      Line 4 now runs until 2 a.m., stopping two minutes from you.
    </p>
    <div className="fx-lines" aria-hidden>
      <span style={{ width: '92%' }} />
      <span style={{ width: '64%' }} />
    </div>
  </div>
);

const BARS = Array.from({ length: 36 }, (_, i) =>
  Math.round(30 + 60 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45))),
);

const Audio = () => (
  <div className="fx-audio">
    <div className="fx-audio-head">
      <span className="fx-play" aria-hidden>
        ▶
      </span>
      <div className="min-w-0">
        <p className="fx-kicker">Morning briefing · 0:48</p>
        <p className="fx-audio-title">{HEADLINE}</p>
      </div>
    </div>
    <div className="fx-wave" aria-hidden>
      {BARS.map((h, i) => (
        <span
          key={i}
          style={{ height: `${h}%`, animationDelay: `${(i % 9) * 90}ms` }}
        />
      ))}
      <i className="fx-playhead" />
    </div>
  </div>
);

const CAPTIONS = ['Night trams', 'are back.', 'Line 4 · until 2 a.m.'];

const Video = () => (
  <div className="fx-video">
    <div className="fx-segments" aria-hidden>
      <span />
      <span />
      <span />
    </div>
    <div className="fx-video-glow" aria-hidden />
    <div className="fx-captions">
      {CAPTIONS.map((c, i) => (
        <span key={c} style={{ animationDelay: `${300 + i * 900}ms` }}>
          {c}
        </span>
      ))}
    </div>
  </div>
);

const Chat = () => (
  <div className="fx-chat">
    <p className="fx-bubble fx-me" style={{ animationDelay: '150ms' }}>
      Does this change my way home?
    </p>
    <div className="fx-reply">
      <p className="fx-typing" aria-hidden>
        <span />
        <span />
        <span />
      </p>
      <p className="fx-bubble fx-them" style={{ animationDelay: '1700ms' }}>
        Yes: after a late shift you can take line 4 at 1:40 a.m. instead of the
        night bus. It stops two minutes from you.
      </p>
    </div>
  </div>
);

const VIEWS: Record<Format, () => ReactElement> = {
  text: Article,
  audio: Audio,
  video: Video,
  chat: Chat,
};

const FormatsFigure = () => {
  const [format, setFormat] = useState<Format>('text');
  const [auto, setAuto] = useState(true);
  const [inView, setInView] = useState(false);
  const [paused, setPaused] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  const reduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const cycling = auto && inView && !paused && !reduced;

  useEffect(() => {
    const el = ref.current;
    if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.5 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!cycling) return;
    const t = window.setTimeout(() => {
      const i = FORMATS.findIndex((f) => f.id === format);
      setFormat(FORMATS[(i + 1) % FORMATS.length].id);
    }, DWELL_MS);
    return () => window.clearTimeout(t);
  }, [cycling, format]);

  const View = VIEWS[format];

  return (
    <div
      ref={ref}
      className="fx"
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      <div className="fx-bar">
        <div role="tablist" aria-label="Format" className="fx-tabs">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={format === f.id}
              onClick={() => {
                setAuto(false);
                setFormat(f.id);
              }}
            >
              {f.label}
              {format === f.id && cycling && (
                <i
                  key={format}
                  className="fx-tab-progress"
                  style={{ animationDuration: `${DWELL_MS}ms` }}
                  aria-hidden
                />
              )}
            </button>
          ))}
        </div>
        <p className="fx-profile">
          <span>For</span> {PROFILE}
        </p>
      </div>

      <div className="fx-stage">
        <div className="fx-frame" data-format={format} role="tabpanel">
          <div key={format} className="fx-content">
            <View />
          </div>
        </div>
      </div>
    </div>
  );
};

export default FormatsFigure;
