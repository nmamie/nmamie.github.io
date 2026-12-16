import { useEffect, useMemo } from 'react';
import { PiArrowLeft } from 'react-icons/pi';
import profileMd from '../../personal/profile.md?raw';
import { RacketlonPhoto, racketlon } from '../../personal/racketlon';
import { renderPost } from '../../utils/post-render';
import { personalPosts } from '../../utils/local-posts';
import { navigateOnClick } from '../../utils/navigate';
import Section, { ExtLink } from '../site/section';
import Writing from '../site/writing';

const Photo = ({
  photo,
  className = '',
}: {
  photo: RacketlonPhoto;
  className?: string;
}) => (
  <figure className={`shrink-0 ${className}`}>
    <img
      src={photo.src}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      loading="lazy"
      className="w-full h-auto border border-base-content/80"
    />
    <figcaption className="meta mt-1.5 normal-case tracking-normal leading-snug">
      {photo.caption}
    </figcaption>
  </figure>
);

const PERSONAL_TITLE = 'Off the Clock | Noah Mamié';

/**
 * /personal/: who I am outside research, racketlon, and personal posts.
 * A page of its own, apart from the research profile; the nav and footer link to it.
 * Content: src/personal/profile.md, src/personal/racketlon.ts, src/posts/personal/*.md.
 */
const Personal = () => {
  const profile = useMemo(() => renderPost(profileMd).html, []);
  const inner = useMemo(() => ({ __html: profile }), [profile]);
  const { me, sports, rules, federation, links } = racketlon;
  const aboutMe = me.facts.length > 0 || me.highlights.length > 0;

  // /personal/#racketlon or #notes: the page loads lazily, so scroll once it is here
  useEffect(() => {
    const id = window.location.hash.replace(/^#/, '');
    if (id) document.getElementById(id)?.scrollIntoView({ block: 'start' });
  }, []);

  useEffect(() => {
    document.title = PERSONAL_TITLE;
    return () => {
      document.title = CONFIG.seo?.title || 'Noah Mamié';
    };
  }, []);

  return (
    <div className="pt-8 sm:pt-12">
      {/* Masthead dateline: marks this as a separate page */}
      <div className="meta flex flex-wrap justify-between gap-x-6 gap-y-1 border-y border-base-content/80 py-1.5">
        <a
          href="/"
          onClick={navigateOnClick('/')}
          className="inline-flex items-center gap-1.5 hover:text-primary transition-colors"
        >
          <PiArrowLeft /> Research profile
        </a>
        <span className="hidden sm:inline">Personal · Zurich</span>
      </div>

      <section
        id="personal"
        data-section
        className="scroll-mt-24 pt-8 sm:pt-10 pb-10"
      >
        <h1 className="font-serif text-5xl sm:text-7xl font-medium tracking-tight leading-[0.95] text-base-content">
          Off the Clock
        </h1>
        <p className="mt-4 font-serif italic text-xl sm:text-2xl leading-snug text-base-content/80 max-w-xl">
          Who I am outside the lab, the sport I play, and the occasional post
          about everything that is not research.
        </p>
        <div
          className="blog-prose mt-8 max-w-2xl"
          dangerouslySetInnerHTML={inner}
        />
      </section>

      <Section id="racketlon" title="Racketlon">
        <div className="flex flex-col-reverse sm:flex-row gap-8 sm:gap-12 items-start">
          <div className="flex-1 min-w-0">
            <p className="font-serif text-2xl sm:text-3xl leading-snug text-base-content max-w-2xl">
              Four racket sports, one opponent, one score.
            </p>
            {me.story && (
              <p className="mt-5 text-base-content/85 leading-relaxed max-w-2xl">
                {me.story}
              </p>
            )}
          </div>
          {me.portrait && (
            <Photo photo={me.portrait} className="w-40 sm:w-48" />
          )}
        </div>

        <ol className="mt-10 grid grid-cols-2 sm:grid-cols-4 border-t border-l border-base-content/20">
          {sports.map((s, i) => (
            <li
              key={s.name}
              className="p-4 border-r border-b border-base-content/20"
            >
              <p className="font-mono text-[0.68rem] uppercase tracking-[0.18em] text-primary">
                Set {i + 1}
              </p>
              <p className="mt-1 font-serif text-xl text-base-content">
                {s.name}
              </p>
              <p className="mt-2 text-sm text-base-content/60 leading-relaxed">
                {s.note}
              </p>
            </li>
          ))}
        </ol>

        <div className="mt-10 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10">
          <div>
            <h3 className="meta mb-3">How a match works</h3>
            <ul className="space-y-3 text-base-content/85 leading-relaxed">
              {rules.map((r) => (
                <li key={r} className="pl-4 border-l-2 border-primary/40">
                  {r}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="meta mb-3">Racketlon in Switzerland</h3>
            <ul className="space-y-2 text-sm">
              {federation.map((f) => (
                <li key={f.text} className="flex gap-4">
                  <span className="meta w-12 shrink-0 pt-0.5">{f.year}</span>
                  <span className="text-base-content/85">{f.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-6 text-sm text-base-content/60">
              More about the sport:{' '}
              {links.map((l, i) => (
                <span key={l.href}>
                  {i > 0 && <span className="mx-2 opacity-40">·</span>}
                  <ExtLink href={l.href} className="link-underline">
                    {l.label}
                  </ExtLink>
                </span>
              ))}
            </p>
          </div>
        </div>

        {aboutMe && (
          <div className="mt-12 grid sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-10 items-start">
            <div>
              <h3 className="meta mb-3">Results and roles</h3>
              {me.facts.length > 0 && (
                <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
                  {me.facts.map((f) => (
                    <div key={f.label} className="contents">
                      <dt className="meta pt-0.5">{f.label}</dt>
                      <dd className="text-base-content">
                        {f.href ? (
                          <ExtLink href={f.href} className="link-underline">
                            {f.value}
                          </ExtLink>
                        ) : (
                          f.value
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              )}
              {me.highlights.length > 0 && (
                <ul className="mt-6 space-y-2.5 text-sm">
                  {me.highlights.map((h) => (
                    <li key={`${h.date}-${h.title}`} className="flex gap-4">
                      <span className="meta w-12 shrink-0 pt-0.5">
                        {h.date}
                      </span>
                      {h.href ? (
                        <ExtLink href={h.href} className="link-underline">
                          {h.title}
                        </ExtLink>
                      ) : (
                        <span>{h.title}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </div>
            {me.team && <Photo photo={me.team} />}
          </div>
        )}
      </Section>

      {personalPosts.length > 0 && (
        <Writing articles={personalPosts} id="notes" title="Notes" />
      )}
    </div>
  );
};

export default Personal;
