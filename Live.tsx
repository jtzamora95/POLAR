import { useMemo, useState } from 'react';
import { AwardsView, RevealCards, VoteCards } from '../components/PartyViews';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { useLiveRoom } from '../hooks/useLiveRoom';
import { useStore } from '../hooks/useStore';
import { buildRounds, computeAwards, INTENSITIES, shareText, tallyRound, type Choice, type PartyRound, type Votes } from '../lib/party/engine';
import type { Intensity } from '../lib/party/templates';
import { appUrl, copyText, shareText as nativeShare, whatsappUrl } from '../lib/share';
import { store } from '../lib/store';
import { href, navigate } from '../router';
import { LIVE_ERRORS, LiveError, normalizeCode, partyService } from '../services/party';

const ROUND_OPTIONS = [8, 12, 16];
const pad = { paddingBottom: 'max(env(safe-area-inset-bottom),1rem)' };
const errText = (e: unknown) => LIVE_ERRORS[e instanceof LiveError ? e.code : 'unknown'];
const intensityOf = (id: Intensity) => INTENSITIES.find((i) => i.id === id)!;

function DemoBanner() {
  if (partyService.kind !== 'local') return null;
  return (
    <p className="mb-4 rounded-2xl border border-yellow-400/40 bg-yellow-400/10 p-3 text-xs font-semibold text-yellow-100">
      🧪 <b>Modo demo:</b> las salas solo se ven entre pestañas de este mismo navegador. Para jugar entre celulares conecta Supabase (guía: docs/GUIA_PASO_A_PASO.md).
    </p>
  );
}
const ErrorBox = ({ text }: { text: string }) => (text ? <p role="alert" className="mt-3 rounded-2xl bg-a/20 px-4 py-2.5 text-sm font-bold text-white">⚠️ {text}</p> : null);

export default function Live({ params }: { params: URLSearchParams }) {
  const [, setTick] = useState(0); // fuerza releer la identidad tras unirse (el hash no cambia)
  const code = normalizeCode(params.get('c') ?? '');
  if (!code) return <Entry />;
  const me = partyService.me(code);
  return me ? <Room code={code} meName={me.name} /> : <JoinByLink code={code} onJoined={() => setTick((t) => t + 1)} />;
}

