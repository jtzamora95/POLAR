import { useMemo, useState } from 'react';
import { Screen } from '../components/Screen';
import { QuestionCard } from '../components/QuestionCard';
import { CATEGORIES } from '../data/categories';
import { useGame } from '../hooks/useGame';
import { controversyScore } from '../lib/controversy';
import type { CategoryId } from '../types';

export default function Ranking() {
  const { questions, tallies } = useGame();
  const [order, setOrder] = useState<'hot' | 'united'>('hot');
  const [cat, setCat] = useState<CategoryId | 'all'>('all');

  const list = useMemo(() => {
    const filtered = questions.filter((q) => cat === 'all' || q.category === cat);
    const sorted = [...filtered].sort((a, b) => controversyScore(b, tallies[b.id]) - controversyScore(a, tallies[a.id]));
    return (order === 'hot' ? sorted : sorted.reverse()).slice(0, 25);
  }, [questions, tallies, order, cat]);

  return (
    <Screen title="Ranking">
      <div className="grid grid-cols-2 gap-2 rounded-2xl bg-white/10 p-1">
        {([['hot', '🌶️ Más polémicas'], ['united', '🤝 Más unánimes']] as const).map(([k, label]) => (
          <button key={k} type="button" onClick={() => setOrder(k)} aria-pressed={order === k}
            className={`rounded-xl py-2.5 text-sm font-black uppercase transition ${order === k ? 'bg-white text-ink' : 'text-white/70'}`}>{label}</button>
        ))}
      </div>
      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {[{ id: 'all' as const, label: 'Todas', emoji: '🌐' }, ...CATEGORIES].map((c) => (
          <button key={c.id} type="button" onClick={() => setCat(c.id)} aria-pressed={cat === c.id}
            className={`shrink-0 rounded-full px-3 py-1.5 text-xs font-black uppercase transition ${cat === c.id ? 'bg-white text-ink' : 'bg-white/10 text-white/70'}`}>{c.emoji} {c.label}</button>
        ))}
      </div>
      <div className="mt-4 space-y-3">
        {list.map((q, i) => <QuestionCard key={q.id} q={q} tally={tallies[q.id]} rank={i + 1} />)}
      </div>
    </Screen>
  );
}
