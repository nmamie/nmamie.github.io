import {
  MouseEvent,
  ReactElement,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { format } from 'date-fns';
import { PiArrowLeft } from 'react-icons/pi';
import { LocalPost, localPosts, personalPosts } from '../../utils/local-posts';
import { RenderedPost, renderPost } from '../../utils/post-render';
import { SanitizedComments } from '../../interfaces/sanitized-config';
import { useThread } from '../../utils/comments-api';
import BlogComments from '../blog-comments';
import ReactionBar from '../blog-comments/reactions';
import { liquid } from '../../utils/reader';
import FormatsFigure from './formats-figure';

const AUTHOR = 'Noah Mamié';
/** Masthead and back label per blog: the research writing and the personal page. */
const EDITIONS = {
  blog: {
    masthead: 'The Mamié Dispatch',
    back: 'All posts',
    posts: localPosts,
  },
  personal: {
    masthead: 'Off the Clock',
    back: 'Personal',
    posts: personalPosts,
  },
};

/** Tracks which section heading the reader is currently in. */
const useActiveHeading = (ids: string[]) => {
  const [active, setActive] = useState<string | null>(ids[0] ?? null);

  useEffect(() => {
    if (!ids.length) return;
    const els = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => !!el);

    const onScroll = () => {
      const offset = 120;
      let current = els[0]?.id ?? null;
      for (const el of els) {
        if (el.getBoundingClientRect().top - offset <= 0) current = el.id;
      }
      setActive(current);
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [ids]);

  return active;
};

/** 0..1 progress through the article body. */
const useReadingProgress = (ref: RefObject<HTMLElement | null>) => {
  const [progress, setProgress] = useState(0);
  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const el = ref.current;
      if (!el) return;
      const { top, height } = el.getBoundingClientRect();
      const total = height - window.innerHeight * 0.6;
      setProgress(Math.min(1, Math.max(0, -top / Math.max(total, 1))));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [ref]);
  return progress;
};

type ProvenanceView = 'published' | 'edits' | 'draft';
const PROVENANCE_VIEWS: { id: ProvenanceView; label: string; short: string }[] =
  [
    { id: 'published', label: 'As published', short: 'Final' },
    { id: 'edits', label: 'Edits', short: 'Edits' },
    { id: 'draft', label: 'My draft', short: 'Draft' },
  ];

/** Switch between the published text, the marked-up edits and the author's own draft. */
const ProvenanceBar = ({
  post,
  view,
  onChange,
  compact = false,
}: {
  post: LocalPost & RenderedPost;
  view: ProvenanceView;
  onChange: (v: ProvenanceView) => void;
  compact?: boolean;
}) => {
  const p = post.provenance;
  if (!p) return null;
  const total = p.kept + p.added;
  const mine = Math.round((p.kept / Math.max(1, total)) * 100);
  return (
    <div className={compact ? 'pv-bar pv-bar-compact' : 'pv-bar'}>
      {!compact && (
        <p className="pv-label">Written with AI from my conference notes</p>
      )}
      <div className="seg" role="group" aria-label="Show the text">
        {PROVENANCE_VIEWS.map((v) => (
          <button
            key={v.id}
            type="button"
            aria-pressed={view === v.id}
            onClick={() => onChange(v.id)}
          >
            {compact ? v.short : v.label}
          </button>
        ))}
      </div>
      <p className="pv-stats">
        <span className="pv-key pv-key-mine" aria-hidden /> {mine}% in my own
        words
        <span className="pv-key pv-key-ai" aria-hidden /> {p.added} words added
        {!compact && <> · {p.unused} words of notes not used</>}
      </p>
    </div>
  );
};

/** Section rules draw in as the reader reaches them. */
const useDrawnRules = (ref: RefObject<HTMLElement | null>, html: string) => {
  useEffect(() => {
    const root = ref.current;
    if (!root || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((e) => {
          if (!e.isIntersecting) return;
          e.target.classList.add('is-drawn');
          io.unobserve(e.target);
        }),
      { rootMargin: '0px 0px -12% 0px' },
    );
    root.querySelectorAll('h2').forEach((h) => io.observe(h));
    return () => io.disconnect();
  }, [ref, html]);
};

/** Interactive figures embedded in the markdown as <div data-widget="...">. */
const WIDGETS: Record<string, () => ReactElement> = {
  formats: FormatsFigure,
};
const useWidgets = (ref: RefObject<HTMLElement | null>, html: string) => {
  const [slots, setSlots] = useState<{ el: Element; name: string }[]>([]);
  useEffect(() => {
    const root = ref.current;
    setSlots(
      root
        ? [...root.querySelectorAll('[data-widget]')]
            .map((el) => ({ el, name: el.getAttribute('data-widget') || '' }))
            .filter((s) => WIDGETS[s.name])
        : [],
    );
  }, [ref, html]);
  return slots.map(({ el, name }, i) => {
    const Widget = WIDGETS[name];
    return createPortal(<Widget />, el, `${name}-${i}`);
  });
};

const BlogPostView = ({
  post: meta,
  onBack,
  comments,
  theme,
}: {
  post: LocalPost;
  onBack: () => void;
  comments: SanitizedComments;
  theme: string;
}) => {
  const post = useMemo(
    () => ({ ...meta, ...renderPost(meta.body, meta.draftBody) }),
    [meta],
  );
  useEffect(() => {
    document.title = `${post.title} | ${AUTHOR}`;
    // not the title the page loaded with: on /blog/<slug>/ that is the post's own
    return () => {
      document.title = CONFIG.seo?.title || AUTHOR;
    };
  }, [post.title]);

  const tags = post.categories.filter((c) => c !== 'Blog' && c !== 'Personal');
  const active = useActiveHeading(post.headings.map((h) => h.id));
  const showToc = post.headings.length >= 2;
  const bodyRef = useRef<HTMLDivElement>(null);
  const progress = useReadingProgress(bodyRef);
  const edition = EDITIONS[post.section];
  const thread = useThread(post.threadKey, comments);
  const commentCount = thread.enabled ? thread.comments.length : null;
  const issue =
    [...edition.posts].reverse().findIndex((p) => p.slug === post.slug) + 1;
  const activeIndex = post.headings.findIndex((h) => h.id === active);

  const [view, setView] = useState<ProvenanceView>('published');
  const changeView = (v: ProvenanceView) => liquid(() => setView(v));
  const html =
    post.provenance && view === 'edits'
      ? post.provenance.changesHtml
      : post.provenance && view === 'draft'
        ? post.provenance.draftHtml
        : post.html;
  // a stable object: React re-applies innerHTML whenever this prop changes identity, which on
  // every scroll-driven re-render would wipe embedded figures and opened sidenotes
  const inner = useMemo(() => ({ __html: html }), [html]);
  useDrawnRules(bodyRef, html);
  const widgets = useWidgets(bodyRef, html);

  const jumpTo = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - 88,
      behavior: 'smooth',
    });
  };

  return (
    <article className="post">
      <div
        className="reading-progress"
        style={{ transform: `scaleX(${progress})` }}
        aria-hidden
      />

      {/* ---- Folio line ---- */}
      <div className="max-w-[46rem] mx-auto grid grid-cols-[1fr_auto_1fr] items-center gap-4 pb-2 font-mono text-[0.68rem] uppercase tracking-[0.14em] text-base-content/55">
        <button
          type="button"
          onClick={onBack}
          className="justify-self-start inline-flex items-center gap-1.5 hover:text-primary transition-colors"
        >
          <PiArrowLeft /> {edition.back}
        </button>
        <span className="hidden sm:inline">
          {edition.masthead}
          {issue > 0 && <> · No. {String(issue).padStart(2, '0')}</>}
        </span>
        <span className="justify-self-end hidden sm:inline">
          {format(post.publishedAt, 'EEE, MMM d, yyyy')}
        </span>
      </div>

      {/* ---- Masthead ---- */}
      <header className="post-masthead">
        <p className="font-mono text-[0.68rem] uppercase tracking-[0.24em] text-primary">
          {tags.length ? tags.join(' · ') : 'Dispatch'}
        </p>

        <h1 className="mt-5 font-serif text-[2.5rem] sm:text-[3.6rem] font-normal tracking-[-0.015em] leading-[1.04] text-base-content text-balance">
          {post.title}
        </h1>

        {post.description && (
          <p className="mt-5 mx-auto max-w-2xl font-serif italic text-[1.3rem] sm:text-[1.55rem] font-light leading-snug text-base-content/70 text-balance">
            {post.description}
          </p>
        )}

        <div className="post-byline">
          <span>
            By <span className="post-author">{AUTHOR}</span>
          </span>
          {post.dateline && (
            <>
              <span aria-hidden>·</span>
              <span>{post.dateline}</span>
            </>
          )}
          <span aria-hidden>·</span>
          <time dateTime={post.publishedAt.toISOString()}>
            {format(post.publishedAt, 'MMM d, yyyy')}
          </time>
          <span aria-hidden>·</span>
          <span>{post.readingMinutes} min read</span>
          {comments.display && (
            <>
              <span aria-hidden>·</span>
              <a
                href="#discussion"
                onClick={jumpTo('discussion')}
                className="hover:text-primary transition-colors"
              >
                {commentCount === null
                  ? 'Discuss'
                  : `${commentCount} ${commentCount === 1 ? 'comment' : 'comments'}`}
              </a>
            </>
          )}
        </div>

        <ProvenanceBar post={post} view={view} onChange={changeView} />
      </header>

      {/* ---- Body: centered reading column, contents in the left margin ---- */}
      <div className="lg:grid lg:grid-cols-[minmax(0,1fr)_minmax(0,40rem)_minmax(0,1fr)] lg:gap-14">
        <nav
          aria-label="Contents"
          className="hidden lg:block justify-self-end w-full max-w-[13rem]"
        >
          {showToc && (
            <div className="sticky top-24 pt-1">
              <p className="mb-1 font-serif text-[0.95rem] leading-snug text-base-content">
                {post.title}
              </p>
              <p className="mb-4 font-mono text-[0.62rem] uppercase tracking-[0.18em] text-base-content/45">
                {Math.round(progress * 100)}% read
              </p>
              <ol className="post-toc">
                {post.headings.map((h, i) => (
                  <li key={h.id}>
                    <a
                      href={`#${h.id}`}
                      onClick={jumpTo(h.id)}
                      aria-current={active === h.id ? 'true' : undefined}
                      data-read={i < activeIndex ? 'true' : undefined}
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
                {comments.display && (
                  <li className="post-toc-discussion">
                    <a href="#discussion" onClick={jumpTo('discussion')}>
                      Discussion
                      {commentCount !== null && (
                        <span className="ml-1.5 font-mono text-[0.7rem] text-base-content/45">
                          {commentCount}
                        </span>
                      )}
                    </a>
                  </li>
                )}
              </ol>
              {post.provenance && (
                <div className="mt-8 pt-4 border-t border-base-content/15">
                  <ProvenanceBar
                    post={post}
                    view={view}
                    onChange={changeView}
                    compact
                  />
                </div>
              )}
            </div>
          )}
        </nav>

        <div className="max-w-[40rem] mx-auto lg:mx-0 w-full">
          {view === 'edits' && (
            <p className="pv-note">
              Shaded words were written by AI; the rest are phrases from my own
              notes.
            </p>
          )}
          {view === 'draft' && (
            <p className="pv-note">
              My own notes from the conference, as I wrote them down: the
              material this post was written from. Underlined phrases made it
              into the post. Photos are not included.
            </p>
          )}
          <div
            ref={bodyRef}
            className="blog-prose"
            data-view={view}
            dangerouslySetInnerHTML={inner}
          />
          {widgets}

          {/* ---- Colophon ---- */}
          <footer className="post-colophon">
            {thread.enabled && (
              <div className="pb-6 mb-5 border-b border-base-content/15">
                <p className="mb-3 font-serif italic text-lg text-base-content/80">
                  How did this land?
                </p>
                <ReactionBar
                  full
                  tally={thread.tallyFor(null)}
                  onReact={(k) => thread.react(null, k)}
                />
              </div>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-mono text-[0.65rem] uppercase tracking-[0.2em] text-base-content/45">
                  Filed under
                </span>
                {tags.map((t) => (
                  <span key={t} className="chip">
                    {t}
                  </span>
                ))}
              </div>
              <button type="button" onClick={onBack} className="btn-pill">
                <PiArrowLeft /> {edition.back}
              </button>
            </div>
          </footer>

          {comments.display && (
            <BlogComments
              slug={post.threadKey}
              comments={comments}
              theme={theme}
              thread={thread}
            />
          )}
        </div>
      </div>
    </article>
  );
};

export default BlogPostView;
