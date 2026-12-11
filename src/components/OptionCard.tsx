import { useEffect, useState } from 'react';
import type { Choice } from '../types';
import { Burst } from './Burst';
import { CountUp } from './CountUp';

interface Props {
  side: Choice;
  text: string;
  emoji: string;
  /** idle: esperando voto · chosen: tu voto · other: la otra opción tras votar */
  state: 'idle' | 'chosen' | 'other';
  revealed: boolean;
  pct: number;
  votes: number;
  winner: boolean;
  onChoose: () => void;
}

const THEME = {
  A: { bg: 'from-[#FF3D6E] to-[#FF8A3D]', bar: 'bg-white', text: 'text-white', btn: 'bg-white text-[#C81E4B]', tag: 'bg-white/20' },
  B: { bg: 'from-[#2D6BFF] to-[#2DD4FF]', bar: 'bg-white', text: 'text-white', btn: 'bg-white text-[#0B4DB8]', tag: 'bg-white/20' },
};

export function OptionCard({ side, text, emoji, state, revealed, pct, votes, winner, onChoose }: Props) {
  const t = THEME[side];
  const [w, setW] = useState(0);
  useEffect(() => {
    if (!revealed) { setW(0); return; }
    const id = setTimeout(() => setW(pct), 60);
    return () => clearTimeout(id);
  }, [revealed, pct]);

  return (
    <button
      type="button"
      onClick={onChoose}
      disabled={revealed}
      aria-label={`Elegir ${side}: ${text}`}
      className={`relative flex min-h-0 flex-1 flex-col justify-between overflow-hidden rounded-[2rem] bg-gradient-to-br p-5 text-left shadow-xl transition duration-300 enabled:active:scale-[0.97] ${t.bg} ${t.text}
        ${state === 'chosen' ? 'anim-pop scale-[1.01] ring-4 ring-white' : ''} ${state === 'other' ? 'scale-[0.98] opacity-60 saturate-50' : ''}`}
    >
      {state === 'chosen' && <Burst />}
      <div className="flex items-start justify-between">
        <span className={`rounded-full px-3 py-1 font-display text-sm ${t.tag}`}>{side}</span>
        {state === 'chosen' && <span className="rounded-full bg-white px-3 py-1 text-xs font-black uppercase text-ink">Tu elección ✓</span>}
        {revealed && state !== 'chosen' && winner && <span className="rounded-full bg-black/30 px-3 py-1 text-xs font-black uppercase">👑 Mayoría</span>}
      </div>

      <div className="flex min-h-0 flex-1 items-center justify-center py-1">
        <span className={`anim-float select-none drop-shadow-[0_8px_16px_rgba(0,0,0,.35)] ${revealed ? "text-5xl" : "text-6xl sm:text-7xl"}`} style={{ animationDelay: side === 'B' ? '.6s' : '0s' }}>
          {emoji}
        </span>
      </div>

      <div>
        <p className="font-display text-xl leading-[1.05] sm:text-2xl">{text}</p>
        {!revealed ? (
          <span className={`mt-3 inline-flex rounded-full px-4 py-2 font-display text-xs uppercase ${t.btn}`}>Elegir {side} →</span>
        ) : (
          <div className="mt-3">
            <div className="flex items-end justify-between">
              <CountUp value={pct} suffix="%" className="font-display text-5xl leading-none" />
              <span className="text-xs font-bold opacity-90">
                <CountUp value={votes} className="" /> personas
              </span>
            </div>
            <div className="mt-2 h-3 overflow-hidden rounded-full bg-black/25">
              <div className={`h-full rounded-full ${t.bar} transition-[width] duration-[1100ms] ease-out`} style={{ width: `${w}%` }} />
            </div>
          </div>
        )}
      </div>
    </button>
  );
}
