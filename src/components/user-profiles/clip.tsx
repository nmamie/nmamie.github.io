import { PointerEvent, useEffect, useRef, useState } from 'react';
import { N_FILMS, states } from '../../research/user-profiles';
import ProfileMap from './profile-map';
import './style.css';

const DWELL_MS = 2600;
const LINES = [
  'I like romantic comedies',
  '… with lots of action scenes',
  'My favorite genre is crime',
];

/**
 * Project-card clip: loops through the three profile edits like a GIF, but drawn live, so it
 * follows the theme. Moving the pointer across it scrubs; it only runs while in view.
 */
const ProfileClip = () => {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [inView, setInView] = useState(false);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setIndex(states.length - 1);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => setInView(entry.isIntersecting),
      { threshold: 0.4 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!inView || held) return;
    const t = window.setTimeout(
      () => setIndex((i) => (i + 1) % states.length),
      DWELL_MS,
    );
    return () => window.clearTimeout(t);
  }, [inView, held, index]);

  const scrub = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const { left, width } = e.currentTarget.getBoundingClientRect();
    const at = Math.floor(((e.clientX - left) / width) * states.length);
    setHeld(true);
    setIndex(Math.min(states.length - 1, Math.max(0, at)));
  };

  const state = states[index];
  const rank = state.rank.crime;
  return (
    <div
      ref={ref}
      className="up up-clip"
      onPointerMove={scrub}
      onPointerLeave={() => setHeld(false)}
      role="img"
      aria-label="Animation: as a user profile is rewritten from romantic comedies to crime, its position in the model moves far, while crime films stay near place 175 of 330."
    >
      <p className="up-clip-line" key={state.id}>
        “{LINES[index]}”
      </p>
      <div className="up-clip-map">
        <ProfileMap state={state.id} />
      </div>
      <div className="up-clip-rank">
        <span>Crime films</span>
        <span className="up-track">
          <i
            className="up-dot"
            style={{
              left: `${((rank - 1) / (N_FILMS - 1)) * 100}%`,
              background: 'var(--crime)',
            }}
          />
        </span>
        <span>
          place {Math.round(rank)} of {N_FILMS}
        </span>
      </div>
      <div className="up-clip-ticks">
        {states.map((s, i) => (
          <i key={s.id} data-on={i === index} />
        ))}
      </div>
    </div>
  );
};

export default ProfileClip;
