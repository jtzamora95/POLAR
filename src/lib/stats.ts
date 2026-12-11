import { CATEGORIES } from '../data/categories';
import type { AnswerRecord, CategoryId } from '../types';

export interface Profile { name: string; emoji: string; blurb: string }
export interface CategoryStat { id: CategoryId; total: number; agreePct: number }
export interface Stats {
  total: number;
  majority: number;
  minority: number;
  agreePct: number;
  minorityPct: number;
  /** % promedio de la población que NO eligió lo mismo que tú. */
  differentPct: number;
  byCategory: CategoryStat[];
  topAgree: CategoryStat | null;
  topDiverge: CategoryStat | null;
  profile: Profile;
  phrase: string | null;
}

export function profileFor(total: number, agreePct: number): Profile {
  if (total < 5) return { name: 'Calentando motores', emoji: '🔥', blurb: 'Responde al menos 5 dilemas para descubrir tu perfil.' };
  if (agreePct >= 75) return { name: 'El Termómetro Social', emoji: '🌡️', blurb: 'Casi siempre estás con la mayoría. Sabes leer a la gente.' };
  if (agreePct >= 60) return { name: 'El Equilibrista', emoji: '⚖️', blurb: 'Coincides con la multitud, pero con tus propias excepciones.' };
  if (agreePct >= 40) return { name: 'El Imprevisible', emoji: '🎲', blurb: 'Nadie sabe qué vas a elegir. Ni tú.' };
  return { name: 'El Cerebro Contracorriente', emoji: '🧲', blurb: 'Tus elecciones rara vez coinciden con las del resto.' };
}

export function computeStats(answers: Record<string, AnswerRecord>): Stats {
  const list = Object.values(answers);
  const total = list.length;
  const majority = list.filter((a) => a.majority).length;
  const minority = total - majority;
  const agreePct = total ? Math.round((majority * 100) / total) : 0;
  const minorityPct = total ? 100 - agreePct : 0;
  const differentPct = total
    ? Math.round(list.reduce((acc, a) => acc + (100 - a.pctChosen), 0) / total)
    : 0;

  const byCategory: CategoryStat[] = CATEGORIES.map((c) => {
    const items = list.filter((a) => a.category === c.id);
    const agree = items.filter((a) => a.majority).length;
    return { id: c.id, total: items.length, agreePct: items.length ? Math.round((agree * 100) / items.length) : 0 };
  }).filter((c) => c.total > 0);

  const pool = byCategory.filter((c) => c.total >= 2).length >= 2
    ? byCategory.filter((c) => c.total >= 2)
    : byCategory;
  const sorted = [...pool].sort((a, b) => b.agreePct - a.agreePct || b.total - a.total);
  const topAgree = sorted[0] ?? null;
  const topDiverge = sorted.length > 1 ? sorted[sorted.length - 1] : null;

  return {
    total, majority, minority, agreePct, minorityPct, differentPct,
    byCategory, topAgree, topDiverge,
    profile: profileFor(total, agreePct),
    phrase: total ? `Tu cerebro funciona distinto al ${differentPct}% de la población` : null,
  };
}