/* ───────────────────────── Crear o unirse ───────────────────────── */
function Entry() {
  const st = useStore();
  const [name, setName] = useState(st.playerName);
  const [intensity, setIntensity] = useState<Intensity>('picante');
  const [rounds, setRounds] = useState(12);
  const [adultOk, setAdultOk] = useState(false);
  const [codeIn, setCodeIn] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const okName = name.trim().length >= 1;

  const go = async (fn: () => Promise<string>) => {
    setBusy(true); setErr('');
    try { const c = await fn(); store.set((s) => ({ ...s, playerName: name.trim() })); navigate(`/live?c=${c}`); } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  };

  return (
    <Screen title="Sala en vivo" back="/party">
      <DemoBanner />
      <p className="mb-4 text-sm text-white/70">Cada uno juega desde su celular. Uno crea la sala, los demás entran con el código o el link.</p>

      <label className="block text-xs font-black uppercase tracking-widest text-white/50" htmlFor="live-name">Tu nombre</label>
      <input id="live-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder="Ej: Juan"
        className="mt-1 w-full rounded-2xl bg-white/10 px-4 py-3 font-bold outline-none placeholder:text-white/35 focus:ring-2 focus:ring-b" />

      <section className="mt-5 rounded-3xl border border-line bg-panel p-4">
        <h2 className="font-display text-lg uppercase">🎉 Crear sala</h2>
        <div className="mt-3 grid gap-2">
          {INTENSITIES.map((it) => (
            <button key={it.id} type="button" onClick={() => setIntensity(it.id)} aria-pressed={intensity === it.id}
              className={`rounded-2xl border p-3 text-left transition active:scale-[0.98] ${intensity === it.id ? 'border-white bg-white/15' : 'border-line bg-ink/40'}`}>
              <div className="font-display uppercase">{it.emoji} {it.label}</div>
              <div className="text-xs text-white/60">{it.desc}</div>
            </button>
          ))}
        </div>
        {intensity === 'sinfiltro' && (
          <label className="mt-3 flex items-start gap-3 rounded-2xl border border-a/50 bg-a/10 p-3 text-sm font-bold">
            <input type="checkbox" checked={adultOk} onChange={(e) => setAdultOk(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#FF3D6E]" />
            <span>Soy mayor de 18 y todos los que entren a esta sala también. Aceptamos humor sucio y humillante entre amigos.</span>
          </label>
        )}
        <div className="mt-3 grid grid-cols-3 gap-2">
          {ROUND_OPTIONS.map((n) => (
            <button key={n} type="button" onClick={() => setRounds(n)} aria-pressed={rounds === n}
              className={`rounded-2xl py-2.5 font-display text-lg ${rounds === n ? 'bg-white text-ink' : 'bg-white/10'}`}>{n} rondas</button>
          ))}
        </div>
        <Button big className="mt-4 w-full" disabled={busy || !okName || (intensity === 'sinfiltro' && !adultOk)}
          onClick={() => go(() => partyService.create(name, intensity, rounds))}>{busy ? 'Creando…' : 'Crear sala'}</Button>
      </section>

      <section className="mt-4 rounded-3xl border border-line bg-panel p-4">
        <h2 className="font-display text-lg uppercase">🔑 Tengo un código</h2>
        <div className="mt-3 flex gap-2">
          <input value={codeIn} onChange={(e) => setCodeIn(normalizeCode(e.target.value))} maxLength={5} placeholder="ABCDE" aria-label="Código de sala" autoCapitalize="characters"
            className="min-w-0 flex-1 rounded-2xl bg-white/10 px-4 py-3 text-center font-display text-2xl uppercase tracking-[0.3em] outline-none placeholder:text-white/25 focus:ring-2 focus:ring-b" />
          <Button variant="b" disabled={busy || codeIn.length < 5} onClick={() => navigate(`/live?c=${codeIn}`)}>Entrar</Button>
        </div>
      </section>
      <ErrorBox text={err} />
    </Screen>
  );
}

/* ───────────────────────── Entrar a una sala por link/código ───────────────────────── */
function JoinByLink({ code, onJoined }: { code: string; onJoined: () => void }) {
  const st = useStore();
  const { snap } = useLiveRoom(code);
  const [name, setName] = useState(st.playerName);
  const [adultOk, setAdultOk] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const join = async () => {
    setBusy(true); setErr('');
    try {
      await partyService.join(code, name);
      store.set((s) => ({ ...s, playerName: name.trim() }));
      onJoined();
    } catch (e) { setErr(errText(e)); } finally { setBusy(false); }
  };

  if (snap === undefined) return <Screen title="Sala en vivo" back="/live"><p className="mt-10 text-center text-white/60">Buscando sala {code}…</p></Screen>;
  if (snap === null) return (
    <Screen title="Sala en vivo" back="/live">
      <p className="mt-6 rounded-3xl border border-line bg-panel p-5 text-center font-bold">{LIVE_ERRORS.room_not_found}</p>
      <Button className="mt-4 w-full" onClick={() => navigate('/live')}>Volver</Button>
    </Screen>
  );
  const adult = snap.intensity === 'sinfiltro';
  return (
    <Screen title={`Sala ${code}`} back="/live">
      <DemoBanner />
      <div className="rounded-3xl border border-line bg-panel p-4 text-center">
        <p className="text-sm font-bold text-white/60">{snap.host} te invita a jugar</p>
        <p className="mt-1 font-display text-xl uppercase">{intensityOf(snap.intensity).emoji} {intensityOf(snap.intensity).label}</p>
        <p className="mt-2 text-sm text-white/60">En la sala: {snap.players.map((p) => p.name).join(', ')}</p>
      </div>
      <label className="mt-5 block text-xs font-black uppercase tracking-widest text-white/50" htmlFor="join-name">Tu nombre</label>
      <input id="join-name" value={name} onChange={(e) => setName(e.target.value)} maxLength={14} placeholder="Ej: Cata"
        onKeyDown={(e) => e.key === 'Enter' && name.trim() && (!adult || adultOk) && !busy && join()}
        className="mt-1 w-full rounded-2xl bg-white/10 px-4 py-3 font-bold outline-none placeholder:text-white/35 focus:ring-2 focus:ring-b" />
      {adult && (
        <label className="mt-3 flex items-start gap-3 rounded-2xl border border-a/50 bg-a/10 p-3 text-sm font-bold">
          <input type="checkbox" checked={adultOk} onChange={(e) => setAdultOk(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#FF3D6E]" />
          <span>Soy mayor de 18 y acepto humor sucio y humillante entre amigos.</span>
        </label>
      )}
      <Button big className="mt-4 w-full" disabled={busy || !name.trim() || (adult && !adultOk)} onClick={join}>{busy ? 'Entrando…' : 'Entrar a la fiesta'}</Button>
      <ErrorBox text={err} />
    </Screen>
  );
}

/* ───────────────────────── Sala (lobby → juego → premios) ───────────────────────── */
function Room({ code, meName }: { code: string; meName: string }) {
  const { snap, offline, refresh } = useLiveRoom(code);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [votedLocal, setVotedLocal] = useState(-1);
  const [askExit, setAskExit] = useState(false);
  const [copied, setCopied] = useState(false);

  const act = async (fn: () => Promise<void>) => {
    setBusy(true); setErr('');
    try { await fn(); } catch (e) { setErr(errText(e)); } finally { setBusy(false); void refresh(); }
  };

  const names = useMemo(() => (snap ? snap.players.map((p) => p.name) : []), [snap]);
  const awards = useMemo(() => (snap?.phase === 'end'
    ? computeAwards(names, snap.rounds.slice(0, snap.totalRounds), snap.votes as unknown as Votes) : null), [snap, names]);

  if (snap === undefined) return <Screen title="Sala en vivo" back="/live"><p className="mt-10 text-center text-white/60">Conectando…</p></Screen>;
  if (snap === null) return (
    <Screen title="Sala en vivo" back="/live">
      <p className="mt-6 rounded-3xl border border-line bg-panel p-5 text-center font-bold">{LIVE_ERRORS.room_not_found}</p>
      <Button className="mt-4 w-full" onClick={() => navigate('/live')}>Volver</Button>
    </Screen>
  );

  const isHost = snap.host === meName;
  const mePlayer = snap.players.find((p) => p.name === meName);
  const link = appUrl(`/live?c=${code}`);
  const invite = `🎉 Te invito a mi fiesta en POLAR (${intensityOf(snap.intensity).label}). Código: ${code}\n${link}`;
  const offlineBar = offline ? <p className="mb-2 rounded-xl bg-yellow-400/15 px-3 py-1.5 text-center text-xs font-bold text-yellow-100">📡 {LIVE_ERRORS.network}</p> : null;

  /* ── Lobby ── */
  if (snap.phase === 'lobby') {
    const start = () => act(async () => {
      const rounds = buildRounds(names, snap.intensity, snap.totalRounds, 0);
      await partyService.start(code, rounds);
    });
    return (
      <Screen title="Sala en vivo" back="/live">
        {offlineBar}
        <DemoBanner />
        <div className="rounded-3xl bg-gradient-to-br from-a via-[#8A2BE2] to-b p-5 text-center">
          <p className="text-xs font-black uppercase tracking-widest text-white/80">Código de la sala</p>
          <p className="my-1 font-display text-6xl uppercase tracking-[0.18em]" aria-label={`Código ${code.split('').join(' ')}`}>{code}</p>
          <p className="text-sm font-bold text-white/85">{intensityOf(snap.intensity).emoji} {intensityOf(snap.intensity).label} · {snap.totalRounds} rondas</p>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <a href={whatsappUrl(invite)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-3.5 font-display text-sm uppercase text-white transition active:scale-95">💬 Invitar</a>
          <Button variant="ghost" onClick={async () => {
            const r = await nativeShare(invite.split('\n')[0], link);
            if (r !== 'failed') { setCopied(true); setTimeout(() => setCopied(false), 1500); } else if (await copyText(invite)) { setCopied(true); setTimeout(() => setCopied(false), 1500); }
          }}>{copied ? '¡Listo!' : '🔗 Link'}</Button>
        </div>

        <section className="mt-4 rounded-3xl border border-line bg-panel p-4">
          <h2 className="font-display text-lg uppercase">👥 En la sala ({snap.players.length}/12)</h2>
          <div className="mt-3 flex flex-wrap gap-2" aria-live="polite">
            {snap.players.map((p) => (
              <span key={p.name} className="rounded-full bg-white/10 px-3.5 py-1.5 font-bold">{p.name === snap.host ? '👑 ' : ''}{p.name}{p.name === meName ? ' (tú)' : ''}</span>
            ))}
          </div>
          {snap.players.length < 2 && <p className="mt-3 text-sm text-white/50">Esperando a que entren más amigos…</p>}
        </section>

        {isHost ? (
          <Button big className="mt-4 w-full" disabled={busy || snap.players.length < 2} onClick={start}>
            {snap.players.length < 2 ? 'Faltan jugadores' : busy ? 'Empezando…' : '🎉 Empezar fiesta'}
          </Button>
        ) : (
          <p className="mt-4 rounded-2xl bg-white/10 px-4 py-3 text-center font-bold text-white/80">⏳ Esperando a que {snap.host} empiece…</p>
        )}
        <button type="button" className="mt-3 w-full py-2 text-sm font-black uppercase text-white/50 underline"
          onClick={() => void partyService.leave(code).catch(() => undefined).finally(() => navigate('/live'))}>Salir de la sala</button>
        <ErrorBox text={err} />
      </Screen>
    );
  }

  /* ── Fin: premios ── */
  if (snap.phase === 'end' && awards) {
    const text = shareText(awards, snap.intensity, appUrl('/party'));
    return (
      <main className="mx-auto w-full max-w-md px-4 pb-10 pt-5 md:max-w-3xl">
        <div className="mb-4 flex items-center justify-between"><Logo size="sm" /><span className="font-display text-xl uppercase">Premios 🏆</span><span className="w-10" /></div>
        <AwardsView aw={awards} />
        <div className="mt-5 grid gap-2.5">
          <a href={whatsappUrl(text)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-4 font-display uppercase text-white transition active:scale-95">💬 Compartir en el grupo</a>
          <Button variant="ghost" onClick={async () => { if (await copyText(text)) { setCopied(true); setTimeout(() => setCopied(false), 1500); } }}>{copied ? '¡Copiado!' : '📋 Copiar resultado'}</Button>
          <Button big onClick={() => navigate('/live')}>🔁 Crear otra sala</Button>
          <a href={href('/')} className="py-2 text-center text-sm font-black uppercase text-white/50 underline">Ir al inicio</a>
        </div>
      </main>
    );
  }

  /* ── Juego: voto / espera / revelado ── */
  const idx = snap.currentRound;
  const round: PartyRound | undefined = snap.rounds[idx];
  if (!round) return <Screen title="Sala en vivo" back="/live"><p className="mt-10 text-center text-white/60">Preparando ronda…</p></Screen>;

  const header = (
    <div>
      <div className="flex items-center gap-3"><div className="flex-1"><ProgressBar value={snap.phase === 'reveal' ? idx + 1 : idx} max={snap.totalRounds} /></div><span className="text-xs font-black text-white/60">{idx + 1}/{snap.totalRounds}</span></div>
      {askExit ? (
        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm font-black uppercase">
          <span className="text-white/70">¿Salir? Puedes volver con el mismo link.</span>
          <button type="button" onClick={() => navigate('/live')} className="rounded-full bg-a px-3 py-1">Sí</button>
          <button type="button" onClick={() => setAskExit(false)} className="rounded-full bg-white/15 px-3 py-1">No</button>
        </div>
      ) : <button type="button" onClick={() => setAskExit(true)} className="mt-3 text-xs font-bold uppercase text-white/40 underline">Salir</button>}
    </div>
  );

  if (snap.phase === 'voting') {
    const voted = (mePlayer?.votedIdx ?? -1) >= idx || votedLocal === idx;
    const pending = snap.players.filter((p) => p.votedIdx < idx);
    const doVote = (c: Choice) => {
      if (navigator.vibrate) navigator.vibrate(15);
      setVotedLocal(idx);
      void act(async () => { try { await partyService.vote(code, idx, c); } catch (e) { setVotedLocal(-1); throw e; } });
    };
    const doSkip = () => {
      const have = new Set(snap.rounds.map((r) => r.key));
      let fresh = buildRounds(names, snap.intensity, 1, 0)[0];
      for (let i = 0; i < 6 && have.has(fresh.key); i++) fresh = buildRounds(names, snap.intensity, 1, 0)[0];
      setVotedLocal(-1);
      void act(() => partyService.skip(code, idx, fresh));
    };

    if (!voted) {
      return (
        <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-4" style={pad}>
          {offlineBar}{header}
          <div key={`${idx}-${snap.rounds[idx].key}`} className="anim-slide flex flex-1 flex-col">
            <p className="mt-4 text-xs font-black uppercase tracking-widest text-white/50">🔒 Tu voto es secreto, <span className="text-b">{meName}</span></p>
            <h1 className="mt-1 font-display text-3xl uppercase leading-[0.98]">¿Qué prefieres?</h1>
            <p className="text-sm font-bold text-white/50">{round.title}</p>
            <VoteCards round={round} onVote={doVote} />
            {snap.skipsLeft > 0 && (
              <button type="button" onClick={doSkip} disabled={busy} className="mt-3 py-2 text-sm font-black uppercase text-white/60 underline">🔄 Cambiar dilema ({snap.skipsLeft} disponibles)</button>
            )}
          </div>
          <ErrorBox text={err} />
        </div>
      );
    }
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between px-5 pt-5" style={pad}>
        <div>{offlineBar}{header}</div>
        <div className="anim-rise text-center">
          <p className="text-6xl">✅</p>
          <p className="mt-2 font-display text-3xl uppercase">¡Votaste!</p>
          <p className="mt-1 text-sm font-semibold text-white/60">{snap.players.length - pending.length} de {snap.players.length} ya votaron</p>
          <div className="mt-5 flex flex-wrap justify-center gap-2" aria-live="polite">
            {snap.players.map((p) => (
              <span key={p.name} className={`rounded-full px-3.5 py-1.5 text-sm font-black ${p.votedIdx >= idx ? 'bg-[#16C784]/25 text-white' : 'bg-white/10 text-white/50'}`}>{p.votedIdx >= idx ? '✅' : '⏳'} {p.name}</span>
            ))}
          </div>
        </div>
        <div className="grid gap-2">
          <Button variant="ghost" disabled={busy} onClick={() => act(() => partyService.reveal(code, idx))}>⏭️ Revelar ya{pending.length ? ` (sin esperar a ${pending.length})` : ''}</Button>
          <ErrorBox text={err} />
        </div>
      </div>
    );
  }

  /* reveal */
  const tally = tallyRound(snap.votes[String(idx)], names);
  const last = idx + 1 >= snap.totalRounds;
  const advance = () => act(() => partyService.next(code, idx));
  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-4" style={pad}>
      {offlineBar}{header}
      <div key={`r-${idx}`} className="anim-rise mt-4 flex flex-1 flex-col gap-3">
        <RevealCards round={round} tally={tally} players={names} />
      </div>
      {isHost ? (
        <Button big className="mt-3 w-full" disabled={busy} onClick={advance}>{last ? 'Ver premios 🏆' : 'Siguiente dilema →'}</Button>
      ) : (
        <div className="mt-3 text-center">
          <p className="rounded-2xl bg-white/10 px-4 py-3 font-bold text-white/80">⏳ {snap.host} avanza cuando todos lean</p>
          <button type="button" onClick={advance} disabled={busy} className="mt-2 py-2 text-xs font-black uppercase text-white/45 underline">Avanzar yo ({last ? 'premios' : 'siguiente'})</button>
        </div>
      )}
      <ErrorBox text={err} />
    </div>
  );
}
