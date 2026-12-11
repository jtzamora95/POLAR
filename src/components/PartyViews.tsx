import { roastLine, type Awards, type Choice, type PartyRound, type RoundTally } from '../lib/party/engine';

/** Las dos tarjetas grandes A/B para votar. */
export function VoteCards({ round, onVote }: { round: PartyRound; onVote: (c: Choice) => void }) {
  const card = (side: Choice) => (
    <button type="button" onClick={() => onVote(side)} aria-label={`Elegir ${side}`}
      className={`flex min-h-0 flex-1 flex-col justify-between rounded-[2rem] bg-gradient-to-br p-5 text-left transition active:scale-[0.97] ${side === 'A' ? 'from-[#FF3D6E] to-[#FF8A3D]' : 'from-[#2D6BFF] to-[#2DD4FF]'}`}>
      <span className="w-fit rounded-full bg-white/20 px-3 py-1 font-display text-sm">{side}</span>
      <span className="py-2 text-center text-6xl drop-shadow-lg">{side === 'A' ? round.emojiA : round.emojiB}</span>
      <span className="font-display text-xl leading-tight sm:text-2xl">{side === 'A' ? round.optionA : round.optionB}</span>
    </button>
  );
  return <div className="mt-3 flex min-h-[420px] flex-1 flex-col gap-3">{card('A')}{card('B')}</div>;
}

/** Resultado de una ronda: quién votó qué + frase de remate. */
export function RevealCards({ round, tally, players }: { round: PartyRound; tally: RoundTally; players: string[] }) {
  const side = (c: Choice, names: string[], text: string, emoji: string, named: string) => {
    const win = tally.winner === c;
    return (
      <div className={`rounded-3xl bg-gradient-to-br p-4 ${c === 'A' ? 'from-[#FF3D6E] to-[#FF8A3D]' : 'from-[#2D6BFF] to-[#2DD4FF]'} ${win ? 'ring-4 ring-white' : 'opacity-70'}`}>
        <div className="flex items-start justify-between gap-2">
          <p className="font-display text-lg leading-tight">{emoji} {text}</p>
          <span className="shrink-0 font-display text-5xl leading-none">{names.length}</span>
        </div>
        {round.kind === 'vs' && <p className="mt-1 text-xs font-black uppercase text-white/80">{win ? '👑 ' : ''}{named}</p>}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {names.length === 0 ? <span className="text-sm font-bold text-white/70">Nadie 💀</span> : names.map((n) => <span key={n} className="rounded-full bg-black/30 px-3 py-1 text-sm font-black">{n}</span>)}
        </div>
      </div>
    );
  };
  return (
    <>
      <p className="text-xs font-black uppercase tracking-widest text-white/50">Resultado · {round.title}</p>
      {side('A', tally.a, round.optionA, round.emojiA, round.playerA)}
      {side('B', tally.b, round.optionB, round.emojiB, round.playerB)}
      <p className="rounded-2xl bg-white/10 px-4 py-3 text-center font-display text-lg uppercase leading-tight">{roastLine(round, tally, players)}</p>
    </>
  );
}

/** Premios finales + ranking de popularidad. */
export function AwardsView({ aw }: { aw: Awards }) {
  const prize = (emoji: string, title: string, who: string, detail: string, cls: string) => (
    <div className={`rounded-3xl p-4 ${cls}`}>
      <p className="text-xs font-black uppercase tracking-widest text-white/80">{emoji} {title}</p>
      <p className="mt-1 break-words font-display text-3xl uppercase leading-none">{who}</p>
      <p className="mt-1 text-sm font-bold text-white/85">{detail}</p>
    </div>
  );
  return (
    <>
      <div className="anim-rise grid gap-3">
        {aw.king && prize('👑', 'El más elegido', aw.king.name, `El grupo lo eligió el ${aw.king.pct}% de las veces`, 'bg-gradient-to-br from-[#FFB020] to-a')}
        {aw.ghost && prize('💀', 'El más ignorado', aw.ghost.name, `Solo lo eligieron el ${aw.ghost.pct}% de las veces`, 'bg-gradient-to-br from-[#4B4B66] to-[#1c1c2b]')}
        {aw.contrarian && prize('🐺', 'El que piensa distinto', aw.contrarian.name, `Quedó en minoría ${aw.contrarian.count} ${aw.contrarian.count === 1 ? 'vez' : 'veces'}`, 'bg-gradient-to-br from-[#7A1FFF] to-b')}
        {aw.twins && prize('🤝', 'Almas gemelas', `${aw.twins.a} + ${aw.twins.b}`, `Votaron igual el ${aw.twins.pct}% de las veces`, 'bg-gradient-to-br from-[#16C784] to-[#2D6BFF]')}
        {aw.rivals && prize('⚔️', 'Los más opuestos', `${aw.rivals.a} vs ${aw.rivals.b}`, `Solo coincidieron el ${aw.rivals.pct}% de las veces`, 'bg-gradient-to-br from-a to-[#7A1FFF]')}
      </div>
      {aw.ranking.length > 0 && (
        <section className="mt-5 rounded-3xl border border-line bg-panel p-4">
          <h2 className="mb-3 text-xs font-black uppercase text-white/50">Ranking de popularidad</h2>
          <div className="space-y-3">
            {aw.ranking.map((r, i) => (
              <div key={r.name}>
                <div className="mb-1 flex justify-between text-sm font-bold"><span>{i + 1}. {r.name}</span><span>{r.pct}%</span></div>
                <div className="h-2.5 overflow-hidden rounded-full bg-white/10"><div className="h-full rounded-full bg-gradient-to-r from-a to-b transition-all duration-700" style={{ width: `${r.pct}%` }} /></div>
              </div>
            ))}
          </div>
        </section>
      )}
    </>
  );
}
