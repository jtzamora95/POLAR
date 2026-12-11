/**
 * ESQUELETO para el backend Supabase (aún no implementado).
 * Pasos sugeridos (ver docs/ARCHITECTURE.md y supabase/schema.sql):
 *  1. npm i @supabase/supabase-js
 *  2. createClient(VITE_SUPABASE_URL, VITE_SUPABASE_ANON_KEY)  ← solo clave pública (anon)
 *  3. Implementar QuestionService con `select * from questions where active`
 *  4. Implementar VoteService con la vista `question_tallies` y un RPC `cast_vote`
 *  5. Salas: tablas rooms / room_members / room_answers con RLS
 * No incluyas jamás la service_role key en el frontend.
 */
import type { Services } from '../interfaces';

export function createSupabaseServices(): Services {
  throw new Error('Backend Supabase aún no implementado. Usa VITE_BACKEND=local.');
}
