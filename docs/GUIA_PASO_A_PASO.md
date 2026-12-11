# POLAR en vivo — guía paso a paso (todo gratis, sin instalar nada)

Al final tendrás un link tipo `https://polar-xxxx.pages.dev` donde tú y tus amigos juegan **cada uno en su celular**, con sala y código.

**Tiempo:** ~40 minutos. **Costo:** $0. **No necesitas Node.js ni instalar nada** en tu PC del trabajo: todo se hace desde el navegador.

**Cuentas gratis que necesitas** (ninguna pide tarjeta):
1. GitHub — guarda el código.
2. Supabase — la base de datos y el tiempo real.
3. Cloudflare — publica la app en internet.

> Tip: haz los pasos 1 a 3 desde tu computador (pantalla grande) y el paso 6 con 2 o 3 celulares.

---

## Paso 1 · Crear el proyecto en Supabase (5 min)

1. Entra a **supabase.com** → *Start your project* → regístrate (puedes usar tu cuenta de GitHub).
2. **New project**:
   - **Name:** `polar`
   - **Database password:** crea una y guárdala (no la vas a usar en la app).
   - **Region:** *South America (São Paulo)* (la más cercana a Chile).
   - **Plan:** Free.
3. Espera 1 a 2 minutos a que diga que el proyecto está listo.

## Paso 2 · Crear las tablas y funciones (2 min)

1. En el menú izquierdo, abre **SQL Editor** → **New query**.
2. Abre el archivo **`supabase/party_live.sql`** de este proyecto (con el Bloc de notas sirve), **copia TODO** y pégalo en el editor.
3. Aprieta **Run**. Debe decir *Success. No rows returned*.
4. Puedes ejecutarlo otra vez sin problema (no duplica nada).

> Qué hace: crea las salas, jugadores y votos como tablas **privadas** y unas funciones que son la única puerta de entrada. Los votos de una ronda no se pueden ver hasta que se revela.

## Paso 3 · Copiar las 2 claves públicas (2 min)

1. Arriba en tu proyecto, aprieta el botón **Connect** (o ve a **Project Settings → API / API Keys**).
2. Copia estas dos cosas en un Bloc de notas:
   - **Project URL** → algo como `https://abcdefgh.supabase.co`
   - **Publishable key** → empieza con `sb_publishable_...`
     (si tu proyecto es antiguo, sirve la clave **anon public** que empieza con `eyJ...`)

⚠️ **Nunca** uses la clave **secret** ni **service_role**. Esas son privadas y no van en la app.

## Paso 4 · Subir el proyecto a GitHub (10 min)

1. **Descomprime** `polar-mvp.zip` en tu PC (clic derecho → Extraer todo). Te queda una carpeta con `package.json`, `src`, `docs`, etc.
2. Entra a **github.com** → botón **+** → **New repository**:
   - Name: `polar`
   - Private o Public (da igual)
   - **No** marques "Add a README".
   - **Create repository**.
3. En la página del repo nuevo, aprieta el link **uploading an existing file**.
4. Abre la carpeta descomprimida, **selecciona TODO lo que hay dentro** (Ctrl + A) y **arrástralo** a la ventana de GitHub. Son 80 archivos y GitHub permite hasta 100 por subida, así que caben todos juntos. Verifica que se vean las carpetas (`src/screens/...`) y no solo archivos sueltos.
5. Abajo: **Commit changes**.

Revisa que en el repo se vean `package.json`, `index.html`, `vite.config.ts` y las carpetas `src`, `supabase`, `docs`, `public`.

> Si al arrastrar las carpetas no se suben (algunos navegadores corporativos lo bloquean), súbelas por tandas: primero los archivos de la raíz, luego `src`, y así. En cada tanda arrastra la carpeta completa.

## Paso 5 · Publicar en Cloudflare Pages (10 min)

1. Entra a **dash.cloudflare.com** → regístrate.
2. Menú izquierdo: **Workers & Pages** → **Create application** → pestaña **Pages** → **Connect to Git**.
3. Conecta tu cuenta de GitHub y elige el repo `polar`. **Begin setup**.
4. Configura así:
   - **Framework preset:** *React (Vite)* (o *None*, y escribe lo de abajo a mano)
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
5. Abre **Environment variables** y agrega estas **3** (en *Production*, y si te deja también en *Preview*):

   | Nombre | Valor |
   |---|---|
   | `VITE_SUPABASE_URL` | tu Project URL del paso 3 |
   | `VITE_SUPABASE_ANON_KEY` | tu Publishable key del paso 3 |
   | `NODE_VERSION` | `20` |

