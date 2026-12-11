# Arquitectura de POLAR

```
src/
  data/        Banco local de 600 preguntas (base + src/data/extra/*) + categorías
  services/    Capa de datos: interfaces.ts (contrato) · local/ (MVP) · supabase/ (esqueleto)
  lib/         Lógica pura: stats, salas (amigos), azar determinista, share, store (localStorage)
  hooks/       useGame (partida/votos/racha), useStore
  components/  UI reutilizable (OptionCard, QuestionCard, Burst, ProgressBar…)
  screens/     Home, Modes, Play, Summary, Ranking, Stats, Friends, Room, Admin
```

## Separación pedida
- **Preguntas** → `QuestionService`. **Votos** → `VoteService`. **Resultados/estadísticas** → `lib/stats.ts` (puro, testeable).
- La UI solo usa `services/index.ts`; cambiar `VITE_BACKEND=supabase` activa la implementación real cuando exista.

## Votos en el MVP
Los votos base son **simulados y deterministas** (semilla por ID; más polémica ⇒ reparto más parejo). Se suman tus votos reales
locales. Cada pregunta cuenta una sola vez por dispositivo. Reemplazar por votos globales reales = implementar `VoteService` con Supabase.

## Modo amigos sin backend
El código de sala (6 caracteres) es la semilla que elige las 10 preguntas → todos juegan lo mismo. Las respuestas se comparten como
enlace `#/friends/CODIGO?a=ABBABAABBA&n=Nombre` o código `CODIGO-ABBABAABBA`. Con Supabase: tablas `rooms` y `room_answers`.

## Hoja de ruta hacia Supabase
1. Usuarios: Supabase Auth (anónimo primero, registro opcional). 2. Preguntas: tabla `questions` + panel admin (hoy `#/admin` es de solo lectura).
3. Votos globales: RPC `cast_vote` + vista `question_tallies`. 4. Salas privadas. 5. Rankings: vista con polémica real.
Esquema en `supabase/schema.sql`.

## Modo Fiesta
Ver docs/PARTY_MODE.md (motor puro en src/lib/party/, listo para pasar a modo en vivo con Supabase Realtime).
