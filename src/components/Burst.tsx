import { useMemo } from 'react';

/** Microinteracción: partículas que salen disparadas al votar. */
export function Burst({ colors = ['#fff', '#FFD23D', '#FF3D6E', '#2DD4FF'] }: { colors?: string[] }) {
  const parts = useMemo(
    () => Array.from({ length: 16 }, (_, i) => {
      const ang = (i / 16) * Math.PI * 2 + Math.random() * 0.4;
      const dist = 70 + Math.random() * 70;
      return { x: Math.cos(ang) * dist, y: Math.sin(ang) * dist, c: colors[i % colors.length], s: 6 + Math.random() * 8 };
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  return (
    <div className="pointer-events-none absolute left-1/2 top-1/2 z-20" aria-hidden>
      {parts.map((p, i) => (
        <span
          key={i}
          className="absolute rounded-full"
          style={{
            width: p.s, height: p.s, background: p.c,
            ['--x' as string]: `${p.x}px`, ['--y' as string]: `${p.y}px`,
            animation: 'burst .7s ease-out forwards',
          }}
        />
      ))}
    </div>
  );
}
