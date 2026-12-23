import { CSSProperties } from 'react';
import { Genre } from '../../research/user-profiles';
import { MAP_POINTS, MAP_STATES } from '../../research/user-profiles-map';

const VIEW = { x: 50, y: 50, w: 885, h: 405 };
const place = ([x, y]: readonly [number, number]): CSSProperties => ({
  left: `${((x - VIEW.x) / VIEW.w) * 100}%`,
  top: `${((y - VIEW.y) / VIEW.h) * 100}%`,
});
const dots = Array.from({ length: MAP_POINTS.length / 2 }, (_, i) => (
  <circle
    key={i}
    className="up-map-dot"
    cx={MAP_POINTS[2 * i]}
    cy={MAP_POINTS[2 * i + 1]}
    r="3.4"
  />
));

/** The UMAP of 1,000 profiles with the edited one moving across it. */
const ProfileMap = ({ state }: { state: Genre }) => {
  const from = MAP_STATES.romance;
  const to = MAP_STATES[state];
  return (
    <div className="up-map">
      <svg
        viewBox={`${VIEW.x} ${VIEW.y} ${VIEW.w} ${VIEW.h}`}
        role="img"
        aria-label={`Map of 1,000 user profiles as the model represents them. The edited profile is at the ${
          state === 'romance' ? 'right edge' : 'left side'
        }.`}
      >
        {dots}
        <line
          className="up-map-path"
          x1={from[0]}
          y1={from[1]}
          x2={to[0]}
          y2={to[1]}
        />
      </svg>
      <i className="up-map-start" style={place(from)} aria-hidden />
      <i
        className="up-map-marker"
        style={{ ...place(to), background: `var(--${state})` }}
        aria-hidden
      />
    </div>
  );
};

export default ProfileMap;
