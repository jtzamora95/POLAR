import { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { ProgressBar } from '../components/ProgressBar';
import { CategoryTag } from '../components/CategoryChip';
import { useGame } from '../hooks/useGame';
import { decodeChallenge } from '../lib/challenge';
import { appUrl, whatsappUrl } from '../lib/share';
import { href, navigate } from '../router';

/** Juego «¿Qué eligió X?»: adivinas las respuestas de quien te retó. */
export default function Guess({ params }: { params: URLSearchParams }) {
  const { byId } = useGame();
  const ch = useMemo(() => decodeChallenge(params), [params]);
  const [i, setI] = useState(-1); // -1 = intro
  const [picked, setPicked] = useState<'A' | 'B' | null>(null);
  const [hits, setHits] = useState<boolean[]>([]);

  if (!ch || ch.ids.some((id) => !byId[id])) {
    return <div className="grid min-h-dvh place-items-center p-8 text-center"><div><Logo size="md" /><p className="mt-4 font-bold">Este reto no es válido o está incompleto.</p><a href={href('/')} className="mt-4 inline-block rounded-2xl bg-white px-5 py-3 font-display uppercase text-ink">Ir al inicio</a></div></div>;
  }

  const n = ch.ids.length;
  const pad = { paddingBottom: 'max(env(safe-area-inset-bottom),1rem)' };

  if (i === -1) {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between px-5 pt-8" style={pad}>
        <Logo size="sm" />
        <div className="anim-rise text-center">
          <div className="text-7xl">🎯</div>
          <p className="mt-4 font-display text-4xl uppercase leading-none"><span className="text-b">{ch.name}</span> te reta</p>
          <p className="mx-auto mt-3 max-w-xs text-lg font-bold text-white/80">¿Qué tan bien la/lo conoces? Adivina qué eligió en {n} dilemas.</p>
        </div>
        <Button big onClick={() => setI(0)}>Aceptar el reto →</Button>
      </div>
    );
  }

  if (i >= n) {
    const score = hits.filter(Boolean).length;
    const pct = Math.round((score * 100) / n);
    const verdict = pct >= 80 ? 'Son almas gemelas 💞' : pct >= 60 ? 'Se conocen bastante 😎' : pct >= 40 ? 'Conocidos con potencial 😅' : 'Son unos desconocidos 😬';
    const grid = hits.map((h) => (h ? '🟩' : '🟥')).join('');
    const msg = `Conozco a ${ch.name} al ${pct}% en POLAR ${grid}\n${verdict}\n¿Y tú me conoces a mí? Juega y reta a tus amigos:`;
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between px-5 pt-8" style={pad}>
        <Logo size="sm" />
        <div className="anim-rise text-center">
          <p className="text-xs font-black uppercase tracking-widest text-white/60">Conoces a {ch.name} al</p>
          <p className="bg-gradient-to-r from-a to-b bg-clip-text font-display text-8xl text-transparent">{pct}%</p>
          <p className="font-display text-2xl uppercase">{verdict}</p>
          <p className="mt-3 text-3xl tracking-widest">{grid}</p>
        </div>
        <div className="grid gap-2.5">
          <a href={whatsappUrl(`${msg} ${appUrl('/play?mode=classic')}`)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-4 font-display uppercase text-white transition active:scale-95">💬 Contarle a {ch.name}</a>
          <Button big onClick={() => navigate('/play?mode=classic&challenge=1&n=' + Date.now())}>🎯 Ahora retarlo tú →</Button>
        </div>
      </div>
    );
  }

  const q = byId[ch.ids[i]];
  const truth = ch.answers[i] as 'A' | 'B';
  const pick = (c: 'A' | 'B') => {
    if (picked) return;
    setPicked(c);
    setHits((h) => [...h, c === truth]);
    if (navigator.vibrate) navigator.vibrate(c === truth ? 15 : [10, 40, 10]);
  };
  const next = () => { setPicked(null); setI((x) => x + 1); };
  const card = (side: 'A' | 'B') => {
    const text = side === 'A' ? q.optionA : q.optionB;
    const emoji = side === 'A' ? q.emojiA : q.emojiB;
    const state = !picked ? '' : side === truth ? 'ring-4 ring-[#3DDC84]' : picked === side ? 'ring-4 ring-a opacity-70' : 'opacity-50';
    return (
      <button type="button" onClick={() => pick(side)} disabled={!!picked}
        className={`relative flex flex-1 flex-col justify-between rounded-[2rem] bg-gradient-to-br p-5 text-left transition active:scale-[0.97] ${side === 'A' ? 'from-[#FF3D6E] to-[#FF8A3D]' : 'from-[#2D6BFF] to-[#2DD4FF]'} ${state}`}>
        <span className="text-5xl">{emoji}</span>
        <span className="font-display text-xl leading-tight">{text}</span>
        {picked && side === truth && <span className="absolute right-4 top-4 rounded-full bg-[#3DDC84] px-3 py-1 text-xs font-black uppercase text-ink">Eligió {ch.name}</span>}
      </button>
    );
  };

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-4" style={pad}>
      <div className="flex items-center gap-3"><div className="flex-1"><ProgressBar value={i + (picked ? 1 : 0)} max={n} /></div><span className="text-xs font-black text-white/60">{i + 1}/{n}</span></div>
      <div key={q.id} className="anim-slide flex flex-1 flex-col">
        <div className="mt-4"><CategoryTag id={q.category} /></div>
        <h1 className="mt-2 font-display text-3xl uppercase leading-none">¿Qué eligió <span className="text-b">{ch.name}</span>?</h1>
        <p className="mt-1 text-sm font-bold text-white/50">{q.text}</p>
        <div className="mt-3 flex min-h-[380px] flex-1 flex-col gap-3">{card('A')}{card('B')}</div>
      </div>
      {picked && (
        <div className="anim-rise mt-3">
          <p className="mb-2 text-center font-display text-xl uppercase">{picked === truth ? '✅ ¡Lo conoces!' : '❌ No era esa'}</p>
          <Button big className="w-full" onClick={next}>{i + 1 >= n ? 'Ver mi puntaje →' : 'Siguiente →'}</Button>
        </div>
      )}
    </div>
  );
}
