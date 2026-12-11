/**
 * Modo Fiesta en vivo sobre Supabase (plan gratis).
 *  • Datos: solo vía funciones RPC (ver supabase/party_live.sql). Las tablas son privadas.
 *  • Tiempo real: canal Broadcast `party:CODIGO` que solo manda un "ping" para que todos relean la sala.
 *  • Respaldo: el hook useLiveRoom también relee cada pocos segundos, así que funciona aunque el websocket falle.
 */
import { createClient, type RealtimeChannel, type SupabaseClient } from '@supabase/supabase-js';
import type { Choice, PartyRound } from '../../lib/party/engine';
import type { Intensity } from '../../lib/party/templates';
import { identityStore, LiveError, normalizeCode, randomToken, type LiveErrorCode, type LiveSnapshot, type PartyService } from './types';

const URL = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;
export const supabaseConfigured = Boolean(URL && KEY);

let client: SupabaseClient | null = null;
const db = () => (client ??= createClient(URL!, KEY!, {
  auth: { persistSession: false, autoRefreshToken: false },
  realtime: { params: { eventsPerSecond: 8 } },
}));

const ids = identityStore(() => (typeof localStorage !== 'undefined' ? localStorage : null));
const KNOWN: LiveErrorCode[] = ['room_not_found', 'name_taken', 'already_started', 'room_full', 'bad_name', 'bad_player', 'not_host', 'need_players', 'stale_round'];

function toError(message: string): LiveError {
  const hit = KNOWN.find((k) => message.includes(k));
  if (hit) return new LiveError(hit);
  return new LiveError(/fetch|network|failed|timeout/i.test(message) ? 'network' : 'unknown');
}

async function rpc<T = unknown>(fn: string, args: Record<string, unknown>): Promise<T> {
  try {
    const { data, error } = await db().rpc(fn, args);
    if (error) throw toError(`${error.message} ${error.details ?? ''}`);
    return data as T;
  } catch (e) {
    if (e instanceof LiveError) throw e;
    throw toError(String((e as Error)?.message ?? e));
  }
}

/* ── canales de aviso ── */
const channels = new Map<string, { ch: RealtimeChannel; subs: Set<() => void> }>();
function channelFor(code: string) {
  let entry = channels.get(code);
  if (!entry) {
    const subs = new Set<() => void>();
    const ch = db().channel(`party:${code}`, { config: { broadcast: { self: false } } });
    ch.on('broadcast', { event: 'ping' }, () => subs.forEach((f) => f())).subscribe();
    entry = { ch, subs };
    channels.set(code, entry);
  }
  return entry;
}
const ping = (code: string) => {
  try { void Promise.resolve(channelFor(code).ch.send({ type: 'broadcast', event: 'ping', payload: {} })).catch(() => undefined); } catch { /* el polling cubre */ }
};

function auth(code: string) {
  const me = ids.get(code);
  if (!me) throw new LiveError('bad_player');
  return { p_code: code, p_name: me.name, p_token: me.token };
}

export const supabaseParty: PartyService = {
  kind: 'supabase',
  me: (code) => { const m = ids.get(normalizeCode(code)); return m ? { name: m.name } : null; },

  async create(host: string, intensity: Intensity, totalRounds: number) {
    const token = randomToken();
    const code = await rpc<string>('create_party_room', { p_host: host.trim(), p_token: token, p_intensity: intensity, p_total: totalRounds });
    ids.set(code, { name: host.trim(), token });
    return code;
  },
  async join(codeRaw: string, name: string) {
    const code = normalizeCode(codeRaw);
    const prev = ids.get(code);
    const token = prev && prev.name.toLowerCase() === name.trim().toLowerCase() ? prev.token : randomToken();
    await rpc('join_party_room', { p_code: code, p_name: name.trim(), p_token: token });
    ids.set(code, { name: name.trim(), token });
    ping(code);
  },
  async leave(code) {
    try { await rpc('leave_party_room', auth(code)); ping(code); } finally { ids.clear(code); }
  },
  async start(code, rounds: PartyRound[]) { await rpc('start_party', { ...auth(code), p_rounds: rounds }); ping(code); },
  async vote(code, idx: number, choice: Choice) { await rpc('cast_party_vote', { ...auth(code), p_idx: idx, p_choice: choice }); ping(code); },
  async reveal(code, idx) { await rpc('reveal_party_round', { ...auth(code), p_idx: idx }); ping(code); },
  async next(code, fromIdx) { await rpc('next_party_round', { ...auth(code), p_from: fromIdx }); ping(code); },
  async skip(code, idx, round) { await rpc('skip_party_round', { ...auth(code), p_idx: idx, p_round: round }); ping(code); },
  async snapshot(code) { return (await rpc<LiveSnapshot | null>('party_snapshot', { p_code: normalizeCode(code) })) ?? null; },

  subscribe(code, onChange) {
    const c = normalizeCode(code);
    const entry = channelFor(c);
    entry.subs.add(onChange);
    return () => {
      entry.subs.delete(onChange);
      if (entry.subs.size === 0) { channels.delete(c); void db().removeChannel(entry.ch); }
    };
  },
};
