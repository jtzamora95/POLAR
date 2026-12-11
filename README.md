# POLAR — ¿Qué prefieres?

Juego social de dilemas polémicos. Eliges entre dos alternativas, ves qué porcentaje de la comunidad piensa como tú y compartes el resultado.
Sin registro, 600 preguntas originales (60 por categoría), 4 modos (Clásico, Sin filtro, Temático, Amigos), pregunta del día, racha, ranking, estadísticas
persistentes e imagen compartible para stories.

## Ejecutar localmente
Requiere Node 18+.
```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # genera dist/
```
> ¿Sin permisos para instalar Node (PC corporativo)? Sube el repo a GitHub y usa Cloudflare Pages (abajo) o GitHub Codespaces: compilan en la nube.

## Subir a GitHub
```bash
git init && git add . && git commit -m "POLAR MVP"
git branch -M main
git remote add origin https://github.com/TU_USUARIO/polar.git
git push -u origin main
```
(o crea el repo vacío en github.com y arrastra los archivos con «Add file → Upload files»).

## Desplegar en Cloudflare Pages
1. Cloudflare → Workers & Pages → Create → Pages → Connect to Git → elige el repo.
2. Framework preset: **Vite** (o manual). Build command: `npm run build`. Output directory: `dist`. Node 18+ (variable `NODE_VERSION=20` si hace falta).
3. Deploy. Cada `git push` a `main` redespliega. El routing usa hash (`#/…`), no necesita reglas extra.
4. Variables de entorno: `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` para el Modo Fiesta en vivo (solo claves públicas; ver guía). Nunca pongas secretos.

## Modo Fiesta en vivo (Supabase, gratis)
Cada jugador en su celular, con sala y código. **Guía completa paso a paso: [`docs/GUIA_PASO_A_PASO.md`](docs/GUIA_PASO_A_PASO.md).**
Resumen: crea un proyecto en Supabase → ejecuta `supabase/party_live.sql` → copia la URL y la clave pública a `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` (en Cloudflare Pages o en `.env`). Sin esas variables la app usa un modo demo local. Detalles técnicos en `docs/PARTY_MODE.md`.

## Siguientes pasos
Ver `docs/ARCHITECTURE.md` y `supabase/schema.sql` (usuarios, votos globales reales, salas privadas, rankings, panel admin).
