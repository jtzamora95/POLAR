/**
 * Persistencia local (localStorage) con un store mínimo compatible con useSyncExternalStore.
 * Si localStorage no está disponible, funciona en memoria.
 */
import type { AnswerRecord, Choice } from '../types';

export interface FriendResult { name: string; answers: string; importedAt: number }
export interface RoomEntry {
  code: string;
  hostName: string;
  createdAt: number;
  /** 10 caracteres: 'A' | 'B' | '-' (sin responder). */
  answers: string;
  comparisons: FriendResult[];
}

export interface StoreState {
  version: 1;
  answers: Record<string, AnswerRecord>;
  /** Votos de este dispositivo que se suman a la base simulada. */
  localVotes: Record<string, { a: number; b: number }>;
  streak: { count: number; best: number; lastDay: string | null };
  daily: Record<string, Choice>;
  rooms: Record<string, RoomEntry>;
  playerName: string;
  sessionsPlayed: number;
  /** Últimos jugadores del Modo Fiesta (comodidad al repetir). */
  partyPlayers: string[];
}

const KEY = 'polar:v1';
const memory: { raw?: string } = {};

export const emptyState = (): StoreState => ({
  version: 1,
  answers: {},
  localVotes: {},
  streak: { count: 0, best: 0, lastDay: null },
  daily: {},
  rooms: {},
  playerName: '',
  sessionsPlayed: 0,
  partyPlayers: [],
});

function load(): StoreState {
  try {
    const raw = localStorage.getItem(KEY) ?? memory.raw;
    if (!raw) return emptyState();
    const parsed = JSON.parse(raw) as StoreState;
    return parsed?.version === 1 ? { ...emptyState(), ...parsed } : emptyState();
  } catch {
    return emptyState();
  }
}

let state: StoreState = load();
const listeners = new Set<() => void>();

function persist() {
  const raw = JSON.stringify(state);
  memory.raw = raw;
  try { localStorage.setItem(KEY, raw); } catch { /* modo memoria */ }
}

export const store = {
  get: () => state,
  set(updater: (s: StoreState) => StoreState) {
    state = updater(state);
    persist();
    listeners.forEach((l) => l());
  },
  reset() {
    state = emptyState();
    persist();
    listeners.forEach((l) => l());
  },
  subscribe(l: () => void) {
    listeners.add(l);
    return () => { listeners.delete(l); };
  },
};
