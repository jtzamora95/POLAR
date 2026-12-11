import { useMemo, useState } from 'react';
import { Button } from '../components/Button';
import { Logo } from '../components/Logo';
import { ProgressBar } from '../components/ProgressBar';
import { Screen } from '../components/Screen';
import { useStore } from '../hooks/useStore';
import { AwardsView, RevealCards, VoteCards } from '../components/PartyViews';
import { buildRounds, computeAwards, INTENSITIES, shareText, tallyRound, type Choice, type PartyRound, type Votes } from '../lib/party/engine';
import type { Intensity } from '../lib/party/templates';
import { appUrl, copyText, whatsappUrl } from '../lib/share';
import { store } from '../lib/store';
import { href } from '../router';

const ROUND_OPTIONS = [8, 12, 16];
const MAX_SKIPS = 3;
const MAX_PLAYERS = 12;

interface Game {
  players: string[]; intensity: Intensity; total: number;
  played: PartyRound[]; spares: PartyRound[];
  idx: number; voterIdx: number; phase: 'handoff' | 'vote' | 'reveal' | 'end';
  votes: Votes; skipsLeft: number;
}

export default function Party() {
  const st = useStore();
  const [players, setPlayers] = useState<string[]>(st.partyPlayers);
  const [input, setInput] = useState('');
  const [intensity, setIntensity] = useState<Intensity>('picante');
  const [rounds, setRounds] = useState(12);
  const [adultOk, setAdultOk] = useState(false);
  const [game, setGame] = useState<Game | null>(null);
  const [copied, setCopied] = useState(false);
  const [askExit, setAskExit] = useState(false);

  const addPlayer = () => {
    const name = input.trim().slice(0, 14);
    if (!name || players.length >= MAX_PLAYERS || players.some((p) => p.toLowerCase() === name.toLowerCase())) { setInput(''); return; }
    setPlayers([...players, name]); setInput('');
  };

  const canStart = players.length >= 2 && (intensity !== 'sinfiltro' || adultOk);

  const start = (ps = players, it = intensity, n = rounds) => {
    store.set((s) => ({ ...s, partyPlayers: ps }));
    const all = buildRounds(ps, it, n, 6);
    setGame({ players: ps, intensity: it, total: n, played: all.slice(0, n), spares: all.slice(n), idx: 0, voterIdx: 0, phase: 'handoff', votes: {}, skipsLeft: MAX_SKIPS });
  };

  const order = useMemo(() => (game ? game.players.map((_, i) => game.players[(i + game.idx) % game.players.length]) : []), [game]);
  const awards = useMemo(() => (game?.phase === 'end' ? computeAwards(game.players, game.played, game.votes) : null), [game]);

  /* ───────────── SETUP ───────────── */
  if (!game) {
    return (
      <Screen title="Modo Fiesta" back="/friends">
        <a href={href('/live')} className="mb-4 flex items-center gap-3 rounded-3xl border border-b/40 bg-b/10 p-3.5 transition active:scale-[0.98]">
          <span className="text-3xl">📲</span>
          <span className="min-w-0 flex-1"><span className="block font-display uppercase leading-tight">¿Cada uno en su celular?</span><span className="text-sm text-white/65">Crea una sala en vivo con código y jueguen a distancia</span></span>
          <span className="text-xl">→</span>
        </a>
        <p className="mb-4 text-sm text-white/70">Un solo celular que se pasa entre todos. Cada uno vota en secreto dilemas con los nombres del grupo… y al final se revela quién votó qué.</p>

        <section className="rounded-3xl border border-line bg-panel p-4">
          <h2 className="font-display text-lg uppercase">👥 Jugadores ({players.length}/{MAX_PLAYERS})</h2>
          <div className="mt-3 flex gap-2">
            <input value={input} onChange={(e) => setInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addPlayer()} maxLength={14} placeholder="Nombre y Enter" aria-label="Nombre del jugador"
              className="min-w-0 flex-1 rounded-2xl bg-white/10 px-4 py-3 font-bold outline-none placeholder:text-white/35 focus:ring-2 focus:ring-b" />
            <Button variant="b" onClick={addPlayer} disabled={!input.trim()}>Agregar</Button>
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {players.map((p) => (
              <span key={p} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 py-1.5 pl-3.5 pr-2 font-bold">
                {p}
                <button type="button" aria-label={`Quitar a ${p}`} onClick={() => setPlayers(players.filter((x) => x !== p))} className="grid h-6 w-6 place-items-center rounded-full bg-white/15 text-xs">✕</button>
              </span>
            ))}
            {players.length === 0 && <span className="text-sm text-white/40">Agrega al menos 2 (ideal 4 o más).</span>}
          </div>
        </section>

        <section className="mt-4">
          <h2 className="mb-2 font-display text-lg uppercase">🌡️ Intensidad</h2>
          <div className="grid gap-2">
            {INTENSITIES.map((it) => (
              <button key={it.id} type="button" onClick={() => setIntensity(it.id)} aria-pressed={intensity === it.id}
                className={`rounded-2xl border p-3.5 text-left transition active:scale-[0.98] ${intensity === it.id ? 'border-white bg-white/15' : 'border-line bg-panel'}`}>
                <div className="font-display text-lg uppercase">{it.emoji} {it.label}</div>
                <div className="text-sm text-white/60">{it.desc}</div>
              </button>
            ))}
          </div>
          {intensity === 'sinfiltro' && (
            <label className="mt-3 flex items-start gap-3 rounded-2xl border border-a/50 bg-a/10 p-3.5 text-sm font-bold">
              <input type="checkbox" checked={adultOk} onChange={(e) => setAdultOk(e.target.checked)} className="mt-0.5 h-5 w-5 accent-[#FF3D6E]" />
              <span>Todos los jugadores somos mayores de 18 y aceptamos humor sucio y humillante entre amigos. Cualquiera puede usar «Cambiar dilema».</span>
            </label>
          )}
        </section>

        <section className="mt-4">
          <h2 className="mb-2 font-display text-lg uppercase">🎯 Rondas</h2>
          <div className="grid grid-cols-3 gap-2">
            {ROUND_OPTIONS.map((n) => (
              <button key={n} type="button" onClick={() => setRounds(n)} aria-pressed={rounds === n}
                className={`rounded-2xl py-3 font-display text-xl ${rounds === n ? 'bg-white text-ink' : 'bg-white/10'}`}>{n}</button>
            ))}
          </div>
        </section>

        <Button big className="mt-5 w-full" disabled={!canStart} onClick={() => start()}>
          {players.length < 2 ? 'Faltan jugadores' : intensity === 'sinfiltro' && !adultOk ? 'Confirma que son +18' : '🎉 Empezar fiesta'}
        </Button>
      </Screen>
    );
  }

  const round = game.played[game.idx];
  const voter = order[game.voterIdx];
  const roundVotes = game.votes[game.idx];
  const pad = { paddingBottom: 'max(env(safe-area-inset-bottom),1rem)' };

  const vote = (c: Choice) => {
    const nextVotes: Votes = { ...game.votes, [game.idx]: { ...(roundVotes ?? {}), [voter]: c } };
    if (navigator.vibrate) navigator.vibrate(15);
    const last = game.voterIdx + 1 >= game.players.length;
    setGame({ ...game, votes: nextVotes, voterIdx: last ? game.voterIdx : game.voterIdx + 1, phase: last ? 'reveal' : 'handoff' });
  };
  const skip = () => {
    const [fresh, ...rest] = game.spares;
    if (!fresh || game.skipsLeft <= 0) return;
    const played = [...game.played]; played[game.idx] = fresh;
    setGame({ ...game, played, spares: rest, skipsLeft: game.skipsLeft - 1, votes: { ...game.votes, [game.idx]: {} } });
  };
  const nextRound = () => {
    if (game.idx + 1 >= game.played.length) setGame({ ...game, phase: 'end' });
    else setGame({ ...game, idx: game.idx + 1, voterIdx: 0, phase: 'handoff' });
  };

  /* ───────────── PASAR EL CELULAR ───────────── */
  if (game.phase === 'handoff') {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col justify-between px-5 pt-5" style={pad}>
        <div>
          <div className="flex items-center gap-3"><div className="flex-1"><ProgressBar value={game.idx} max={game.played.length} /></div><span className="text-xs font-black text-white/60">{game.idx + 1}/{game.played.length}</span></div>
          {askExit ? (
            <div className="mt-3 flex items-center gap-3 text-sm font-black uppercase">
              <span className="text-white/70">¿Salir de la partida?</span>
              <button type="button" onClick={() => { setAskExit(false); setGame(null); }} className="rounded-full bg-a px-3 py-1">Sí</button>
              <button type="button" onClick={() => setAskExit(false)} className="rounded-full bg-white/15 px-3 py-1">No</button>
            </div>
          ) : (
            <button type="button" onClick={() => setAskExit(true)} className="mt-3 text-xs font-bold uppercase text-white/40 underline">Salir</button>
          )}
        </div>
        <div className="anim-rise text-center" key={`${game.idx}-${game.voterIdx}`}>
          <p className="text-sm font-black uppercase tracking-widest text-white/50">Pásale el celular a</p>
          <p className="mt-2 break-words bg-gradient-to-r from-a to-b bg-clip-text font-display text-6xl uppercase leading-none text-transparent">{voter}</p>
          <p className="mt-4 text-sm font-semibold text-white/60">Los demás, no miren 👀 · {game.voterIdx + 1} de {game.players.length} votan esta ronda</p>
        </div>
        <div className="grid gap-2">
          <Button big onClick={() => setGame({ ...game, phase: 'vote' })}>Soy {voter} → ver dilema</Button>
          {game.voterIdx === 0 && game.skipsLeft > 0 && (
            <button type="button" onClick={skip} className="py-2 text-sm font-black uppercase text-white/60 underline">🔄 Cambiar dilema ({game.skipsLeft} disponibles)</button>
          )}
        </div>
      </div>
    );
  }

  /* ───────────── VOTO SECRETO ───────────── */
  if (game.phase === 'vote') {
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-4" style={pad}>
        <div className="flex items-center gap-3"><div className="flex-1"><ProgressBar value={game.idx} max={game.played.length} /></div><span className="text-xs font-black text-white/60">{game.idx + 1}/{game.played.length}</span></div>
        <div key={`${game.idx}-${voter}`} className="anim-slide flex flex-1 flex-col">
          <p className="mt-4 text-xs font-black uppercase tracking-widest text-white/50">🔒 Vota en secreto, <span className="text-b">{voter}</span></p>
          <h1 className="mt-1 font-display text-3xl uppercase leading-[0.98]">¿Qué prefieres?</h1>
          <p className="text-sm font-bold text-white/50">{round.title}</p>
          <VoteCards round={round} onVote={vote} />
        </div>
      </div>
    );
  }

  /* ───────────── REVELACIÓN ───────────── */
  if (game.phase === 'reveal') {
    const t = tallyRound(roundVotes, game.players);
    return (
      <div className="mx-auto flex min-h-dvh max-w-md flex-col px-4 pt-4" style={pad}>
        <div className="flex items-center gap-3"><div className="flex-1"><ProgressBar value={game.idx + 1} max={game.played.length} /></div><span className="text-xs font-black text-white/60">{game.idx + 1}/{game.played.length}</span></div>
        <div className="anim-rise mt-4 flex flex-1 flex-col gap-3">
          <RevealCards round={round} tally={t} players={game.players} />
        </div>
        <Button big className="mt-3 w-full" onClick={nextRound}>{game.idx + 1 >= game.played.length ? 'Ver premios 🏆' : 'Siguiente dilema →'}</Button>
      </div>
    );
  }

  /* ───────────── PREMIOS ───────────── */
  const aw = awards!;
  const text = shareText(aw, game.intensity, appUrl('/party'));
  return (
    <main className="mx-auto w-full max-w-md px-4 pb-10 pt-5 md:max-w-3xl">
      <div className="mb-4 flex items-center justify-between"><Logo size="sm" /><span className="font-display text-xl uppercase">Premios 🏆</span><span className="w-10" /></div>
      <AwardsView aw={aw} />

      <div className="mt-5 grid gap-2.5">
        <a href={whatsappUrl(text)} target="_blank" rel="noreferrer" className="flex items-center justify-center gap-2 rounded-2xl bg-[#25D366] py-4 font-display uppercase text-white transition active:scale-95">💬 Compartir en el grupo</a>
        <Button variant="ghost" onClick={async () => { if (await copyText(text)) { setCopied(true); setTimeout(() => setCopied(false), 1500); } }}>{copied ? '¡Copiado!' : '📋 Copiar resultado'}</Button>
        <Button big onClick={() => start(game.players, game.intensity, game.total)}>🔁 Otra partida</Button>
        <Button variant="outline" onClick={() => setGame(null)}>Cambiar jugadores o intensidad</Button>
      </div>
    </main>
  );
}
