# Modo Fiesta

## 1) Un solo celular (`/party`)
Se pasa el celular: `setup` → `handoff` → `vote` (secreto) → `reveal` → `end` (premios). No necesita servidor.

## 2) En vivo, cada uno en su celular (`/live`)
Implementado con **Supabase (plan gratis)**. Si no hay variables de entorno, funciona un **modo demo** entre pestañas del mismo navegador.

### Piezas
| Archivo | Qué hace |
|---|---|
| `supabase/party_live.sql` | Tablas privadas + funciones RPC (crear, unirse, empezar, votar, revelar, siguiente, cambiar dilema, snapshot). |
| `src/services/party/types.ts` | Contrato `PartyService`, errores, identidad por sala. |
| `src/services/party/supabaseParty.ts` | Cliente real: RPC + canal Broadcast `party:CODIGO` (solo "ping"). |
| `src/services/party/localParty.ts` | Demo sin servidor (localStorage). Mismas reglas que el SQL. |
| `src/hooks/useLiveRoom.ts` | Mantiene el estado de la sala: avisos en vivo + relectura cada 3,5 s de respaldo. |
| `src/screens/Live.tsx` | Crear/unirse, lobby, voto, espera, revelado y premios. |
| `src/lib/party/engine.ts` | Motor puro (rondas, conteo, premios) compartido con el modo de un celular. |

### Flujo
1. Anfitrión: `create_party_room` → código de 5 letras. Los demás entran con `join_party_room` (link `#/live?c=CODIGO` o código).
2. Anfitrión: `start_party` con las rondas armadas por `buildRounds` (ya con la lista final de jugadores).
3. Cada jugador: `cast_party_vote` (secreto, definitivo). Cuando votan todos, la sala pasa sola a `reveal`.
4. Cualquiera puede `reveal_party_round` (si alguien se fue) o `next_party_round` (idempotente). El anfitrión tiene el botón principal.
5. `party_snapshot` devuelve sala + jugadores + votos **solo de rondas reveladas**. Al final, `computeAwards`.

### Seguridad
- Las tablas tienen RLS activado **sin políticas** y sin permisos para `anon`: nadie lee ni escribe directo.
- Cada jugador tiene un token aleatorio guardado en su dispositivo (tabla `party_secrets`, nunca se devuelve).
- Los votos de la ronda en curso no se pueden leer hasta revelar (verificado con pruebas SQL).
- Solo se usa la clave pública (publishable/anon). Nunca pongas la `service_role`/secret en el frontend.
- Las salas se borran solas pasado 1 día.

### Límites del plan gratis (Supabase)
200 conexiones Realtime simultáneas, 100 mensajes/s, 2 M mensajes/mes, 500 MB de base de datos. El proyecto se **pausa tras 7 días sin actividad** (se reactiva con un clic).

### Ideas siguientes
Temporizador por ronda, expulsar jugador, dilemas escritos por el grupo, "revancha" con la misma sala, preview de WhatsApp con Cloudflare Pages Functions.
