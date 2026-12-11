/**
 * Modo amigos sin backend: el código de sala determina (con una semilla) las 10 preguntas,
 * así todos los participantes juegan lo mismo. Los resultados se comparten como enlace.
 * Con Supabase, esto se reemplazará por salas reales (ver supabase/schema.sql).
 */
import type { Question } from '../types';
import { seededShuffle } from './rng';

const ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export const ROOM_SIZE = 10;

export function newRoomCode(): string {
  let c = '';
  for (let i = 0; i < 6; i++) c += ALPHABET[Math.floor(Math.random() * ALPHABET.length)];
  return c;
}
export const normalizeCode = (s: string) => s.toUpperCase().replace(/[^A-Z0-9]/g, '');
export const isValidCode = (c: string) => /^[A-HJ-NP-Z2-9]{6}$/.test(c);

export function roomQuestionIds(code: string, questions: Question[]): string[] {
  const ids = questions.map((q) => q.id).sort();
  return seededShuffle(ids, `room:${code}`).slice(0, ROOM_SIZE);
}

export interface ParsedShare { code?: string; answers?: string; name?: string }

/** Acepta un enlace completo, "CODIGO-ABBABAABBA" o solo el código. */
export function parseShare(input: string): ParsedShare {
  const text = input.trim();
  const link = text.match(/friends\/([A-Za-z0-9]{6})/);
  if (link) {
    const a = text.match(/[?&]a=([ABab-]{10})/);
    const n = text.match(/[?&]n=([^&#\s]*)/);
    return {
      code: link[1].toUpperCase(),
      answers: a ? a[1].toUpperCase() : undefined,
      name: n ? safeDecode(n[1]) : undefined,
    };
  }
  const short = text.match(/^([A-Za-z0-9]{6})[-\s.:]([ABab-]{10})$/);
  if (short) return { code: short[1].toUpperCase(), answers: short[2].toUpperCase() };
  const code = normalizeCode(text);
  return isValidCode(code) ? { code } : {};
}
const safeDecode = (s: string) => { try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch { return s; } };

export interface CompareRow { questionId: string; mine: string; theirs: string; same: boolean }
export interface CompareResult { rows: CompareRow[]; same: number; total: number; pct: number }

export function compareAnswers(mine: string, theirs: string, ids: string[]): CompareResult {
  const rows: CompareRow[] = ids.map((questionId, i) => ({
    questionId, mine: mine[i] ?? '-', theirs: theirs[i] ?? '-',
    same: mine[i] !== '-' && mine[i] === theirs[i],
  }));
  const both = rows.filter((r) => r.mine !== '-' && r.theirs !== '-');
  const same = both.filter((r) => r.same).length;
  return { rows, same, total: both.length, pct: both.length ? Math.round((same * 100) / both.length) : 0 };
}
