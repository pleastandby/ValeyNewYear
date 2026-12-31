import { useMemo } from 'react';
import { EXPERIENCE_CONTENT } from '../../config/content';
import { SceneId } from '../../types/scene';

/**
 * Lightweight atmospheric 2D storybook backdrop used only when WebGL is
 * unavailable or context is lost — every scene and interaction remains usable.
 */
export function WebGLFallback({
  scene,
  midnightProgress,
  giftOpen,
  wishMade,
}: {
  scene: SceneId;
  midnightProgress: number;
  giftOpen: boolean;
  wishMade: boolean;
}) {
  const stars = useMemo(
    () =>
      Array.from({ length: 48 }, (_, i) => ({
        left: `${(i * 37) % 100}%`,
        top: `${(i * 53) % 92}%`,
        size: i % 4 === 0 ? 3 : 2,
        delay: `${(i % 7) * 0.6}s`,
      })),
    []
  );

  const bgGradient =
    scene === 'newyear' && midnightProgress > 0.65
      ? 'linear-gradient(180deg, #282059 0%, #7b5fa3 55%, #f0aec3 100%)'
      : scene === 'gift'
      ? 'linear-gradient(180deg, #1c1b47 0%, #4c3d7b 58%, #c98fa8 100%)'
      : scene === 'wish' && !wishMade
      ? 'linear-gradient(180deg, #090d22 0%, #151a3d 60%, #322952 100%)'
      : 'linear-gradient(180deg, #090e26 0%, #1e2452 55%, #49386b 100%)';

  return (
    <div
      className="fixed inset-0 overflow-hidden transition-colors duration-1000"
      style={{ background: bgGradient }}
      aria-hidden="true"
    >
      {stars.map((s, idx) => (
        <span
          key={idx}
          className="absolute rounded-full bg-butter"
          style={{
            left: s.left,
            top: s.top,
            width: s.size,
            height: s.size,
            animation: `twinkleCss 3.8s ease-in-out ${s.delay} infinite`,
          }}
        />
      ))}

      {/* Soft crescent moon */}
      <div className="absolute right-[14%] top-[14%] h-16 w-16 rounded-full bg-butter shadow-[0_0_50px_rgba(255,229,158,0.65)]" />
      <div
        className="absolute right-[12.2%] top-[12.5%] h-16 w-16 rounded-full"
        style={{ background: '#11183a' }}
      />

      {/* Keepsake polaroids appear gently on Gift Reveal even in 2D fallback */}
      {scene === 'gift' && giftOpen && (
        <div className="absolute inset-x-0 top-[20%] flex justify-center gap-3 px-4">
          {EXPERIENCE_CONTENT.keepsakes.map((k, idx) => (
            <div
              key={k.id}
              className="w-20 rounded bg-cream p-1.5 pb-4 shadow-soft sm:w-28"
              style={{
                transform: `rotate(${(idx - 1) * 7}deg)`,
              }}
            >
              <img
                src={k.src}
                alt={k.caption}
                className="aspect-square w-full rounded-sm object-cover"
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
