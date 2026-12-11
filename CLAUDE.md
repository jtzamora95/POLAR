# POLAR — guía para Claude Code
App web mobile-first (React + TS + Vite + Tailwind 3). Ver README.md y docs/ARCHITECTURE.md.
- `npm run dev` · `npm run build` (dist/ para Cloudflare Pages) · `npm run build:single` (HTML único).
- Routing por hash (`#/play?mode=classic`) → no requiere reglas SPA en Cloudflare.
- Lógica en `src/hooks/useGame.tsx`, datos en `src/services/*`, estado persistente en `src/lib/store.ts`.
- Nunca poner secretos en el frontend (solo claves públicas anon en `.env`).
- Contenido: provocador pero no discriminatorio; sexo sin contenido explícito.
Pendientes: Supabase (auth, votos reales, salas), CRUD admin, más preguntas, tests de lib/.
- Modo Fiesta: lógica pura en `src/lib/party/engine.ts`; plantillas en `templates.ts`. Ver docs/PARTY_MODE.md.
- Modo Fiesta EN VIVO: `src/screens/Live.tsx` + `src/services/party/*` (Supabase vía RPC, demo local sin env) + `supabase/party_live.sql`. Si cambias el SQL, mantén `localParty.ts` con las mismas reglas. Guía: docs/GUIA_PASO_A_PASO.md.
- Contenido «Sin filtro»: humor sucio/humillante entre adultos (+18 confirmado), sin descripciones sexuales gráficas ni ataques a grupos protegidos.
