import { QUESTIONS } from '../../data/questions';
import { hashString, mulberry32 } from '../../lib/rng';
import { store } from '../../lib/store';
import { makeTally } from '../../lib/tally';
import type { Question, VoteTally } from '../../types';
import type { VoteService } from '../interfaces';

/**
 * Votos base SIMULADOS y deterministas por pregunta (para que la comunidad "ya exista").
 * Más nivel de polémica → reparto más parejo. Se suman los votos reales de este dispositivo.
 * Con Supabase, los votos globales reales vendrán de la tabla `votes`.
 */
const MAX_DEVIATION = [34, 28, 20, 13, 7];

function baseVotes(q: Question): { a: number; b: number } {
  const rnd = mulberry32(hashString(`polar-votes:${q.id}`));
  const pctA = 50 + (rnd() * 2 - 1) * MAX_DEVIATION[q.level - 1];
  const total = Math.round(900 + rnd() * rnd() * 14000 + q.level * 400);
  const a = Math.round((total * pctA) / 100);
  return { a, b: total - a };
}

function tallyFor(q: Question): VoteTally {
  const base = baseVotes(q);
  const local = store.get().localVotes[q.id] ?? { a: 0, b: 0 };
  return makeTally(q.id, base.a + local.a, base.b + local.b);
}

export const localVoteService: VoteService = {
  async getTallies() {
    return Object.fromEntries(QUESTIONS.map((q) => [q.id, tallyFor(q)]));
  },
  async castVote(questionId, choice) {
    store.set((s) => {
      const cur = s.localVotes[questionId] ?? { a: 0, b: 0 };
      return {
        ...s,
        localVotes: {
          ...s.localVotes,
          [questionId]: { a: cur.a + (choice === 'A' ? 1 : 0), b: cur.b + (choice === 'B' ? 1 : 0) },
        },
      };
    });
    return tallyFor(QUESTIONS.find((q) => q.id === questionId)!);
  },
};
