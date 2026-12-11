import { QUESTIONS } from '../../data/questions';
import type { QuestionService } from '../interfaces';

export const localQuestionService: QuestionService = {
  getAll: async () => QUESTIONS,
};
