import { useEffect, useState } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { useGame } from '../hooks/useGame';
import { useStore } from '../hooks/useStore';
import { computeStats } from '../lib/stats';
import { appUrl, renderShareImage, shareOrDownloadImage, whatsappUrl } from '../lib/share';
import { navigate, href } from '../router';
import { CountUp } from '../components/CountUp';
import { encodeChallenge, resultGrid } from '../lib/challenge';
import { store } from '../lib/store';

export default function Summary() {
  const g = useGame();
  const st = useStore();
  const [busy, setBusy] = useState(false);
  const [name, setName] = useState(st.playerName);
  const s = g.session;
  const hist = s?.history ?? [];

  useEffect(() => { if (!s || !hist.length) navigate('/'); }, [s, hist.length]);
  if (!s || !hist.length) return null;

  const agree = Math.round((hist.filter((h) => h.majority).length * 100) / hist.length);
  const different = Math.round(hist.reduce((a, h) => a + (100 - h.pctChosen), 0) / hist.length);
  const wildest = [...hist].sort((a, b) => a.pctChosen - b.pctChosen)[0];
  const wq = g.byId[wildest.questionId];
  const overall = computeStats(st.answers);
  const phrase = `Tu cerebro funciona distinto al ${different}% de la población`;
  const grid = resultGrid(hist);
  const challengeLink = appUrl(encodeChallenge(hist, name.trim()));
  const saveName = () => store.set((x) => ({ ...x, playerName: name.trim() }));
  const roomCode = s.config.mode === 'room' ? s.config.roomCode : undefined;

  const shareImg = async () => {
    setBusy(true);
    try {
      const blob = await renderShareImage({
        kicker: 'Mi resultado',
        big: phrase,
        stats: [
          { label: 'coincidí con la mayoría', value: `${agree}%` },
          { label: 'dilemas jugados', value: String(hist.length) },
          { label: 'racha', value: `${st.streak.count} 🔥` },
        ],
        footer: '¿Qué tan polémica es la tuya? Juega POLAR.',
      });
      await shareOrDownloadImage(blob, 'polar-resultado.png', `${phrase} 😬 ¿Y tú?`);
    } finally { setBusy(false); }
  };

  return (
    <Screen title="Resultado">
      <div className="anim-rise rounded-[2rem] bg-gradient-to-br from-a via-[#8A2BE2] to-b p-6 text-center">
        <p className="text-xs font-black uppercase tracking-widest text-white/80">Tu ronda</p>
        <p className="mt-2 font-display text-3xl uppercase leading-[1.02]">{phrase}</p>
        <div className="mt-5 grid grid-cols-3 gap-2">
          <div className="rounded-2xl bg-black/25 p-3"><CountUp value={agree} suffix="%" className="font-display text-3xl" /><div className="text-[10px] font-bold uppercase">con la mayoría</div></div>
          <div className="rounded-2xl bg-black/25 p-3"><CountUp value={100 - agree} suffix="%" className="font-display text-3xl" /><div className="text-[10px] font-bold uppercase">en minoría</div></div>
          <div className="rounded-2xl bg-black/25 p-3"><CountUp value={hist.length} className="font-display text-3xl" /><div className="text-[10px] font-bold uppercase">dilemas</div></div>
        </div>
        <p className="mt-4 whitespace-nowrap text-xl tracking-wide" aria-label="Resultado por pregunta">{grid}</p>
        <p className="text-[10px] font-bold uppercase text-white/70">🟩 con la mayoría · 🟥 en minoría</p>
      </div>

      <section className="mt-5 rounded-3xl border border-line bg-panel p-4">
        <h2 className="text-xs font-black uppercase text-white/50">Tu elección más solitaria</h2>
        <p className="mt-1 font-display text-lg leading-tight">{wq.text}</p>
        <p className="mt-1 text-sm text-white/70">Elegiste «{wildest.choice === 'A' ? wq.optionA : wq.optionB}» — solo el {wildest.pctChosen}% coincidió contigo.</p>
      </section>

      <section className="mt-5 rounded-3xl border border-line bg-panel p-4">
        <h2 className="text-xs font-black uppercase text-white/50">Perfil acumulado (diversión, no psicología)</h2>
        <p className="mt-1 font-display text-xl">{overall.profile.emoji} {overall.profile.name}</p>
        <p className="text-sm text-white/65">{overall.profile.blurb}</p>
      </section>

      <section className="mt-5 rounded-3xl border border-white/20 bg-gradient-to-br from-a/20 to-b/20 p-4">
        <h2 className="font-display text-xl uppercase leading-tight">🎯 ¿Te conocen tus amigos?</h2>
        <p className="mt-1 text-sm text-white/70">Rétalos a adivinar qué elegiste en estos {hist.length} dilemas. Ven el resultado al instante, sin registrarse.</p>
        <input value={name} onChange={(e) => setName(e.target.value)} maxLength={20} placeholder="Tu nombre (ej: Jocho)" aria-label="Tu nombre"
          className="mt-3 w-full rounded-2xl bg-black/30 px-4 py-3 font-bold outline-none placeholder:text-white/40 focus:ring-2 focus:ring-white" />
        <a onClick={saveName} href={whatsappUrl(`🎯 ${name.trim() || 'Te'} reta: ¿qué tanto me conoces? Adivina qué elegí en ${hist.length} dilemas de POLAR 😈 ${grid}\n${challengeLink}`)} target="_blank" rel="noreferrer"
          className="mt-3 flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-4 font-display uppercase text-white transition active:scale-95">💬 Retar por WhatsApp</a>
      </section>

      <div className="mt-3 grid gap-2.5">
        <Button big onClick={() => navigate(`/play?${new URLSearchParams({ mode: s.config.mode, ...(s.config.categories ? { cat: s.config.categories.join(',') } : {}), ...(roomCode ? { room: roomCode } : {}), n: String(Date.now()) })}`)}>
          🔁 Otra ronda
        </Button>
        <a href={whatsappUrl(`${phrase} 😬 (${agree}% con la mayoría en POLAR) ${grid}. ¿Cuál es el tuyo? ${appUrl('/')}`)} target="_blank" rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 font-display text-sm uppercase text-white transition active:scale-95">💬 Compartir por WhatsApp</a>
        <Button variant="ghost" disabled={busy} onClick={shareImg}>{busy ? 'Generando…' : '🖼️ Imagen para stories / TikTok'}</Button>
        {roomCode && <Button variant="b" onClick={() => navigate(`/friends/${roomCode}`)}>👥 Ver sala y comparar con amigos</Button>}
        <a href={href('/stats')} className="py-2 text-center text-sm font-bold uppercase text-white/60 underline">Ver mis estadísticas</a>
      </div>
    </Screen>
  );
}
