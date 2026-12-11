/**
 * Motor puro del Modo Fiesta (sin UI ni almacenamiento): arma rondas con nombres y calcula premios.
 * Está pensado para reutilizarse tal cual en un servidor (Supabase Edge Functions / Durable Objects).
 */
import { shuffle } from '../rng';
import { TEMPLATES, type Intensity, type Tpl } from './templates';

export type Choice = 'A' | 'B';
export const INTENSITIES: { id: Intensity; label: string; emoji: string; desc: string }[] = [
  { id: 'suave', label: 'Suave', emoji: '😇', desc: 'Divertido, apto para todos' },
  { id: 'picante', label: 'Picante', emoji: '🌶️', desc: 'Coqueteo, secretos y situaciones incómodas' },
  { id: 'sinfiltro', label: 'Sin filtro', emoji: '🔞', desc: 'Humillante, sucio y sin piedad. Solo mayores de 18' },
];
const LEVEL: Record<Intensity, 0 | 1 | 2> = { suave: 0, picante: 1, sinfiltro: 2 };

export interface PartyRound {
  key: string;
  kind: 'vs' | 'solo';
  title: string;
  playerA: string;
  playerB: string;
  optionA: string;
  optionB: string;
  emojiA: string;
  emojiB: string;
}
export type Votes = Record<number, Record<string, Choice>>;

const fill = (s: string, a: string, b: string) => s.replaceAll('{A}', a).replaceAll('{B}', b);

/** Genera `count` rondas + `spare` de reserva (para «cambiar dilema»). */
export function buildRounds(players: string[], intensity: Intensity, count: number, spare = 6): PartyRound[] {
  const lvl = LEVEL[intensity];
  const top = shuffle(TEMPLATES.filter((t) => t.level === lvl));
  const lower = shuffle(TEMPLATES.filter((t) => t.level < lvl));
  const seq: Tpl[] = [];
  const total = count + spare;
  for (let i = 0; i < total; i++) {
    const useLower = lower.length > 0 && (i % 4 === 3 || top.length === 0);
    const t = useLower ? lower.pop() : top.pop() ?? lower.pop();
    if (t) seq.push(t);
  }
  const used: Record<string, number> = Object.fromEntries(players.map((p) => [p, 0]));
  const pairUsed: Record<string, number> = {};
  return seq.map((t) => {
    let a: string; let b: string;
    if (t.kind === 'solo' || players.length < 2) {
      a = [...players].sort((x, y) => used[x] - used[y] + (Math.random() - 0.5))[0];
      b = a;
    } else {
      let best: [string, string] | null = null; let bestScore = Infinity;
      for (const x of players) for (const y of players) {
        if (x === y) continue;
        const score = used[x] + used[y] + (pairUsed[`${x}|${y}`] ?? 0) * 3 + Math.random() * 1.5;
        if (score < bestScore) { bestScore = score; best = [x, y]; }
      }
      [a, b] = best!;
      pairUsed[`${a}|${b}`] = (pairUsed[`${a}|${b}`] ?? 0) + 1;
      pairUsed[`${b}|${a}`] = (pairUsed[`${b}|${a}`] ?? 0) + 1;
    }
    used[a]++; if (b !== a) used[b]++;
    return {
      key: `${t.title}|${t.a}`, kind: t.kind, title: fill(t.title, a, b),
      playerA: a, playerB: b, optionA: fill(t.a, a, b), optionB: fill(t.b, a, b), emojiA: t.ea, emojiB: t.eb,
    };
  });
}

export interface RoundTally { a: string[]; b: string[]; winner: 'A' | 'B' | 'tie' }
export function tallyRound(votes: Record<string, Choice> | undefined, players: string[]): RoundTally {
  const a = players.filter((p) => votes?.[p] === 'A');
  const b = players.filter((p) => votes?.[p] === 'B');
  return { a, b, winner: a.length === b.length ? 'tie' : a.length > b.length ? 'A' : 'B' };
}

/** Frase de remate de la ronda. */
export function roastLine(round: PartyRound, t: RoundTally, players: string[]): string {
  const n = players.length;
  if (t.winner === 'tie') return '🔥 Empate: el grupo está dividido';
  const winners = t.winner === 'A' ? t.a : t.b;
  const losers = t.winner === 'A' ? t.b : t.a;
  if (round.kind === 'vs') {
    const win = t.winner === 'A' ? round.playerA : round.playerB;
    const lose = t.winner === 'A' ? round.playerB : round.playerA;
    if (losers.length === 0) return `👑 ${win} arrasó: unanimidad. ${lose} cero votos 💀`;
    if (winners.length === n - 1 && losers.length === 1) return `🐺 ${losers[0]} fue el único que pensó distinto`;
    return `👑 Ganó ${win} sobre ${lose}`;
  }
  if (losers.length === 0) return '🐑 Unanimidad: todos pensaron igual';
  if (losers.length === 1) return `🐺 ${losers[0]} fue el único que pensó distinto`;
  return `Ganó la opción ${t.winner} (${winners.length} a ${losers.length})`;
}

