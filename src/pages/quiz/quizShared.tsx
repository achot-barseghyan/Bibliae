import { memo, type CSSProperties } from 'react';
import { FRAMES, frameOf, rankOf } from './quizLevels';

const STARS = (() => {
  let seed = 11;
  const rnd = () => (seed = (seed * 9301 + 49297) % 233280) / 233280;
  return Array.from({ length: 26 }, () => ({
    left: `${(rnd() * 100).toFixed(1)}%`,
    top: `${(rnd() * 100).toFixed(1)}%`,
    size: rnd() > 0.7 ? 3 : 2,
    duration: `${(2.2 + rnd() * 3).toFixed(2)}s`,
    delay: `${(-rnd() * 4).toFixed(2)}s`
  }));
})();

/** Ciel étoilé décoratif des bandeaux. */
export const QuizStars = memo(function QuizStars({ height }: { height: number }) {
  return (
    <div className="qz-stars" style={{ height }} aria-hidden="true">
      {STARS.map((s, i) => (
        <span
          key={i}
          style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDuration: s.duration, animationDelay: s.delay }}
        />
      ))}
    </div>
  );
});

/**
 * Médaillon d'un joueur : celui de son niveau, dans le cadre de son prestige
 * (argent, or, puis vitrail qui tourne).
 */
export function Medallion({
  level,
  prestige = 0,
  size,
  glow = false,
  className = ''
}: {
  level: number;
  prestige?: number;
  size: number;
  /** Halo doré (le joueur connecté). */
  glow?: boolean;
  className?: string;
}) {
  const frame = frameOf(prestige);
  const style = {
    width: size,
    height: size,
    ...(frame ? { '--qz-frame': frame.ring, '--qz-frame-w': `${Math.max(2.5, Math.round(size * 0.07 * 2) / 2)}px` } : {})
  } as CSSProperties;
  return (
    <span
      className={`qz-medal${frame ? ' has-frame' : ''}${prestige >= FRAMES.length ? ' is-vitrail' : ''}${glow ? ' has-glow' : ''} ${className}`}
      style={style}
      aria-hidden="true"
    >
      <img src={rankOf(level).src} alt="" draggable={false} />
    </span>
  );
}
