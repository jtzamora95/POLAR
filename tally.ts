import type { VoteTally } from '../types';
export function makeTally(questionId: string, votesA: number, votesB: number): VoteTally {
  const total = votesA + votesB;
  const pctA = total === 0 ? 50 : Math.round((votesA * 100) / total);
  return { questionId, votesA, votesB, total, pctA, pctB: 100 - pctA };
}
