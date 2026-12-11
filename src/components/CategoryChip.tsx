import { CATEGORY_BY_ID } from '../data/categories';
import type { CategoryId } from '../types';

export function CategoryTag({ id }: { id: CategoryId }) {
  const c = CATEGORY_BY_ID[id];
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold uppercase" style={{ background: `${c.hue}22`, color: c.hue }}>
      {c.emoji} {c.label}
    </span>
  );
}

export function LevelFlames({ level }: { level: number }) {
  return <span className="text-xs tracking-tight" title={`Nivel de polémica ${level}/5`}>{'🔥'.repeat(level)}<span className="opacity-20">{'🔥'.repeat(5 - level)}</span></span>;
}
