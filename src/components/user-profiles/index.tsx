import { ReactNode, useEffect, useRef, useState } from 'react';
import { PiArrowLeft } from 'react-icons/pi';
import {
  GENRES,
  Genre,
  N_FILMS,
  example,
  page,
  rankers,
  reproduction,
  states,
  steering,
  variance,
} from '../../research/user-profiles';
import { navigateOnClick } from '../../utils/navigate';
import {
  jumpTo,
  useActiveHeading,
  useDrawnRules,
  useReadingProgress,
} from '../../utils/reading';
import { ExtLink } from '../site/section';
import ProfileMap from './profile-map';
import './style.css';

const color = (g: Genre) => `var(--${g})`;
const signed = (n: number, digits: number) =>
  `${n < 0 ? '−' : '+'}${Math.abs(n).toFixed(digits)}`;

const CHAPTERS = [
  { id: 'profile', title: 'The profile' },
  { id: 'edit', title: 'The edit' },
  { id: 'steer', title: 'The push' },
  { id: 'why', title: 'The reason' },
  { id: 'test', title: 'The test' },
  { id: 'budapest', title: 'After Budapest' },
  { id: 'takeaway', title: 'What follows' },
] as const;
type ChapterId = (typeof CHAPTERS)[number]['id'];
const CHAPTER_IDS = CHAPTERS.map((c) => c.id);

/* ---------- shared pieces ---------- */

/** One numbered section, set like a section of a blog post. */
const Chapter = ({
  id,
  statement,
  text,
  children,
}: {
  id: ChapterId;
  statement: ReactNode;
  text: ReactNode;
  children?: ReactNode;
}) => (
  <section id={id} className="up-chapter">
    <div className="blog-prose">
      <h2>{CHAPTERS.find((c) => c.id === id)?.title}</h2>
      <p className="up-statement">{statement}</p>
      {text}
    </div>
    {children}
  </section>
);

/** Same markup as the notes in blog posts, but unfolded from the start on small screens. */
const Sidenote = ({ n, children }: { n: number; children: ReactNode }) => (
  <>
    <label htmlFor={`up-sn-${n}`} className="sn-ref" title={`Note ${n}`}>
      {n}
    </label>
    <input
      type="checkbox"
      id={`up-sn-${n}`}
      className="sn-toggle"
      defaultChecked
    />
    <span className="sidenote" role="note">
      <span className="sn-num">{n}</span> {children}
    </span>
  </>
);

/** `wide` runs into the right margin; otherwise the caption goes there. */
const Figure = ({
  wide = false,
  caption,
  children,
}: {
  wide?: boolean;
  caption?: ReactNode;
  children: ReactNode;
}) => (
  <figure className={wide ? 'up-figure up-figure-wide' : 'up-figure'}>
    {caption && <figcaption className="up-cap">{caption}</figcaption>}
    <div className="@container">{children}</div>
  </figure>
);

const Note = ({ children }: { children: ReactNode }) => (
  <p className="mt-3 max-w-2xl text-sm leading-relaxed text-base-content/65">
    {children}
  </p>
);

const FigTitle = ({ children }: { children: ReactNode }) => (
  <h3 className="font-serif text-lg font-medium leading-snug text-base-content">
    {children}
  </h3>
);

/** A value as a dot on a line, with an optional hollow dot where it started. */
const Track = ({
  value,
  from,
  min,
  max,
  fill,
  reference,
}: {
  value: number;
  from?: number;
  min: number;
  max: number;
  fill: string;
  reference?: number;
}) => {
  const at = (v: number) => ((v - min) / (max - min)) * 100;
  return (
    <div className="up-track" aria-hidden>
      {reference !== undefined && (
        <i className="up-ref" style={{ left: `${at(reference)}%` }} />
      )}
      {from !== undefined && (
        <>
          <i
            className="up-link"
            style={{
              background: fill,
              left: `${Math.min(at(from), at(value))}%`,
              width: `${Math.abs(at(value) - at(from))}%`,
            }}
          />
          <i className="up-ghost" style={{ left: `${at(from)}%` }} />
        </>
      )}
      <i
        className="up-dot"
        style={{ left: `${at(value)}%`, background: fill }}
      />
    </div>
  );
};

