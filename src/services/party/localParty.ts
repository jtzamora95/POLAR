/**
 * Servicio DEMO sin servidor: la "base de datos" es localStorage y los avisos usan el evento `storage`,
 * así que funciona entre pestañas del MISMO navegador. Sirve para probar la UI sin Supabase.
 * Replica las reglas de supabase/party_live.sql (mismos errores, mismos estados).
 */
import type { Choice, PartyRound } from '../../lib/party/engine';
import type { Intensity } from '../../lib/party/templates';
import { identityStore, LiveError, normalizeCode, randomToken, type LiveSnapshot, type PartyService } from './types';

interface Room {
  code: string; host: string; intensity: Intensity; totalRounds: number; currentRound: number;
  phase: LiveSnapshot['phase']; rounds: PartyRound[]; skipsLeft: number; createdAt: number;
  players: { name: string; token: string; votedIdx: number }[];
  votes: Record<string, Record<string, Choice>>;
}
type DB = Record<string, Room>;
const DB_KEY = 'polar:live:db';
const ALPHA = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

const read = (): DB => { try { return JSON.parse(localStorage.getItem(DB_KEY) ?? '{}'); } catch { return {}; } };
const write = (db: DB) => { localStorage.setItem(DB_KEY, JSON.stringify(db)); notify(); };
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((f) => f());
if (typeof window !== 'undefined') window.addEventListener('storage', (e) => { if (e.key === DB_KEY) notify(); });

// la identidad es por pestaña (sessionStorage) para poder simular varios jugadores en un mismo navegador
const ids = identityStore(() => (typeof sessionStorage !== 'undefined' ? sessionStorage : null));

function authed(db: DB, codeRaw: string): { room: Room; name: string } {
  const code = normalizeCode(codeRaw);
  const room = db[code];
  if (!room) throw new LiveError('room_not_found');
  const me = ids.get(code);
  if (!me || !room.players.some((p) => p.name === me.name && p.token === me.token)) throw new LiveError('bad_player');
  return { room, name: me.name };
}
const clean = (n: string) => n.trim();
const validName = (n: string) => n.length >= 1 && n.length <= 14;

export const localParty: PartyService = {
  kind: 'local',
  me: (code) => { const m = ids.get(normalizeCode(code)); return m ? { name: m.name } : null; },

  async create(host, intensity, totalRounds) {
    host = clean(host);
    if (!validName(host)) throw new LiveError('bad_name');
    const db = read();
    for (const k of Object.keys(db)) if (Date.now() - db[k].createdAt > 864e5) delete db[k];
    let code = '';
    do { code = Array.from({ length: 5 }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join(''); } while (db[code]);
    const token = randomToken();
    db[code] = { code, host, intensity, totalRounds, currentRound: 0, phase: 'lobby', rounds: [], skipsLeft: 3, createdAt: Date.now(),
      players: [{ name: host, token, votedIdx: -1 }], votes: {} };
    write(db); ids.set(code, { name: host, token });
    return code;
  },

  async join(codeRaw, nameRaw) {
    const code = normalizeCode(codeRaw); const name = clean(nameRaw);
    if (!validName(name)) throw new LiveError('bad_name');
    const db = read(); const room = db[code];
    if (!room) throw new LiveError('room_not_found');
    const prev = ids.get(code);
    const existing = room.players.find((p) => p.name.toLowerCase() === name.toLowerCase());
    if (existing) {
      if (prev && prev.token === existing.token) return;
      throw new LiveError('name_taken');
    }
    if (room.phase !== 'lobby') throw new LiveError('already_started');
    if (room.players.length >= 12) throw new LiveError('room_full');
    const token = randomToken();
    room.players.push({ name, token, votedIdx: -1 });
    write(db); ids.set(code, { name, token });
  },

  async leave(code) {
    const db = read();
    try {
      const { room, name } = authed(db, code);
      if (room.phase !== 'lobby') return;
      if (room.host === name) delete db[room.code]; else room.players = room.players.filter((p) => p.name !== name);
      write(db);
    } finally { ids.clear(normalizeCode(code)); }
  },

  async start(code, rounds) {
    const db = read(); const { room, name } = authed(db, code);
    if (room.host !== name) throw new LiveError('not_host');
    if (room.phase !== 'lobby') return;
    if (room.players.length < 2) throw new LiveError('need_players');
    room.rounds = rounds; room.phase = 'voting'; room.currentRound = 0;
    write(db);
  },

  async vote(code, idx, choice) {
    const db = read(); const { room, name } = authed(db, code);
    if (room.phase !== 'voting' || idx !== room.currentRound) throw new LiveError('stale_round');
    const bucket = (room.votes[idx] ??= {});
    bucket[name] ??= choice;
    room.players.find((p) => p.name === name)!.votedIdx = idx;
    if (Object.keys(bucket).length >= room.players.length) room.phase = 'reveal';
    write(db);
  },

  async reveal(code, idx) {
    const db = read(); const { room } = authed(db, code);
    if (room.phase === 'voting' && room.currentRound === idx) { room.phase = 'reveal'; write(db); }
  },

  async next(code, from) {
    const db = read(); const { room } = authed(db, code);
    if (room.phase !== 'reveal' || room.currentRound !== from) return;
    if (from + 1 >= room.totalRounds) room.phase = 'end'; else { room.currentRound = from + 1; room.phase = 'voting'; }
    write(db);
  },

  async skip(code, idx, round) {
    const db = read(); const { room } = authed(db, code);
    if (room.phase !== 'voting' || room.currentRound !== idx || room.skipsLeft <= 0) return;
    delete room.votes[idx];
    room.players.forEach((p) => { if (p.votedIdx === idx) p.votedIdx = -1; });
    room.rounds[idx] = round; room.skipsLeft--;
    write(db);
  },

  async snapshot(code) {
    const room = read()[normalizeCode(code)];
    if (!room) return null;
    const votes: LiveSnapshot['votes'] = {};
    for (const [i, v] of Object.entries(room.votes)) if (Number(i) < room.currentRound || room.phase === 'reveal' || room.phase === 'end') votes[i] = v;
    return {
      code: room.code, host: room.host, intensity: room.intensity, totalRounds: room.totalRounds, currentRound: room.currentRound,
      phase: room.phase, rounds: room.rounds, skipsLeft: room.skipsLeft,
      players: room.players.map((p) => ({ name: p.name, votedIdx: p.votedIdx })), votes,
    };
  },

  subscribe(_code, onChange) { listeners.add(onChange); return () => { listeners.delete(onChange); }; },
};
