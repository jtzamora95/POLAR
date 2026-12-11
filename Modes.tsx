import { useState } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { CATEGORIES } from '../data/categories';
import { useGame } from '../hooks/useGame';
import { href, navigate } from '../router';
import type { CategoryId } from '../types';

export default function Modes() {
  const { questions } = useGame();
  const [open, setOpen] = useState(false);
  const [sel, setSel] = useState<CategoryId[]>([]);
  const toggle = (id: CategoryId) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const hard = questions.filter((q) => q.level >= 4).length;

  return (
    <Screen title="Modos">
      <div className="space-y-3">
        <a href={href('/play?mode=classic')} className="block rounded-3xl bg-gradient-to-br from-a to-[#FF8A3D] p-5 transition active:scale-[0.98]">
          <div className="font-display text-2xl uppercase">🎲 Modo clásico</div>
          <p className="mt-1 text-sm font-semibold text-white/90">10 dilemas aleatorios de todas las categorías.</p>
        </a>
        <a href={href('/play?mode=nofilter')} className="block rounded-3xl bg-gradient-to-br from-[#7A1FFF] to-a p-5 transition active:scale-[0.98]">
          <div className="font-display text-2xl uppercase">🌶️ Sin filtro</div>
          <p className="mt-1 text-sm font-semibold text-white/90">Los más incómodos y difíciles ({hard} dilemas de nivel 4–5). Mejor con amigos.</p>
        </a>

        <div className="rounded-3xl bg-gradient-to-br from-[#2D6BFF] to-b p-5">
          <button type="button" onClick={() => setOpen((o) => !o)} className="w-full text-left" aria-expanded={open}>
            <div className="font-display text-2xl uppercase">🗂️ Modo temático {open ? '▾' : '▸'}</div>
            <p className="mt-1 text-sm font-semibold text-white/90">Elige una o varias categorías.</p>
          </button>
          {open && (
            <div className="anim-rise mt-4">
              <div className="flex flex-wrap gap-2">
                {CATEGORIES.map((c) => {
                  const on = sel.includes(c.id);
                  return (
                    <button key={c.id} type="button" onClick={() => toggle(c.id)} aria-pressed={on}
                      className={`rounded-full px-3 py-2 text-sm font-black uppercase transition active:scale-95 ${on ? 'bg-white text-ink' : 'bg-black/25 text-white'}`}>
                      {c.emoji} {c.label}
                    </button>
                  );
                })}
              </div>
              <Button className="mt-4 w-full" disabled={!sel.length} onClick={() => navigate(`/play?mode=theme&cat=${sel.join(',')}&n=${Date.now()}`)}>
                {sel.length ? `Jugar ${sel.length} categoría${sel.length > 1 ? 's' : ''} →` : 'Elige al menos una'}
              </Button>
            </div>
          )}
        </div>

        <a href={href('/play?mode=classic&challenge=1')} className="block rounded-3xl bg-gradient-to-br from-[#FF3D6E] to-[#2DD4FF] p-5 transition active:scale-[0.98]">
          <div className="font-display text-2xl uppercase">🎯 ¿Me conoces?</div>
          <p className="mt-1 text-sm font-semibold text-white/90">Juega una ronda y rétalos a adivinar qué elegiste. El más viral.</p>
        </a>
        <a href={href('/party')} className="block rounded-3xl bg-gradient-to-br from-a via-[#8A2BE2] to-b p-5 transition active:scale-[0.98]">
          <div className="font-display text-2xl uppercase">🎉 Modo Fiesta</div>
          <p className="mt-1 text-sm font-semibold text-white/90">Dilemas con los nombres de tus amigos. Pasen el celular, voten en secreto y vean quién votó qué.</p>
        </a>
        <a href={href('/live')} className="block rounded-3xl bg-gradient-to-br from-b via-[#2D6BFF] to-[#8A2BE2] p-5 transition active:scale-[0.98]">
          <div className="font-display text-2xl uppercase">📲 Fiesta en vivo</div>
          <p className="mt-1 text-sm font-semibold text-white/90">Cada uno en su celular: crea una sala, comparte el código y voten a la vez con sus nombres.</p>
        </a>
        <a href={href('/friends')} className="block rounded-3xl bg-gradient-to-br from-[#16C784] to-[#2D6BFF] p-5 transition active:scale-[0.98]">
          <div className="font-display text-2xl uppercase">👥 Modo amigos</div>
          <p className="mt-1 text-sm font-semibold text-white/90">Crea una partida, comparte el código y comparen sus elecciones.</p>
        </a>
      </div>
    </Screen>
  );
}
