import type { Services } from './interfaces';
import { localQuestionService } from './local/localQuestionService';
import { localVoteService } from './local/localVoteService';
import { createSupabaseServices } from './supabase/supabaseServices';

function createServices(): Services {
  if (import.meta.env.VITE_BACKEND === 'supabase') {
    try { return createSupabaseServices(); } catch (e) { console.warn(e); }
  }
  return { questions: localQuestionService, votes: localVoteService };
}

export const services = createServices();
