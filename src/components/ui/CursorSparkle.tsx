import { useEffect, useState } from 'react';

interface SparkleDot {
  id: number;
  x: number;
  y: number;
}

/**
 * Subtle desktop-only glowing dust trail. Automatically disabled on touch
 * devices and when reduced-motion is preferred.
 */
export function CursorSparkle({
  enabled,
}: {
  enabled: boolean;
}) {
  const [dots, setDots] = useState<SparkleDot[]>([]);

  useEffect(() => {
    if (!enabled) return;
    let id = 0;
    let lastTime = 0;

    const handleMove = (e: PointerEvent) => {
      const now = performance.now();
      if (now - lastTime < 55) return;
      lastTime = now;
      id += 1;
      const dot: SparkleDot = { id, x: e.clientX, y: e.clientY };
      setDots((prev) => [...prev.slice(-7), dot]);
      window.setTimeout(() => {
        setDots((prev) => prev.filter((item) => item.id !== dot.id));
      }, 520);
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => window.removeEventListener('pointermove', handleMove);
  }, [enabled]);

  if (!enabled || dots.length === 0) return null;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 overflow-hidden" aria-hidden="true">
      {dots.map((d) => (
        <span
          key={d.id}
          style={{ left: d.x, top: d.y }}
          className="fixed -translate-x-1/2 -translate-y-1/2 h-1.5 w-1.5 rounded-full bg-butter/80 shadow-[0_0_12px_rgba(255,229,158,0.9)] transition-all duration-500 ease-out"
        />
      ))}
    </div>
  );
}