const Ends = ({ left, right }: { left: string; right: string }) => (
  <div className="meta mt-1 flex justify-between gap-4">
    <span>{left}</span>
    <span className="text-right">{right}</span>
  </div>
);

/* ---------- 1: reviews to profile ---------- */

const traced = new Set(example.profile.map((p) => p.from).filter(Boolean));

const ProfileFigure = () => {
  const [active, setActive] = useState('canvas');
  return (
    <div className="up-fig grid gap-8 @2xl:grid-cols-2 @2xl:gap-10">
      <div>
        <FigTitle>What Llama 2 was given</FigTitle>
        <ul className="mt-3 space-y-2">
          {example.reviews.map((r) => {
            const body = (
              <>
                <span className="block text-[0.98rem] italic leading-snug text-base-content/85">
                  “{r.text}”
                </span>
                <span className="meta mt-1 block">
                  {r.film}
                  {!traced.has(r.id) && ' · not in the profile'}
                </span>
              </>
            );
            return (
              <li key={r.id}>
                {traced.has(r.id) ? (
                  <button
                    type="button"
                    className="up-review"
                    aria-pressed={active === r.id}
                    onClick={() => setActive(r.id)}
                    onPointerEnter={() => setActive(r.id)}
                  >
                    {body}
                  </button>
                ) : (
                  <div className="up-review">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
      <div>
        <FigTitle>The profile it wrote</FigTitle>
        <p className="mt-3 leading-relaxed text-base-content/90">
          {example.profile.map((p) =>
            p.from ? (
              <mark
                key={p.text}
                className="up-trace"
                data-on={active === p.from}
              >
                {p.text}
              </mark>
            ) : (
              <span key={p.text}>{p.text}</span>
            ),
          )}
        </p>
      </div>
    </div>
  );
};

/* ---------- 2: edit it ---------- */

const Outcome = ({ index }: { index: number }) => {
  const now = states[index];
  const start = states[0];
  const edited = index > 0;
  return (
    <div className="mt-6 grid gap-8 @2xl:grid-cols-2 @2xl:gap-10">
      {(['rating', 'rank'] as const).map((key) => {
        const isRank = key === 'rank';
        return (
          <div key={key}>
            <FigTitle>
              {isRank
                ? 'Average place in the ranking'
                : 'Average predicted rating'}
            </FigTitle>
            <div className="mt-3 space-y-2">
              {GENRES.map((g) => {
                const v = now[key][g.id];
                const d = v - start[key][g.id];
                return (
                  <div
                    key={g.id}
                    className="grid grid-cols-[4.75rem_minmax(0,1fr)_5.75rem] items-center gap-3"
                  >
                    <span className="text-sm text-base-content/85">
                      {g.label}
                    </span>
                    <Track
                      value={v}
                      from={edited ? start[key][g.id] : undefined}
                      min={isRank ? 1 : 3.9}
                      max={isRank ? N_FILMS : 4.4}
                      fill={color(g.id)}
                    />
                    <span className="text-right font-mono text-[0.75rem] tabular-nums text-base-content">
                      {v.toFixed(isRank ? 1 : 3)}{' '}
                      <span className="text-base-content/55">
                        {edited &&
                          (Math.abs(d) < 0.001
                            ? '±0'
                            : isRank
                              ? `${d < 0 ? '↑' : '↓'}${Math.abs(d).toFixed(1)}`
                              : signed(d, 3))}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
            <div className="ml-[5.5rem] mr-[6.5rem]">
              {isRank ? (
                <Ends left="1st" right="330th" />
              ) : (
                <Ends left="3.9" right="4.4 stars" />
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
};

const START_RANK = states[0].rank.crime;
const END_RANK = states[2].rank.crime;

const EditFigure = () => {
  const [index, setIndex] = useState(0);
  const [guess, setGuess] = useState(Math.round(START_RANK));
  const [revealed, setRevealed] = useState(false);
  const state = states[index];

  return (
    <div className="up-fig">
      <div className="grid gap-6 @2xl:grid-cols-[18.5rem_minmax(0,1fr)] @2xl:gap-10">
        <div>
          <FigTitle>Your profile</FigTitle>
          <div
            className="seg mt-3"
            role="group"
            aria-label="Version of the profile"
          >
            {states.map((s, i) => (
              <button
                key={s.id}
                type="button"
                aria-pressed={i === index}
                onClick={() => setIndex(i)}
                className="!px-2.5 !tracking-normal whitespace-nowrap"
              >
                {s.label}
              </button>
            ))}
          </div>
          <p
            className="mt-4 min-h-[9.5rem] @lg:min-h-[3.5rem] @2xl:min-h-[9.5rem] font-serif text-xl leading-snug text-base-content"
            aria-live="polite"
          >
            “
            {state.text.map(([t, changed]) =>
              changed ? (
                <mark key={t} className="up-changed">
                  {t}
                </mark>
              ) : (
                <span key={t}>{t}</span>
              ),
            )}
            ”
          </p>
        </div>
        <div>
          <FigTitle>Where the model places you</FigTitle>
          <div className="mt-3">
            <ProfileMap state={state.id} />
          </div>
          <Note>
            Each grey dot is one of 1,000 real profiles, placed by the model's
            last-layer activations (UMAP). The hollow dot is where you started.
          </Note>
        </div>
      </div>

      <div className="mt-8 border-t border-base-content/20 pt-6">
        {!revealed ? (
          <div className="max-w-2xl">
            <FigTitle>
              The profile now asks for crime. Where do crime films go?
            </FigTitle>
            <p className="mt-2 leading-relaxed text-base-content/85">
              The model ranked 330 films: 110 romance, 110 action, 110 crime.
              Under the original profile, crime films sat at place{' '}
              {Math.round(START_RANK)} on average. Drag to where you expect them
              after the switch to crime.
            </p>
            <div className="mt-5">
              <input
                type="range"
                className="up-range"
                min={1}
                max={N_FILMS}
                value={guess}
                onChange={(e) => setGuess(Number(e.target.value))}
                aria-label="Expected average place of crime films"
              />
              <Ends left="1st, top of the list" right="330th" />
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <button
                type="button"
                className="btn-pill"
                onClick={() => {
                  setRevealed(true);
                  setIndex(2);
                }}
              >
                Show the result
              </button>
              <span className="text-base-content/80">
                Your guess: place <span className="tabular-nums">{guess}</span>
              </span>
            </div>
          </div>
        ) : (
          <div>
            <p
              className="max-w-2xl font-serif text-xl leading-snug text-base-content"
              role="status"
            >
              You guessed place {guess}. The model put crime films at place{' '}
              {END_RANK.toFixed(0)}, up {(START_RANK - END_RANK).toFixed(1)}{' '}
              places out of {N_FILMS}.
            </p>
            <Outcome index={index} />
            <Note>
              {state.shift ? (
                <>
                  Hollow dots mark the original profile. Ratings rose by{' '}
                  {state.shift.mean} on average, with no detectable difference
                  between the genres (p = {state.shift.p}).
                </>
              ) : (
                'This is the starting point. Pick one of the edited profiles above to compare.'
              )}
            </Note>
            <button
              type="button"
              className="meta mt-4 underline underline-offset-4 hover:text-primary"
              onClick={() => {
                setRevealed(false);
                setIndex(0);
              }}
            >
              Guess again
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

/* ---------- 3: steering ---------- */

const SteeringFigure = () => {
  const [i, setI] = useState(0);
  const s = steering[i];
  const rows = [
    {
      label: 'Inside: probe reads “crime fan”',
      value: s.probe,
      from: steering[0].probe,
      min: 0,
      max: 1,
      shown: `${(s.probe * 100).toFixed(0)}%`,
      ends: ['0%', '100%'],
    },
    {
      label: 'Outside: average place of crime films',
      value: s.rank,
      from: steering[0].rank,
      min: 1,
      max: N_FILMS,
      shown: s.rank.toFixed(1),
      ends: ['1st', '330th'],
    },
    {
      label: 'Outside: average rating of crime films',
      value: s.crime,
      from: steering[0].crime,
      min: 1,
      max: 5,
      shown: s.crime.toFixed(3),
      ends: ['1 star', '5 stars'],
    },
  ];
  return (
    <div className="up-fig">
      <div className="flex items-baseline justify-between gap-4">
        <FigTitle>Push toward crime</FigTitle>
        <span className="font-mono text-sm tabular-nums">α = {s.alpha}</span>
      </div>
      <input
        type="range"
        className="up-range mt-2"
        min={0}
        max={steering.length - 1}
        step={1}
        value={i}
        onChange={(e) => setI(Number(e.target.value))}
        aria-label="Steering strength"
        aria-valuetext={`alpha ${s.alpha}`}
      />
      <Ends left="No push" right="Hardest push" />
      <div className="mt-6 space-y-5">
        {rows.map((r) => (
          <div key={r.label}>
            <div className="flex items-baseline justify-between gap-4">
              <span className="text-base-content/85">{r.label}</span>
              <span className="font-mono text-sm tabular-nums text-base-content">
                {r.shown}
              </span>
            </div>
            <Track
              value={r.value}
              from={i ? r.from : undefined}
              min={r.min}
              max={r.max}
              fill={color('crime')}
            />
            <Ends left={r.ends[0]} right={r.ends[1]} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- 4: why ---------- */

/** Made-up films, for the illustration only. */
const SHELF: { title: string; genre: Genre; base: number }[] = [
  { title: 'A Wedding in June', genre: 'romance', base: 4.3 },
  { title: 'Full Throttle', genre: 'action', base: 4.1 },
  { title: 'Second Letters', genre: 'romance', base: 4.0 },
  { title: 'The Harbour Case', genre: 'crime', base: 3.9 },
  { title: 'Rooftop Run', genre: 'action', base: 3.7 },
  { title: 'Cold Ledger', genre: 'crime', base: 3.6 },
];
const FIT: Record<Genre, number> = { romance: -0.4, action: 0, crime: 0.5 };

const ShelfFigure = () => {
  const [offset, setOffset] = useState(0);
  const [match, setMatch] = useState(0);
  const scored = SHELF.map((f) => ({
    ...f,
    score: f.base + offset + match * FIT[f.genre],
  }));
  const order = [...scored].sort((a, b) => b.score - a.score);
  const place = (title: string) => order.findIndex((f) => f.title === title);

  return (
    <div className="up-fig">
      <FigTitle>Two ways a crime fan’s profile could count</FigTitle>
      <p className="meta mt-1">Illustration with made-up films and scores</p>
      <div className="mt-5 grid gap-x-10 gap-y-5 sm:grid-cols-2">
        <div>
          <label htmlFor="up-offset" className="text-base-content/85">
            How generously this reader rates
          </label>
          <input
            id="up-offset"
            type="range"
            className="up-range"
            min={-0.4}
            max={0.4}
            step={0.05}
            value={offset}
            onChange={(e) => setOffset(Number(e.target.value))}
          />
          <Ends left="Harsh" right="Generous" />
        </div>
        <div>
          <label htmlFor="up-match" className="text-base-content/85">
            How much the film has to fit the profile
          </label>
          <input
            id="up-match"
            type="range"
            className="up-range"
            min={0}
            max={1}
            step={0.05}
            value={match}
            onChange={(e) => setMatch(Number(e.target.value))}
          />
          <Ends left="Not at all" right="A lot" />
        </div>
      </div>
      <ol
        className="up-shelf mt-5"
        style={{ height: `${SHELF.length * 2.5}rem` }}
      >
        {scored.map((f) => (
          <li
            key={f.title}
            style={{ transform: `translateY(${place(f.title) * 100}%)` }}
          >
            <span className="font-mono text-sm text-base-content/60">
              {place(f.title) + 1}
            </span>
            <span className="truncate leading-tight">
              <i
                className="up-swatch"
                style={{ background: color(f.genre) }}
                aria-hidden
              />
              {f.title}
            </span>
            <Track value={f.score} min={2.8} max={5} fill={color(f.genre)} />
            <span className="text-right font-mono text-[0.75rem] tabular-nums">
              {f.score.toFixed(1)}
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-base-content/75">
        {GENRES.map((g) => (
          <span key={g.id}>
            <i
              className="up-swatch"
              style={{ background: color(g.id) }}
              aria-hidden
            />
            {g.label}
          </span>
        ))}
      </div>
    </div>
  );
};

const PARTS = [
  { key: 'item', label: 'The film', shade: 28 },
  { key: 'profile', label: 'The reader, for every film alike', shade: 58 },
  { key: 'match', label: 'The match between the two', shade: 0 },
] as const;
const partFill = (shade: number) =>
  shade
    ? `color-mix(in oklab, var(--ink) ${shade}%, var(--color-base-100))`
    : 'var(--color-primary)';

const VarianceFigure = () => {
  const [i, setI] = useState(0);
  const v = variance[i];
  return (
    <div className="up-fig">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FigTitle>What the real model’s ratings depend on</FigTitle>
        <div className="seg" role="group" aria-label="What the model reads">
          {variance.map((o, k) => (
            <button
              key={o.input}
              type="button"
              aria-pressed={k === i}
              onClick={() => setI(k)}
              className="!px-2.5 !tracking-normal whitespace-nowrap"
            >
              {k ? '+ Description' : 'Title only'}
            </button>
          ))}
        </div>
      </div>
      <div className="up-stack mt-5" aria-hidden>
        {PARTS.map((p) => (
          <span
            key={p.key}
            style={{ flexGrow: v[p.key], background: partFill(p.shade) }}
          />
        ))}
      </div>
      <dl className="mt-4 space-y-1.5">
        {PARTS.map((p) => (
          <div key={p.key} className="flex items-baseline gap-2">
            <dt className="flex-1 text-base-content/85">
              <i
                className="up-swatch"
                style={{ background: partFill(p.shade) }}
                aria-hidden
              />
              {p.label}
            </dt>
            <dd className="font-mono text-sm tabular-nums">
              {v[p.key].toFixed(1)}%
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

/* ---------- 5: personalization test ---------- */

const RankerFigure = () => (
  <div className="up-fig">
    <FigTitle>
      Share of unseen films ranked below the one the reader really chose
    </FigTitle>
    <ul className="mt-5 space-y-3">
      {rankers.map((r) => (
        <li
          key={r.name}
          className="grid grid-cols-[minmax(0,1fr)_3rem] items-center gap-x-4 sm:grid-cols-[14rem_minmax(0,1fr)_3rem]"
        >
          <span className="col-span-2 leading-tight sm:col-span-1">
            <span className={r.ours ? 'font-semibold' : ''}>{r.name}</span>
            <span className="meta block">
              {r.trained === 'popularity'
                ? 'just popularity'
                : `trained ${r.trained}`}
            </span>
          </span>
          <Track
            value={r.percentile}
            min={0}
            max={1}
            reference={0.5}
            fill={r.ours ? 'var(--color-primary)' : 'var(--ink)'}
          />
          <span className="text-right font-mono text-sm tabular-nums">
            {(r.percentile * 100).toFixed(0)}%
          </span>
        </li>
      ))}
    </ul>
    <div className="mr-16 sm:ml-60">
      <div className="meta relative mt-1 h-5">
        <span className="absolute left-0">0%</span>
        <span className="absolute left-1/2 -translate-x-1/2">chance</span>
        <span className="absolute right-0">100%</span>
      </div>
    </div>
  </div>
);

/* ---------- page ---------- */

const EMNLP_POST = '/blog/emnlp26/';

/** Points from src/posts/emnlp26.md, next to the part of this page they concern. */
const THREADS = [
  {
    heard:
      'Sample users and learn the steering directions from them, for example with gradient descent, rather than only rewording the profile.',
    here: 'Our push used a simple average difference between two groups. A learned direction would show whether that was the weak link, or whether the rating objective leaves nothing to steer.',
    to: 'steer',
    link: 'See the push',
  },
  {
    heard:
      'Several people are working on how best to build a profile from someone’s behavior, and how to use it to give them more control.',
    here: 'Both halves matter. In our example the profile keeps two of five snippets, so an edit starts from an incomplete picture.',
    to: 'profile',
    link: 'See the profile',
  },
];

const PAGE_TITLE = `${page.title} | Noah Mamié`;

/**
 * /research/user-profiles/: interactive companion to the BlackboxNLP 2026 paper.
 * Numbers and texts: src/research/user-profiles.ts. No model runs in the browser.
 */
const UserProfiles = () => {
  useEffect(() => {
    document.title = PAGE_TITLE;
    return () => {
      document.title = CONFIG.seo?.title || 'Noah Mamié';
    };
  }, []);
  const bodyRef = useRef<HTMLDivElement>(null);
  const progress = useReadingProgress(bodyRef);
  const active = useActiveHeading(CHAPTER_IDS);
  const activeIndex = CHAPTERS.findIndex((c) => c.id === active);
  useDrawnRules(bodyRef);

  return (
    <article className="up post py-10">
      <div
        className="reading-progress"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />

      <div className="max-w-[46rem] mx-auto flex items-center justify-between gap-4 pb-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-base-content/55">
        <a
          href="/#publications"
          onClick={navigateOnClick('/#publications')}
          className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
        >
          <PiArrowLeft /> Publications
        </a>
        <span>Interactive paper</span>
      </div>

      <header className="post-masthead">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.24em] text-primary">
          BlackboxNLP at EMNLP 2026
        </p>
        <h1 className="mt-5 font-serif text-[2.5rem] sm:text-[3.6rem] font-normal tracking-[-0.015em] leading-[1.04] text-base-content text-balance">
          {page.title}
        </h1>
        <p className="mt-5 mx-auto max-w-2xl font-serif italic text-[1.3rem] sm:text-[1.55rem] font-light leading-snug text-base-content/70 text-balance">
          {page.dek}
        </p>
        <div className="post-byline">
          <span>
            By <span className="post-author">Noah Mamié</span> and{' '}
            <span className="post-author">Laurin van den Bergh</span>
          </span>
          {(
            [
              ['Paper', page.paper],
              ['Code', page.code],
              ['Poster', page.poster],
            ] as const
          ).map(([label, href]) => (
            <ExtLink
              key={label}
              href={href}
              className="underline underline-offset-4 hover:text-primary transition-colors"
            >
              {label}
            </ExtLink>
          ))}
        </div>
      </header>

      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,40rem)_minmax(0,1fr)] lg:gap-14">
        <nav
          aria-label="Contents"
          className="hidden lg:block justify-self-end w-full max-w-[13rem]"
        >
          <div className="sticky top-24 pt-1">
            <p className="mb-1 font-serif text-[0.95rem] leading-snug text-base-content">
              {page.title}
            </p>
            <p className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-base-content/45">
              {Math.round(progress * 100)}% read
            </p>
            <ol className="post-toc">
              {CHAPTERS.map((c, i) => (
                <li key={c.id}>
                  <a
                    href={`#${c.id}`}
                    onClick={jumpTo(c.id)}
                    aria-current={active === c.id ? 'true' : undefined}
                    data-read={i < activeIndex ? 'true' : undefined}
                  >
                    {c.title}
                  </a>
                </li>
              ))}
            </ol>
          </div>
        </nav>

        <div
          ref={bodyRef}
          className="up-body max-w-[40rem] mx-auto lg:mx-0 w-full"
        >
          <div className="blog-prose up-lede">
            <p>
              This is an interactive companion to{' '}
              <ExtLink href={page.paper}>our paper</ExtLink>, which reproduces
              and extends{' '}
              <ExtLink href={page.original}>Ramos et al. (2024)</ExtLink>. No
              model runs on this page: unless a figure says otherwise, its
              numbers are the ones we measured for the paper.
            </p>
          </div>

          <Chapter
            id="profile"
            statement="Most recommenders store your taste as a list of numbers. This one writes it down."
            text={
              <>
                <p>
                  A language model reads snippets of your reviews and summarizes
                  them in a paragraph. A second, smaller model (GPT-2,
                  fine-tuned) reads only that paragraph and a film, and predicts
                  your rating. Because the paragraph is all it knows about you,
                  you should be able to fix a bad recommendation by fixing the
                  text.
                </p>
                <p>
                  Here is a real example from the Amazon Movies &amp; TV data.
                  Select a review to see what became of it.
                </p>
              </>
            }
          >
            <Figure
              wide
              caption="Two of the five snippets are recognizable in the profile. Much of the rest is general phrasing the snippets do not support."
            >
              <ProfileFigure />
            </Figure>
          </Chapter>

          <Chapter
            id="edit"
            statement="Now rewrite it, from romantic comedies to crime."
            text={
              <p>
                Switch between the versions. The model notices: its internal
                picture of you moves across the map.
              </p>
            }
          >
            <Figure
              wide
              caption="The map uses the sentences shown. For the film scores we used longer versions of the same three profiles, as long as the ones the model was trained on."
            >
              <EditFigure />
            </Figure>
          </Chapter>

          <Chapter
            id="steer"
            statement="Perhaps the words were too weak. So we changed the model’s activations directly."
            text={
              <p>
                We took the average difference between crime fans and romance
                fans inside the network and added it to the romance profile,
                with increasing strength α. A probe, a small classifier that
                reads the model's internal state, tells us who the model seems
                to be looking at.
                <Sidenote n={1}>
                  Shown for layer block 6; blocks 2 and 9 behave the same.
                </Sidenote>
              </p>
            }
          >
            <Figure caption="The probe is partly bound to flip, because we push along the difference it reads. The finding is that the ranking stays where it was.">
              <SteeringFigure />
            </Figure>
          </Chapter>

          <Chapter
            id="why"
            statement="The model learned how generous you are, and barely what you like."
            text={
              <p>
                A profile can enter a prediction in two ways. Move the first
                slider and every score shifts while the order stays. Only the
                second one puts crime films on top for a crime fan.
              </p>
            }
          >
            <Figure>
              <ShelfFigure />
            </Figure>
            <Figure caption="Share of the variance in predicted ratings, 25 real profiles by 24 films. Only the match can reorder films for one reader and not another.">
              <VarianceFigure />
            </Figure>
          </Chapter>

          <Chapter
            id="test"
            statement="Can it pick out the film you chose from 99 you never touched?"
            text={
              <p>
                Barely. A model trained to rank does this well on the same data,
                so the signal is there. The models trained to predict ratings
                all stay close to chance, with or without a written profile.
                They only ever saw films people had already picked, never a
                mismatch, so nothing taught them what a mismatch looks like.
                <Sidenote n={2}>
                  200 readers, each with one held-out film they liked and 99
                  they never interacted with.
                </Sidenote>
              </p>
            }
          >
            <Figure caption="The description model is not distinguishable from chance (p = 0.62). WMF and MF are matrix factorization models; MostPop shows everyone the same popular films.">
              <RankerFigure />
            </Figure>
          </Chapter>

          <Chapter
            id="budapest"
            statement="The most concrete suggestion at our poster: learn which way to push."
            text={
              <p>
                We presented this work at EMNLP 2026 and I wrote about the
                conference in{' '}
                <a href={EMNLP_POST} onClick={navigateOnClick(EMNLP_POST)}>
                  my EMNLP review
                </a>
                . Two points from it lead back to this page.
              </p>
            }
          >
            <dl className="mt-8 border-t border-base-content/20">
              {THREADS.map((t) => (
                <div
                  key={t.heard}
                  className="grid gap-x-10 gap-y-2 border-b border-base-content/20 py-5 sm:grid-cols-2"
                >
                  <dt className="font-serif text-lg leading-snug text-base-content">
                    {t.heard}
                  </dt>
                  <dd className="leading-relaxed text-base-content/85">
                    {t.here}{' '}
                    <a
                      href={`#${t.to}`}
                      onClick={jumpTo(t.to)}
                      className="link-underline whitespace-nowrap"
                    >
                      {t.link}
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </Chapter>

          <Chapter
            id="takeaway"
            statement="A profile you can read is not yet a profile you can steer with."
            text={
              <>
                <p>
                  We trace the problem to the training objective, not to the
                  idea of written profiles. Whether a different objective is
                  enough to make them steerable is still open.
                </p>
                <p>
                  Films are the test case here, but the question applies
                  wherever a system keeps a picture of its readers: letting
                  people correct it is only worth offering if the correction
                  changes what they are shown.
                </p>
                <h3>Did the original results hold up?</h3>
                <p>
                  Yes, under the original protocol, which only reorders items a
                  person had already reviewed. Our scores for the profile model
                  are close to the published ones, and on Amazon they barely
                  move across random seeds.
                  <Sidenote n={3}>
                    The edit, steering and ranking experiments use Amazon Movies
                    &amp; TV and Llama 2 profiles only.
                  </Sidenote>
                </p>
              </>
            }
          >
            <div className="mt-5 overflow-x-auto">
              <table className="w-full text-left text-[0.95rem] tabular-nums">
                <thead>
                  <tr className="border-t-2 border-base-content">
                    <td />
                    <th
                      colSpan={2}
                      scope="colgroup"
                      className="pt-2 font-medium"
                    >
                      Amazon Movies &amp; TV
                    </th>
                    <th
                      colSpan={2}
                      scope="colgroup"
                      className="pt-2 font-medium"
                    >
                      TripAdvisor
                    </th>
                  </tr>
                  <tr className="meta border-b border-base-content/40">
                    <th scope="col" className="py-1.5 pr-3 sm:pr-4 font-normal">
                      Metric
                    </th>
                    {['Theirs', 'Ours', 'Theirs', 'Ours'].map((h, k) => (
                      <th
                        key={k}
                        scope="col"
                        className="py-1.5 pr-3 sm:pr-4 font-normal"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {reproduction.map((r) => (
                    <tr
                      key={r.metric}
                      className="border-b border-base-content/15"
                    >
                      <th
                        scope="row"
                        className="whitespace-nowrap py-1.5 pr-3 sm:pr-4 font-normal"
                      >
                        {r.metric}
                      </th>
                      {[...r.amazon, ...r.trip].map((n, k) => (
                        <td key={k} className="py-1.5 pr-3 sm:pr-4">
                          {n.toFixed(3)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Chapter>

          <footer className="post-colophon flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-3">
              <ExtLink href={page.paper} className="btn-pill">
                Paper
              </ExtLink>
              <ExtLink href={page.code} className="btn-pill">
                Code
              </ExtLink>
              <ExtLink href={page.poster} className="btn-pill">
                Poster
              </ExtLink>
            </div>
            <a
              href="/#publications"
              onClick={navigateOnClick('/#publications')}
              className="btn-pill"
            >
              <PiArrowLeft /> Publications
            </a>
          </footer>
        </div>
      </div>
    </article>
  );
};

export default UserProfiles;
