import { localParty } from './localParty';
import { supabaseConfigured, supabaseParty } from './supabaseParty';
import type { PartyService } from './types';

/** Si hay URL + anon key de Supabase en las variables de entorno → en vivo entre celulares. Si no → demo local. */
export const partyService: PartyService = supabaseConfigured ? supabaseParty : localParty;
export * from './types';
