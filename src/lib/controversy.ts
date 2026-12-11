import type { Question, VoteTally } from '../types';

/** 0–100: cuanto más cerca del 50/50 y más nivel, más polémica. */
export function controversyScore(q: Question, t: VoteTally): number {
  const closeness = 100 - Math.abs(t.pctA - 50) * 2;
  return Math.round(closeness * 0.8 + q.level * 4);
}
