import type { Question, VoteTally } from '../types';
import { controversyScore } from '../lib/controversy';
import { CategoryTag, LevelFlames } from './CategoryChip';
import { href } from '../router';

/** Tarjeta compacta de una pregunta (ranking, inicio). Abre la pregunta suelta. */
export function QuestionCard({ q, tally, rank, className = '' }: { q: Question; tally: VoteTally; rank?: number; className?: string }) {
  const score = controversyScore(q, tally);
  return (
    <a href={href(`/play?mode=single&q=${q.id}`)} className={`block rounded-3xl border border-line bg-panel p-4 transition active:scale-[0.98] ${className}`}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {rank !== undefined && <span className="font-display text-2xl text-white/30">{rank}</span>}
          <CategoryTag id={q.category} />
        </div>
        <LevelFlames level={q.level} />
      </div>
      <h3 className="mt-3 font-display text-lg leading-tight">{q.text}</h3>
      <p className="mt-1 line-clamp-2 text-sm text-white/60">{q.emojiA} {q.optionA} <span className="text-white/30">vs</span> {q.emojiB} {q.optionB}</p>
      <div className="mt-3 flex h-2 overflow-hidden rounded-full bg-white/10">
        <div className="bg-a" style={{ width: `${tally.pctA}%` }} />
        <div className="bg-b" style={{ width: `${tally.pctB}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between text-[11px] font-bold text-white/50">
        <span className="text-a">{tally.pctA}%</span>
        <span>🌶️ polémica {score}/100</span>
        <span className="text-b">{tally.pctB}%</span>
      </div>
    </a>
  );
}
