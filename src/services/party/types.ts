import type { Choice, PartyRound } from '../../lib/party/engine';
import type { Intensity } from '../../lib/party/templates';

export type LivePhase = 'lobby' | 'voting' | 'reveal' | 'end';

/** Foto completa de una sala (lo que devuelve `party_snapshot`). Los votos solo incluyen rondas ya reveladas. */
export interface LiveSnapshot {
  code: string;
  host: string;
  intensity: Intensity;
  totalRounds: number;
  currentRound: number;
  phase: LivePhase;
  rounds: PartyRound[];
  skipsLeft: number;
  players: { name: string; votedIdx: number }[];
  votes: Record<string, Record<string, Choice>>;
}

export type LiveErrorCode =
  | 'room_not_found' | 'name_taken' | 'already_started' | 'room_full' | 'bad_name' | 'bad_player'
  | 'not_host' | 'need_players' | 'stale_round' | 'network' | 'unknown';

export class LiveError extends Error {
  constructor(public code: LiveErrorCode) { super(code); }
}

export const LIVE_ERRORS: Record<LiveErrorCode, string> = {
  room_not_found: 'No encontré esa sala. Revisa el código (o ya expiró).',
  name_taken: 'Ese nombre ya está en la sala. Usa otro.',
  already_started: 'La partida ya empezó; no se puede entrar a mitad.',
  room_full: 'La sala está llena (máximo 12).',
  bad_name: 'El nombre debe tener entre 1 y 14 letras.',
  bad_player: 'No te reconozco en esta sala. Entra de nuevo con tu nombre.',
  not_host: 'Solo el anfitrión puede hacer eso.',
  need_players: 'Faltan jugadores (mínimo 2).',
  stale_round: 'Esa ronda ya pasó.',
  network: 'Sin conexión con el servidor. Reintentando…',
  unknown: 'Algo falló. Intenta de nuevo.',
};

export interface PartyService {
  /** 'supabase' = entre celulares; 'local' = demo entre pestañas del mismo navegador. */
  kind: 'supabase' | 'local';
  /** Identidad guardada en este dispositivo para esa sala (null si no ha entrado). */
  me(code: string): { name: string } | null;
  create(host: string, intensity: Intensity, totalRounds: number): Promise<string>;
  join(code: string, name: string): Promise<void>;
  leave(code: string): Promise<void>;
  /** Solo anfitrión: fija las rondas (armadas con el motor) y arranca. */
  start(code: string, rounds: PartyRound[]): Promise<void>;
  vote(code: string, idx: number, choice: Choice): Promise<void>;
  reveal(code: string, idx: number): Promise<void>;
  next(code: string, fromIdx: number): Promise<void>;
  skip(code: string, idx: number, round: PartyRound): Promise<void>;
  snapshot(code: string): Promise<LiveSnapshot | null>;
  /** Avisa cuando algo cambió (para volver a pedir el snapshot). Devuelve la función para cancelar. */
  subscribe(code: string, onChange: () => void): () => void;
}

export const normalizeCode = (c: string) => c.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 5);

export function randomToken(): string {
  const b = new Uint8Array(16);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) crypto.getRandomValues(b);
  else for (let i = 0; i < b.length; i++) b[i] = Math.floor(Math.random() * 256);
  return Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
}

/** Guarda {name, token} por sala. */
export function identityStore(storage: () => Storage | null) {
  const key = (code: string) => `polar:live:me:${code}`;
  return {
    get(code: string): { name: string; token: string } | null {
      try { const raw = storage()?.getItem(key(code)); return raw ? JSON.parse(raw) : null; } catch { return null; }
    },
    set(code: string, v: { name: string; token: string }) { try { storage()?.setItem(key(code), JSON.stringify(v)); } catch { /* sin storage */ } },
    clear(code: string) { try { storage()?.removeItem(key(code)); } catch { /* */ } },
  };
}
