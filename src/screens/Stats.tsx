import { useState } from 'react';
import { Button } from '../components/Button';
import { Screen } from '../components/Screen';
import { CountUp } from '../components/CountUp';
import { CATEGORY_BY_ID } from '../data/categories';
import { useStore } from '../hooks/useStore';
import { computeStats } from '../lib/stats';
import { store } from '../lib/store';
import { appUrl, renderShareImage, shareOrDownloadImage, whatsappUrl } from '../lib/share';
import { href } from '../router';

export default function Stats() {
  const st = useStore();
  const s = computeStats(st.answers);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(false);

  if (!s.total) {
    return (
      <Screen title="Mis stats">
        <div className="rounded-3xl border border-line bg-panel p-8 text-center">
          <div className="text-5xl">📊</div>
          <p className="mt-3 font-display text-xl uppercase">Aún no hay datos</p>
          <p className="mt-1 text-sm text-white/60">Responde unos dilemas y descubre qué tan polémica es tu opinión.</p>
          <a href={href('/play?mode=classic')} className="mt-5 inline-block rounded-2xl bg-white px-6 py-3 font-display uppercase text-ink">Jugar ahora</a>
        </div>
      </Screen>
    );
  }

  const shareImg = async () => {
    setBusy(true);
    try {
      const blob = await renderShareImage({
        kicker: `${s.profile.emoji} ${s.profile.name}`,
        big: s.phrase!,
        stats: [
          { label: 'coincidencia con la mayoría', value: `${s.agreePct}%` },
          { label: 'dilemas respondidos', value: String(s.total) },
          { label: 'mejor racha', value: `${st.streak.best} 🔥` },
        ],
        footer: '¿Qué tan polémica es la tuya? Juega POLAR.',
      });
      await shareOrDownloadImage(blob, 'polar-stats.png', s.phrase!);
    } finally { setBusy(false); }
  };

  const top = s.topAgree && CATEGORY_BY_ID[s.topAgree.id];
  const low = s.topDiverge && CATEGORY_BY_ID[s.topDiverge.id];

  return (
    <Screen title="Mis stats">
      <div className="anim-rise rounded-[2rem] bg-gradient-to-br from-a via-[#8A2BE2] to-b p-6">
        <p className="text-xs font-black uppercase tracking-widest text-white/80">{s.profile.emoji} Tu perfil</p>
        <p className="mt-1 font-display text-3xl uppercase leading-none">{s.profile.name}</p>
        <p className="mt-2 text-sm font-semibold text-white/90">{s.profile.blurb}</p>
        <p className="mt-4 rounded-2xl bg-black/25 p-3 font-display text-lg uppercase leading-tight">«{s.phrase}»</p>
        <p className="mt-2 text-[10px] font-bold uppercase text-white/70">Perfil de entretenimiento. No es una evaluación psicológica.</p>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        {[
          { v: s.total, suf: '', l: 'Dilemas respondidos' },
          { v: s.agreePct, suf: '%', l: 'Coincidencia con la mayoría' },
          { v: s.minorityPct, suf: '%', l: 'Elecciones minoritarias' },
          { v: st.streak.count, suf: ' 🔥', l: `Racha (mejor ${st.streak.best})` },
        ].map((x) => (
          <div key={x.l} className="rounded-3xl border border-line bg-panel p-4">
            <CountUp value={x.v} suffix={x.suf} className="font-display text-4xl" />
            <div className="mt-1 text-[11px] font-bold uppercase text-white/50">{x.l}</div>
          </div>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <div className="rounded-3xl border border-line bg-panel p-4">
          <div className="text-[11px] font-bold uppercase text-white/50">Más coincides en</div>
          <div className="mt-1 font-display text-lg leading-tight">{top ? `${top.emoji} ${top.label}` : '—'}</div>
          {s.topAgree && <div className="text-sm font-bold text-white/60">{s.topAgree.agreePct}% de acuerdo</div>}
        </div>
        <div className="rounded-3xl border border-line bg-panel p-4">
          <div className="text-[11px] font-bold uppercase text-white/50">Más te diferencias en</div>
          <div className="mt-1 font-display text-lg leading-tight">{low ? `${low.emoji} ${low.label}` : 'Responde más'}</div>
          {s.topDiverge && <div className="text-sm font-bold text-white/60">{s.topDiverge.agreePct}% de acuerdo</div>}
        </div>
      </div>

      <section className="mt-4 rounded-3xl border border-line bg-panel p-4">
        <h2 className="mb-3 text-xs font-black uppercase text-white/50">Coincidencia por categoría</h2>
        <div className="space-y-3">
          {s.byCategory.map((c) => {
            const cat = CATEGORY_BY_ID[c.id];
            return (
              <div key={c.id}>
                <div className="mb-1 flex justify-between text-xs font-bold"><span>{cat.emoji} {cat.label} <span className="text-white/40">({c.total})</span></span><span>{c.agreePct}%</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full transition-all duration-700" style={{ width: `${c.agreePct}%`, background: cat.hue }} /></div>
              </div>
            );
          })}
        </div>
      </section>

      <div className="mt-5 grid gap-2.5">
        <a href={whatsappUrl(`${s.phrase} 😬 Soy «${s.profile.name}» en POLAR. ¿Y tú? ${appUrl('/')}`)} target="_blank" rel="noreferrer"
          className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 font-display text-sm uppercase text-white transition active:scale-95">💬 Compartir por WhatsApp</a>
        <Button variant="ghost" disabled={busy} onClick={shareImg}>{busy ? 'Generando…' : '🖼️ Imagen para stories / TikTok'}</Button>
        {!confirm
          ? <button type="button" onClick={() => setConfirm(true)} className="py-2 text-xs font-bold uppercase text-white/40 underline">Borrar mis datos</button>
          : <Button variant="outline" onClick={() => { store.reset(); setConfirm(false); }}>Confirmar: borrar todo</Button>}
      </div>
    </Screen>
  );
}