export interface Awards {
  ranking: { name: string; pct: number; votes: number; possible: number }[];
  king: { name: string; pct: number } | null;
  ghost: { name: string; pct: number } | null;
  contrarian: { name: string; count: number } | null;
  twins: { a: string; b: string; pct: number } | null;
  rivals: { a: string; b: string; pct: number } | null;
}

export function computeAwards(players: string[], rounds: PartyRound[], votes: Votes): Awards {
  const rec: Record<string, { votes: number; possible: number }> = Object.fromEntries(players.map((p) => [p, { votes: 0, possible: 0 }]));
  const minority: Record<string, number> = Object.fromEntries(players.map((p) => [p, 0]));
  const agree: Record<string, { same: number; total: number }> = {};

  rounds.forEach((r, i) => {
    const v = votes[i] ?? {};
    if (r.kind === 'vs') {
      for (const named of [r.playerA, r.playerB]) {
        rec[named].possible += players.length - 1;
      }
      for (const voter of players) {
        const c = v[voter];
        if (!c) continue;
        const target = c === 'A' ? r.playerA : r.playerB;
        if (target !== voter) rec[target].votes++;
      }
    }
    const t = tallyRound(v, players);
    if (t.winner !== 'tie') for (const p of t.winner === 'A' ? t.b : t.a) minority[p]++;
    for (let x = 0; x < players.length; x++) for (let y = x + 1; y < players.length; y++) {
      const px = players[x]; const py = players[y];
      if (!v[px] || !v[py]) continue;
      const k = `${px}|${py}`;
      agree[k] ??= { same: 0, total: 0 };
      agree[k].total++;
      if (v[px] === v[py]) agree[k].same++;
    }
  });

  const ranking = players
    .filter((p) => rec[p].possible > 0)
    .map((p) => ({ name: p, votes: rec[p].votes, possible: rec[p].possible, pct: Math.round((rec[p].votes * 100) / rec[p].possible) }))
    .sort((a, b) => b.pct - a.pct);
  const distinct = ranking.length > 1 && ranking[0].pct !== ranking[ranking.length - 1].pct;
  const pairs = Object.entries(agree).filter(([, v]) => v.total > 0).map(([k, v]) => {
    const [a, b] = k.split('|');
    return { a, b, pct: Math.round((v.same * 100) / v.total) };
  }).sort((x, y) => y.pct - x.pct);
  const topMin = Object.entries(minority).sort((a, b) => b[1] - a[1])[0];

  return {
    ranking,
    king: distinct ? { name: ranking[0].name, pct: ranking[0].pct } : null,
    ghost: distinct ? { name: ranking[ranking.length - 1].name, pct: ranking[ranking.length - 1].pct } : null,
    contrarian: topMin && topMin[1] > 0 ? { name: topMin[0], count: topMin[1] } : null,
    twins: pairs[0] ?? null,
    rivals: pairs.length > 1 && pairs[pairs.length - 1].pct < pairs[0].pct ? pairs[pairs.length - 1] : null,
  };
}

export function shareText(aw: Awards, intensity: Intensity, link: string): string {
  const L: string[] = [`🎉 POLAR · Modo Fiesta (${INTENSITIES.find((i) => i.id === intensity)?.label})`];
  if (aw.king) L.push(`👑 El más elegido: ${aw.king.name} (${aw.king.pct}%)`);
  if (aw.ghost) L.push(`💀 El más ignorado: ${aw.ghost.name} (${aw.ghost.pct}%)`);
  if (aw.contrarian) L.push(`🐺 El que piensa distinto: ${aw.contrarian.name}`);
  if (aw.twins) L.push(`🤝 Almas gemelas: ${aw.twins.a} y ${aw.twins.b} (${aw.twins.pct}%)`);
  if (aw.rivals) L.push(`⚔️ Los más opuestos: ${aw.rivals.a} y ${aw.rivals.b} (${aw.rivals.pct}%)`);
  L.push('¿Se atreven? ' + link);
  return L.join('\n');
}
