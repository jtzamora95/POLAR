/**
 * Contratos de la capa de datos. La UI solo conoce estas interfaces:
 * hoy se implementan en local (datos embebidos + localStorage) y mañana con Supabase.
 */
import type { Choice, Question, VoteTally } from '../types';

export interface QuestionService {
  getAll(): Promise<Question[]>;
}

export interface VoteService {
  getTallies(): Promise<Record<string, VoteTally>>;
  /** Registra un voto y devuelve el recuento actualizado. */
  castVote(questionId: string, choice: Choice): Promise<VoteTally>;
}

export interface Services {
  questions: QuestionService;
  votes: VoteService;
}