6. **Save and Deploy**. Espera 1 a 3 minutos. Al terminar te da el link `https://polar-xxxx.pages.dev`.

> Si cambias las variables después, debes **volver a desplegar** (Deployments → los tres puntos → *Retry deployment*), porque se "graban" al construir la app.

## Paso 6 · Probar con 2 o 3 celulares (5 min)

1. En el celular 1 abre tu link → **Modos → 📲 Fiesta en vivo** (o `…/#/live`).
2. Pon tu nombre, elige intensidad y rondas → **Crear sala**. Verás un código de 5 letras.
3. Aprieta **💬 Invitar** y manda el link por WhatsApp a tus amigos. También pueden entrar escribiendo el código en **Tengo un código**.
4. Cuando estén todos en la sala, el anfitrión aprieta **🎉 Empezar fiesta**.
5. Cada uno vota en su celular. Cuando votan todos, se revela solo. Si alguien se quedó dormido, cualquiera puede apretar **Revelar ya**.

✅ **Señal de que quedó bien:** no sale el cartel amarillo "Modo demo" y los nombres de tus amigos aparecen en tu pantalla en pocos segundos.

---

## Qué esperar del plan gratis

| Cosa | Límite gratis | En la práctica |
|---|---|---|
| Conexiones en vivo a la vez | 200 | ~20 fiestas de 10 personas al mismo tiempo |
| Mensajes en vivo al mes | 2 millones | Una partida de 10 personas y 12 rondas usa ~1.500 → unas 1.300 partidas al mes |
| Base de datos | 500 MB | Sobra: cada partida pesa unos pocos KB y se borra sola al día siguiente |
| Cloudflare Pages | Ilimitado para sitios estáticos | Sin costo por visitas |

⚠️ **Pausa por inactividad:** Supabase **pausa los proyectos gratis que pasan 7 días sin actividad**. No se pierde nada, pero el juego no abre hasta que entres a supabase.com → tu proyecto → **Restore project**. Si lo juegan seguido, no pasa. Si lo vas a dejar tranquilo un tiempo, juega una partida corta cada semana.

## Seguridad (lo importante)
- La clave que va en la app es **pública por diseño**; lo que protege los datos son las reglas del SQL (tablas privadas + funciones).
- Los votos de la ronda actual **no se pueden leer** hasta que se revela, ni siquiera abriendo las herramientas del navegador.
- No se guardan datos personales: solo el nombre que cada uno escribe. Las salas se borran solas a las 24 h.
- «Sin filtro» pide confirmar que todos son mayores de 18, y existe «Cambiar dilema» (3 por partida).

## Si algo falla

| Síntoma | Causa probable | Solución |
|---|---|---|
| Sale el cartel amarillo **"Modo demo"** | Faltan las variables o no se redesplegó | Revisa el paso 5.5 y haz *Retry deployment* |
| "Sin conexión con el servidor" | URL mal copiada, o proyecto pausado | Revisa `VITE_SUPABASE_URL` (sin `/` al final) y que el proyecto esté activo en Supabase |
| "Algo falló" al crear la sala | No se ejecutó el SQL | Repite el paso 2 |
| "No encontré esa sala" | Código mal escrito o sala de más de 24 h | Crea una nueva |
| "Ese nombre ya está en la sala" | Otro jugador usa ese nombre | Usa otro (o el mismo celular que entró antes) |
| "La partida ya empezó" | Se intentó entrar con la partida en curso | Esperen a la siguiente sala |
| Pantalla se actualiza lenta | El aviso en vivo falló | Sigue funcionando: la app relee cada ~3 s |
| El build falla en Cloudflare | Falta `NODE_VERSION` | Agrégala con valor `20` y reintenta |

Para depurar: en Supabase → **Table Editor** puedes ver las filas de `party_rooms` y `party_players` (tú sí puedes verlas como dueño del proyecto).

## Cómo actualizar la app después
- Cada vez que cambies un archivo en GitHub (✏️ editar en la web, o subir uno nuevo), Cloudflare **vuelve a publicar solo** en ~2 minutos.
- Para seguir desarrollando con Claude Code, clona el repo y lee `CLAUDE.md`.

## Ideas para la siguiente etapa
- Vista previa bonita al compartir el link por WhatsApp (Cloudflare Pages Functions).
- Temporizador por ronda y botón para expulsar jugadores.
- Votos globales reales de los dilemas normales (el resto del juego aún usa datos locales).
- Dominio propio (por ejemplo `polar.cl`) conectado a Cloudflare.
