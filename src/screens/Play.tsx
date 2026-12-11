import { useEffect, useRef } from 'react';
import { CategoryTag, LevelFlames } from '../components/CategoryChip';
import { OptionCard } from '../components/OptionCard';
import { ProgressBar } from '../components/ProgressBar';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { useGame } from '../hooks/useGame';
import { useStore } from '../hooks/useStore';
import { reactionFor } from '../lib/challenge';
import { appUrl, shareText, whatsappUrl } from '../lib/share';
import { useState } from 'react';
import { href, navigate } from '../router';
import type { CategoryId, SessionConfig } from '../types';

function configFromParams(p: URLSearchParams): SessionConfig {
  const mode = (p.get('mode') ?? 'classic') as SessionConfig['mode'];
  return {
    mode,
    categories: p.get('cat')?.split(',').filter(Boolean) as CategoryId[] | undefined,
    roomCode: p.get('room') ?? undefined,
    questionId: p.get('q') ?? undefined,
  };
}

const MODE_LABEL: Record<string, string> = {
  classic: 'Clásico', nofilter: 'Sin filtro', theme: 'Temático', daily: 'Pregunta del día', room: 'Amigos', single: 'Dilema',
};

export default function Play({ params, routeKey }: { params: URLSearchParams; routeKey: string }) {
  const g = useGame();
  const st = useStore();
  const [toast, setToast] = useState('');
  const key = routeKey;
  const start = useRef<{ x: number; y: number } | null>(null);
  const swipe = {
    onPointerDown: (e: React.PointerEvent) => { start.current = { x: e.clientX, y: e.clientY }; },
    onPointerUp: (e: React.PointerEvent) => {
      const o = start.current; start.current = null;
      if (!o || g.session?.phase !== 'question') return;
      const dx = e.clientX - o.x; const dy = e.clientY - o.y;
      if (Math.abs(dx) > 70 && Math.abs(dy) < 60) g.answer(dx < 0 ? 'A' : 'B');
    },
  };

  useEffect(() => { g.ensureSession(configFromParams(params), key); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [key]);
  const s = g.session;

  // Atajos: ←/A = opción A · →/B = opción B · Enter/Espacio = siguiente
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!s || (e.target as HTMLElement)?.tagName === 'INPUT') return;
      const k = e.key.toLowerCase();
      if (s.phase === 'question') {
        if (k === 'a' || k === 'arrowleft') g.answer('A');
        if (k === 'b' || k === 'arrowright') g.answer('B');
      } else if (k === 'enter' || k === ' ' || k === 'arrowright') { e.preventDefault(); g.next(); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [s, g]);

  if (!s || s.key !== key) return <div className="grid min-h-dvh place-items-center"><Logo size="md" /></div>;

  const q = g.byId[s.ids[s.index]];
  const revealed = s.phase === 'revealed';
  const reveal = revealed ? s.history[s.history.length - 1] : null;
  const t = reveal?.tally ?? g.tallies[q.id];
  const total = s.ids.length;
  const isLast = s.index + 1 >= total;
  const single = total === 1;

  const link = appUrl(`/play?mode=single&q=${q.id}`);
  const shareMsg = reveal
    ? `🅰️ ${q.optionA}\n🅱️ ${q.optionB}\n\nYo elegí ${reveal.choice} y ${reveal.majority ? `estoy con la mayoría (${reveal.pctChosen}%)` : `soy minoría (${reveal.pctChosen}%)`} 😬 ¿Y tú?`
    : `¿Qué prefieres?\n🅰️ ${q.optionA}\n🅱️ ${q.optionB}\n\n¿Qué eliges tú?`;
  const flash = (m: string) => { setToast(m); setTimeout(() => setToast(''), 1800); };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-3 pt-4 md:max-w-4xl" style={{ paddingBottom: 'max(env(safe-area-inset-bottom),.75rem)' }}>
      <header className="flex items-center gap-3">
        <button type="button" onClick={() => navigate(single ? '/' : '/modes')} aria-label="Salir" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white/10">✕</button>
        <div className="flex-1">
          <ProgressBar value={single ? (revealed ? 1 : 0) : s.index + (revealed ? 1 : 0)} max={total} />
        </div>
        <span className="shrink-0 text-xs font-black uppercase text-white/60">{single ? MODE_LABEL[s.config.mode] : `${s.index + 1}/${total}`}</span>
        <span className="shrink-0 rounded-full bg-white/10 px-2.5 py-1 text-xs font-black">🔥 {st.streak.count}</span>
      </header>

      <div key={q.id} className="anim-slide flex flex-1 flex-col">
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2"><CategoryTag id={q.category} /><span className="text-[11px] font-bold uppercase text-white/45">{MODE_LABEL[s.config.mode]}</span></div>
          <LevelFlames level={q.level} />
        </div>
        <h1 className="mt-2 font-display text-3xl uppercase leading-[0.98] sm:text-4xl">{q.text}</h1>
        <p className="mt-1 text-xs font-bold uppercase tracking-wide text-white/45">
          👥 {t.total.toLocaleString('es-CL')} personas han participado
        </p>

        <div className="mt-3 flex flex-1 flex-col gap-3 md:flex-row" {...swipe} style={{ touchAction: 'pan-y', minHeight: revealed ? 330 : 400 }}>
          <OptionCard side="A" text={q.optionA} emoji={q.emojiA} revealed={revealed} pct={t.pctA} votes={t.votesA}
            state={!reveal ? 'idle' : reveal.choice === 'A' ? 'chosen' : 'other'} winner={t.pctA >= t.pctB} onChoose={() => g.answer('A')} />
          <div className="grid shrink-0 place-items-center md:w-0"><span className="z-10 -my-5 grid h-10 w-10 place-items-center rounded-full bg-ink font-display text-xs text-white ring-2 ring-white/30 md:-mx-5 md:my-0">VS</span></div>
          <OptionCard side="B" text={q.optionB} emoji={q.emojiB} revealed={revealed} pct={t.pctB} votes={t.votesB}
            state={!reveal ? 'idle' : reveal.choice === 'B' ? 'chosen' : 'other'} winner={t.pctB >= t.pctA} onChoose={() => g.answer('B')} />
        </div>
      </div>

      {reveal && (
        <div className="anim-rise mt-3">
          <div className={`rounded-2xl px-4 py-3 text-center font-display text-lg uppercase ${reveal.majority ? 'bg-white/10' : 'bg-gradient-to-r from-a/30 to-b/30'}`}>
            {(() => { const r = reactionFor(reveal.pctChosen); return <>{r.emoji} {r.line}<span className="block text-sm font-bold normal-case text-white/70">{reveal.pctChosen}% piensa como tú</span></>; })()}
          </div>
          <div className="mt-2 grid grid-cols-[1fr_auto_auto] gap-2">
            <Button big variant="primary" onClick={g.next}>{single ? 'Seguir jugando →' : isLast ? 'Ver mi resultado →' : 'Siguiente dilema →'}</Button>
            <a href={whatsappUrl(`${shareMsg}\n${link}`)} target="_blank" rel="noreferrer" aria-label="Compartir por WhatsApp"
              className="grid w-14 place-items-center rounded-2xl bg-[#25D366] text-2xl text-white transition active:scale-95">💬</a>
            <button type="button" aria-label="Compartir" onClick={async () => { const r = await shareText(shareMsg, link); if (r === 'copied') flash('Enlace copiado ✓'); }}
              className="grid w-14 place-items-center rounded-2xl bg-white/10 text-xl transition active:scale-95">📤</button>
          </div>
        </div>
      )}
      {!reveal && <p className="mt-3 text-center text-[11px] font-bold uppercase text-white/30">Toca una opción · o desliza ← A · B →</p>}
      {toast && <div className="fixed left-1/2 top-4 z-50 -translate-x-1/2 rounded-full bg-white px-4 py-2 text-sm font-black text-ink">{toast}</div>}
      <a href={href('/')} className="sr-only">Inicio</a>
    </div>
  );
}
