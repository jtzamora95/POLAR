import { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { CATEGORIES, CATEGORY_BY_ID } from '../data/categories';
import { useGame } from '../hooks/useGame';
import { controversyScore } from '../lib/controversy';
import type { CategoryId } from '../types';

/** Panel admin de solo lectura (beta). Con Supabase aquí irá el CRUD de preguntas y la moderación. */
export default function Admin() {
  const { questions, tallies } = useGame();
  const [cat, setCat] = useState<CategoryId | 'all'>('all');
  const [level, setLevel] = useState(0);
  const [text, setText] = useState('');

  const rows = useMemo(() => questions.filter((q) =>
    (cat === 'all' || q.category === cat) && (!level || q.level === level) &&
    (!text || `${q.text} ${q.optionA} ${q.optionB}`.toLowerCase().includes(text.toLowerCase()))), [questions, cat, level, text]);

  const exportJson = () => {
    const blob = new Blob([JSON.stringify(questions, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob); a.download = 'polar-preguntas.json'; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  };

  return (
    <Screen title="Admin" back="/">
      <p className="mb-3 rounded-2xl bg-white/10 p-3 text-xs text-white/70">Vista de solo lectura del banco local ({questions.length} preguntas). La edición real llegará con el backend (ver docs/ARCHITECTURE.md).</p>
      <div className="grid grid-cols-2 gap-2">
        <select value={cat} onChange={(e) => setCat(e.target.value as CategoryId | 'all')} aria-label="Categoría" className="rounded-xl bg-panel p-2.5 text-sm font-bold">
          <option value="all">Todas las categorías</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
        <select value={level} onChange={(e) => setLevel(Number(e.target.value))} aria-label="Nivel" className="rounded-xl bg-panel p-2.5 text-sm font-bold">
          <option value={0}>Todos los niveles</option>
          {[1, 2, 3, 4, 5].map((l) => <option key={l} value={l}>Nivel {l}</option>)}
        </select>
      </div>
      <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Buscar texto…" aria-label="Buscar" className="mt-2 w-full rounded-xl bg-panel p-2.5 text-sm font-bold outline-none focus:ring-2 focus:ring-b" />
      <div className="mt-2 flex items-center justify-between text-xs font-bold text-white/50"><span>{rows.length} resultados</span><Button variant="ghost" onClick={exportJson}>⬇ Exportar JSON</Button></div>
      <ul className="mt-3 space-y-2">
        {rows.map((q) => {
          const t = tallies[q.id];
          return (
            <li key={q.id} className="rounded-2xl border border-line bg-panel p-3 text-sm">
              <div className="flex justify-between text-[11px] font-black uppercase text-white/45"><span>{q.id} · {CATEGORY_BY_ID[q.category].label} · N{q.level}</span><span>{t.total.toLocaleString('es-CL')} votos</span></div>
              <div className="mt-1 font-bold">{q.text}</div>
              <div className="text-white/65">A: {q.optionA} ({t.pctA}%)<br />B: {q.optionB} ({t.pctB}%)</div>
              <div className="mt-1 text-[11px] font-bold text-white/40">polémica {controversyScore(q, t)}/100</div>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
