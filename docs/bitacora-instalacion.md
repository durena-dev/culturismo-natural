# Bitácora de configuración del entorno (P0 a P6)

Registro de lo que se hizo para dejar listo el repositorio nuevo de **Culturismo Natural**, en el orden real en que ocurrió, con los problemas que aparecieron y cómo se resolvieron. Corresponde a los pasos **P0** (entorno operativo), **P1** (repo nuevo y estructura base), **P2** (base de datos del Módulo A con Prisma, sección 11), **P3** (autenticación y control de acceso con Clerk, sección 12), **P4** (captación y registro por invitación, sección 13), **P5** (profesionales y asignaciones, sección 14) y **P6** (suscripción con Stripe, sección 15) de `docs/plan-desarrollo.md`.

Máquina de trabajo: Windows, PowerShell, Visual Studio Code. Ruta del proyecto: `C:\Proyectos\culturismo-natural`.

## Estado al cierre

| Pieza | Estado | Cómo se comprobó |
| --- | --- | --- |
| Git, Node, pnpm, Docker | Instalados | Versiones respondidas en la terminal |
| Repo nuevo en GitHub (`main`) | Listo | `git push` correcto |
| Workspace pnpm (raíz, `apps/api`, `apps/web`) | Listo | `pnpm install` con "3 workspace projects" |
| API Express + TypeScript con `/health` | Listo | Respuesta `{"status":"ok",...}` en el navegador |
| PostgreSQL 16 en Docker | Listo | `select version()` respondió PostgreSQL 16.15 |
| Web Next.js + Tailwind | Listo | Página de bienvenida de Next.js en `localhost:3000`; `lint` sin errores |
| `.env.example` y `.env` fuera de Git | Listo | `git status` no muestra `.env` |
| Arranque conjunto con `pnpm db:up` y `pnpm dev` | Listo | Web "Ready" en el puerto 3000 y API escuchando en el 4000, a la vez, desde la raíz |
| Prisma 6 y migración 1 del Módulo A (P2) | Listo | `prisma migrate dev` aplicó `init_modulo_a`; `pnpm db:test` con 27 casos correctos |
| Clerk en web y API, paneles por rol (P3) | Listo | Pruebas manuales de la sección 12.6: sin sesión, sin perfil, rol correcto y rol equivocado |
| Captación, solicitudes e invitación (P4) | Listo | Pruebas manuales de la sección 13.6, con una cuenta nueva de correo temporal |
| Profesionales y asignaciones (P5) | Listo | Pruebas manuales de la sección 14.5, con cuentas `+clerk_test` |
| Suscripción con Stripe (P6) | Listo | Pruebas de la sección 15.7: pago con tarjeta de prueba, firma falsa rechazada, cancelación y nueva suscripción |
| Base de datos de los módulos B, C y D (27 tablas) | Listo | Migraciones 2 a 4 aplicadas; `pnpm db:test` con A, B, C y D todo OK (sección 17) |
| Perfil del cliente y "Mis clientes" (P8) | Listo | Perfil de Laura guardado (165,00 cm y 62,50 kg); migración 5 aplicada; `pnpm db:test` 88/88 OK (sección 18) |
| Plan de entrenamiento (P9) | Listo | 17 casos contra la API; el coach arma y reemplaza planes y el cliente los ve, probado en el navegador con las cuentas de prueba (sección 19) |
| De P10 a P17 (28 RF) | Listo | Pruebas contra la API y en el navegador de las secciones 20 a 28 |
| Pruebas y cierre (P18) | Listo | `pnpm dev:check-access` con 246 comprobaciones, respaldo restaurado, clon limpio y pantallas de 360 a 1920 px (sección 29); `docs/pruebas-aceptacion.md` |
| Prueba en equipo limpio (RNF-11) | Listo en otra carpeta | Clon desde GitHub en una carpeta temporal: instalación, tipos, lint y compilación sin errores en 39 s (sección 29.4). Falta que otra persona lo haga en su equipo |
| `packages/shared` | Pendiente | Carpeta creada pero vacía; se llena cuando haya código compartido |

## 1. Verificación de herramientas (P0)

Versiones encontradas al empezar:

| Herramienta | Resultado |
| --- | --- |
| Git | 2.51.0.windows.1 |
| Node.js | v24.21.0 |
| Docker | 29.8.0 |
| pnpm | No estaba instalado |

Se instaló pnpm con npm:

```
npm install -g pnpm
pnpm --version
```

Quedó pnpm 12.11.2. Durante la instalación npm mostró un aviso sobre `allowScripts` de pnpm. No impidió que pnpm funcionara. No se actualizó npm.

## 2. Carpeta, Git y primer commit

```
mkdir C:\Proyectos\culturismo-natural
cd C:\Proyectos\culturismo-natural
git init -b main
```

**Identidad de Git.** La configuración global de Git de la máquina pertenecía a otra persona. Para que los commits salgan a nombre de quien programa, se configuró la identidad **local** del repo (sin `--global`):

```
git config user.name "Nombre Apellido"
git config user.email "correo-de-github@ejemplo.com"
git log -1 --format="%an <%ae>"
```

El último comando muestra el autor del último commit y sirve para comprobarlo.

Se descomprimió `claude-docs.zip` en la carpeta, que dejó `CLAUDE.md` y `docs/` (cuatro archivos `.md`) directamente en la raíz.

Se creó `.gitignore` en la raíz con esto:

```
# Dependencias
node_modules/
.pnpm-store/

# Secretos: nunca se suben (RNF-03)
.env
.env.*
!.env.example

# Compilados
.next/
dist/
build/
*.tsbuildinfo

# Logs y pruebas
*.log
coverage/

# Sistema operativo
.DS_Store
Thumbs.db
```

La línea `!.env.example` es una excepción: la plantilla sí se sube, el `.env` real no.

Primer commit:

```
git add .
git commit -m "chore: estructura inicial y documentación del proyecto"
```

## 3. Repositorio en GitHub

1. En github.com, **New repository**, nombre `culturismo-natural`, privado.
2. Sin marcar README, `.gitignore` ni licencia (ya existen localmente y chocarían con el primer `push`).
3. Conectar y subir:

```
git remote add origin https://github.com/USUARIO/culturismo-natural.git
git push -u origin main
```

`-u` deja enlazada la rama `main` local con la remota.

## 4. Workspace de pnpm

```
mkdir apps\api, apps\web, packages\shared
```

`pnpm-workspace.yaml` en la raíz:

```
packages:
  - "apps/*"
  - "packages/*"
```

`package.json` en la raíz (la versión final, con los atajos, está en la sección 8):

```
{
  "name": "culturismo-natural",
  "version": "0.1.0",
  "private": true
}
```

Comprobación: `pnpm install` respondió `Already up to date` y `pnpm -r exec echo hola` respondió `No projects matched`, que es lo esperado mientras no había proyectos dentro de `apps` ni `packages`.

Commit: `chore: configurar workspace pnpm`.

## 5. API (`apps/api`)

`apps/api/package.json` inicial:

```
{
  "name": "@culturismo/api",
  "version": "0.1.0",
  "private": true
}
```

Dependencias (versiones fijadas según `docs/plan-desarrollo.md`):

```
cd apps\api
pnpm add express@5.2.1
pnpm add -D "typescript@~5.9.0" tsx @types/express @types/node
cd ..\..
```

Versiones que quedaron instaladas: Express 5.2.1, TypeScript 5.9.3, tsx 4.23.15, `@types/express` 5.0.6, `@types/node` 26.6.5.

`apps/api/tsconfig.json`:

```
{
  "compilerOptions": {
    "target": "ES2022",
    "module": "Node16",
    "moduleResolution": "Node16",
    "outDir": "dist",
    "rootDir": "src",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true
  },
  "include": ["src"]
}
```

`apps/api/src/index.ts`:

```ts
import express from "express";

const app = express();
const port = Number(process.env.PORT ?? 4000);

app.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.listen(port, () => {
  console.log(`API escuchando en http://localhost:${port}`);
});
```

Scripts agregados a `apps/api/package.json`:

```
"scripts": {
  "dev": "tsx watch src/index.ts",
  "build": "tsc",
  "start": "node dist/index.js",
  "typecheck": "tsc --noEmit"
}
```

Pruebas: `pnpm --filter @culturismo/api typecheck` sin errores y, con `pnpm --filter @culturismo/api dev`, la dirección `http://localhost:4000/health` devolvió `{"status":"ok","timestamp":"..."}`. La raíz `http://localhost:4000/` responde `Cannot GET /` porque no se definió esa ruta; es normal.

Commit: `feat(api): agregar ruta /health`.

El puerto 4000 es una propuesta de esta etapa (los requerimientos no fijan puertos) y se cambia con la variable `PORT`.

## 6. Base de datos PostgreSQL con Docker

Archivos en la raíz.

`.env.example` (plantilla que se sube a Git, sin secretos reales):

```
# Base de datos (contenedor Docker)
POSTGRES_USER=culturismo
POSTGRES_PASSWORD=cambiar_esta_clave
POSTGRES_DB=culturismo
DATABASE_URL=postgresql://culturismo:cambiar_esta_clave@localhost:5433/culturismo

# API
PORT=4000
```

`.env` (valores reales, solo en la máquina de cada persona):

```
Copy-Item .env.example .env
```

y se cambia `cambiar_esta_clave` por una clave propia en las dos líneas donde aparece.

`docker-compose.yml`:

```
services:
  db:
    image: postgres:16
    container_name: culturismo_db
    restart: unless-stopped
    environment:
      POSTGRES_USER: ${POSTGRES_USER}
      POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
      POSTGRES_DB: ${POSTGRES_DB}
    ports:
      - "5433:5432"
    volumes:
      - db_data:/var/lib/postgresql/data

volumes:
  db_data:
```

Levantar y comprobar:

```
docker compose up -d
docker ps
docker exec culturismo_db psql -U culturismo -d culturismo -c "select version();"
```

Resultado: `PostgreSQL 16.15 (Debian ...)`.

Commit: `feat: agregar base de datos PostgreSQL con Docker y .env.example`.

## 7. Web (`apps/web`)

```
pnpm dlx create-next-app@16.1.6 apps/web --ts --tailwind --eslint --app --src-dir --import-alias "@/*" --use-pnpm
```

Respuestas del asistente: React Compiler = **No** (opción por defecto).

Versiones resultantes según el `package.json` generado: Next.js 16.1.6, React 19.2.3, Tailwind CSS 4 (`^4`), ESLint 9.

Ajustes necesarios después de crearla (ver problema 4 de la sección 9):

1. Borrar `apps/web/pnpm-workspace.yaml`, `apps/web/pnpm-lock.yaml` y `apps/web/node_modules`.
2. Cambiar el nombre del paquete en `apps/web/package.json` de `"web"` a `"@culturismo/web"`.
3. Reinstalar desde la raíz con `pnpm install`.

Pruebas: `pnpm --filter @culturismo/web lint` sin errores y, con `pnpm --filter @culturismo/web dev`, la página de bienvenida de Next.js en `http://localhost:3000`.

Commit: `feat(web): crear app Next.js con Tailwind`.

## 8. Atajos y README

Versión final del `package.json` de la raíz:

```
{
  "name": "culturismo-natural",
  "version": "0.1.0",
  "private": true,
  "description": "Plataforma web de asesoría personalizada en entrenamiento y nutrición",
  "scripts": {
    "dev": "pnpm -r --parallel dev",
    "db:up": "docker compose up -d",
    "db:down": "docker compose down"
  }
}
```

`pnpm dev` ejecuta a la vez el script `dev` de la API y de la web. Se agregó también un `README.md` en la raíz con los pasos de arranque. El `apps/web/README.md` que generó Next.js se dejó tal cual.

## 9. Problemas encontrados y cómo se resolvieron

| # | Problema | Causa | Solución |
| --- | --- | --- | --- |
| 1 | `pnpm` no reconocido | No estaba instalado | `npm install -g pnpm` |
| 2 | Commits con otra identidad | La configuración global de Git era de otra persona | `git config user.name` y `user.email` **sin** `--global`, y comprobar con `git log -1 --format="%an <%ae>"` |
| 3 | `ERR_PNPM_IGNORED_BUILDS` (esbuild, luego sharp y unrs-resolver) | pnpm 12 bloquea por defecto los scripts de instalación de los paquetes | `pnpm approve-builds`, que registra la decisión en `allowBuilds` de `pnpm-workspace.yaml` |
| 4 | `apps/web` creó su propio `pnpm-lock.yaml`, `pnpm-workspace.yaml` y `node_modules` | `create-next-app` instala como proyecto independiente | Borrar esos tres elementos, renombrar el paquete y ejecutar `pnpm install` desde la raíz |
| 5 | `culturismo_db` no arrancaba (puerto) | El puerto 5432 estaba ocupado por otro contenedor de PostgreSQL de un laboratorio | Mapear `5433:5432` en `docker-compose.yml` y usar `:5433` en `DATABASE_URL` |
| 6 | Contenedor en `Restarting`; registro: "superuser password is not specified" | Compose recibió `POSTGRES_PASSWORD` vacío porque el `.env` estaba mal armado (el contenido estaba en el `.env.example`) | Rehacer el `.env` con los valores reales y volver a `docker compose down` y `up -d` |
| 7 | `package.json` de la raíz con JSON inválido | Quedó una llave de cierre antes del bloque `scripts` y faltaba una coma | Reemplazar el archivo por la versión correcta de la sección 8 |
| 8 | `Cannot GET /` en `localhost:4000` | No existe ruta para `/` | Probar `http://localhost:4000/health` |
| 9 | Avisos `LF will be replaced by CRLF` al hacer `git add` | Git en Windows convierte saltos de línea | Son informativos; no requieren acción |

Dos decisiones que quedaron registradas:

- En `pnpm-workspace.yaml`, `esbuild` y `sharp` están en `true`; `unrs-resolver` quedó en `false` y ESLint pasa sin errores. Si algún día falla por ese paquete, se cambia a `true`.
- Si se cambia `POSTGRES_PASSWORD` después de la primera vez, PostgreSQL conserva la clave anterior, porque la guarda dentro del volumen `db_data`. Para empezar de cero se usa `docker compose down -v`, que **borra los datos**.

## 10. Siguientes pasos

- Al detener `pnpm dev` con `Ctrl + C`, Windows pregunta "¿Desea terminar el trabajo por lotes (S/N)?" y la API muestra `Failed`. Es el comportamiento normal de la terminal al interrumpir; se responde `S`.
- Probar la guía `docs/guia-instalacion.md` en una carpeta limpia o con otra persona (validación de RNF-11).
- Dar acceso al repositorio al resto del grupo en GitHub (Settings, Collaborators).
- ~~Aprobar las decisiones abiertas de `docs/modelo-datos.md` para comenzar el P2~~. Hecho; P2 a P6 y la navegación completados (secciones 11 a 16), y la base de datos de los módulos B, C y D creada (sección 17). Sigue el **P8**.

## 11. Base de datos del Módulo A con Prisma (P2)

### 11.1 Instalación

Se autorizaron en `allowBuilds` de `pnpm-workspace.yaml` los scripts de instalación de Prisma (descargan su motor nativo):

```
  prisma: true
  "@prisma/client": true
  "@prisma/engines": true
```

Y se instaló, fijando la versión mayor 6:

```
pnpm --filter @culturismo/api add -D prisma@6
pnpm --filter @culturismo/api add @prisma/client@6
pnpm --filter @culturismo/api add -D dotenv
pnpm --filter @culturismo/api exec prisma --version
```

Quedaron `prisma` y `@prisma/client` 6.19.3 y `dotenv` 18.0.7. Con esto se resolvió la pregunta abierta sobre la versión de Prisma: el proyecto usa Prisma 6 con `schema.prisma` clásico.

### 11.2 Configuración

- `apps/api/prisma.config.ts`: indica dónde están el esquema y las migraciones, y carga el `.env` de la **raíz** con `dotenv`. Cuando existe este archivo, Prisma ya no lee `.env` por su cuenta (lo avisa con "Prisma config detected, skipping environment variable loading").
- `apps/api/prisma/schema.prisma`: `datasource` PostgreSQL con `env("DATABASE_URL")` y `generator` `prisma-client-js`.
- No se usó `prisma init` porque crea otro `.env` dentro de `apps/api`.
- `DATABASE_URL` en `.env` y `.env.example` quedó con el puerto 5433 y `?schema=public`:

```
DATABASE_URL=postgresql://culturismo:cambiar_esta_clave@localhost:5433/culturismo?schema=public
```

Comprobación de la conexión: `pnpm --filter @culturismo/api exec prisma migrate status` respondió `Datasource "db": PostgreSQL database "culturismo", schema "public" at "localhost:5433"` y `No migration found`.

### 11.3 Esquema y migración 1

`schema.prisma` tiene los enums `Role`, `LeadStatus` y `SubscriptionStatus` y las tablas `Lead`, `Profile`, `ProfessionalProfile`, `ProfessionalAssignment`, `Plan`, `Subscription` y `StripeEvent`, según `docs/modelo-datos.md`. Convenciones aplicadas:

- Campos en camelCase en el código y columnas en snake_case con `@map`.
- Llaves `uuid` generadas por la base con `@default(dbgenerated("gen_random_uuid()"))`, para que también los `INSERT` escritos a mano reciban su `id`.
- Fechas `@db.Timestamptz(6)`; `Subscription.updated_at` con `@default(now()) @updatedAt`.

```
pnpm --filter @culturismo/api exec prisma validate
pnpm --filter @culturismo/api exec prisma migrate dev --create-only --name init_modulo_a
```

Al SQL generado (`prisma/migrations/20261015030013_init_modulo_a/migration.sql`) se agregaron a mano, al final, las reglas que Prisma no declara:

| Regla | Objeto |
| --- | --- |
| Un correo por solicitud abierta (RF-02, decisión 9) | Índice único filtrado `Lead_email_open_key` en `email` donde `status IN ('NEW','CONTACTED')` |
| Un coach y un nutricionista vigentes por cliente (RF-10) | Índice único filtrado `ProfessionalAssignment_client_role_current_key` en (`client_id`, `professional_role`) donde `ended_at IS NULL` |
| Asignación solo de COACH o NUTRITIONIST (RF-10) | CHECK `ProfessionalAssignment_professional_role_check` |
| Precio positivo (RF-07) | CHECK `Plan_price_cents_check` (`price_cents > 0`) |

Luego se aplicó con `pnpm --filter @culturismo/api exec prisma migrate dev`, que también generó el Prisma Client.

Las migraciones futuras no "ven" estas reglas pero tampoco las borran. Hay que revisar el SQL de cada migración nueva antes de aplicarla (generarla con `--create-only`).

### 11.4 Prueba de las restricciones (RNF-12)

`apps/api/prisma/tests/modulo-a-restricciones.sql` ejecuta 27 casos dentro de `BEGIN ... ROLLBACK` (no deja datos). Cada caso imprime `OK` o `FALLA`. Se corre con:

```
pnpm db:test
```

Resultado: 27 `OK`. Se rechazan correos repetidos en solicitudes abiertas, valores fuera de los enums, `invite_token`, correo y `clerk_user_id` repetidos, un segundo coach vigente, `professional_role = CLIENT`, FK inexistentes, precios 0 o negativos, `stripe_price_id` repetido y el mismo evento de Stripe dos veces. Se aceptan una solicitud REJECTED con un correo que tiene otra abierta y una asignación terminada como historial.

### 11.5 Atajos agregados

| Comando (raíz) | Qué hace |
| --- | --- |
| `pnpm db:migrate` | Aplica las migraciones pendientes y genera el Prisma Client (`prisma migrate dev`) |
| `pnpm db:studio` | Abre Prisma Studio para ver los datos en el navegador |
| `pnpm db:test` | Corre la prueba de restricciones del Módulo A |

En `apps/api` también existe `db:generate` (`prisma generate`).

### 11.6 Problemas de P2

| # | Problema | Causa | Solución |
| --- | --- | --- | --- |
| 10 | `DATABASE_URL` con el puerto 5432 en `.env.example` | Quedó el puerto interno del contenedor | Cambiar a 5433 en `.env` y `.env.example` |
| 11 | `prisma migrate status` termina con `ERR_PNPM_RECURSIVE_EXEC_FIRST_FAIL` | Con la base sin migraciones, Prisma responde "not managed by Prisma Migrate" y sale con código de error; pnpm lo reporta como falla | Es normal antes de la primera migración |
| 12 | Tildes mostradas como `??` al pasar el SQL con `Get-Content ... \| docker exec` | PowerShell vuelve a codificar el texto al enviarlo por la tubería | Usar `pnpm db:test`, que pasa el archivo sin convertirlo |

## 12. Autenticación y control de acceso con Clerk (P3)

### 12.1 Cuenta y claves

En dashboard.clerk.com se creó la aplicación (instancia **Development**) con correo y contraseña. De **Configure → API keys** se copiaron dos claves al `.env` (y solo los nombres a `.env.example`):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...   # web (llega al navegador)
CLERK_PUBLISHABLE_KEY=pk_test_...               # API
CLERK_SECRET_KEY=sk_test_...                    # API y servidor de Next; nunca al navegador
```

### 12.2 Carga del `.env` de la raíz

| Paquete | Cómo carga el `.env` | Por qué |
| --- | --- | --- |
| `apps/api` | `tsx watch --env-file=../../.env` (opción de Node 24) en `dev`; `--env-file-if-exists` en `start` | Sin código extra; en producción las variables vienen del servidor |
| `apps/web` | `dotenv -e ../../.env -- next dev -p 3000` (paquete `dotenv-cli`) | Ver problemas 13 a 15 |

### 12.3 Paquetes

```
pnpm --filter @culturismo/web add @clerk/nextjs @clerk/localizations
pnpm --filter @culturismo/web add -D dotenv-cli
pnpm --filter @culturismo/api add @clerk/express
```

Versiones: `@clerk/nextjs` 7.9.15 (Clerk "Core 3"), `@clerk/localizations` 4.23.0, `@clerk/express` 2.1.78, `dotenv-cli` 11.0.0. En Clerk 7, `<SignedIn>` y `<SignedOut>` se reemplazaron por `<Show when="signed-in">`, `createRouteMatcher` está obsoleto (se recomienda revisar la sesión en cada página o layout) y en Express `requireAuth` está obsoleto (se usa `clerkMiddleware()` con `getAuth()`).

### 12.4 Web (`apps/web`)

- `src/proxy.ts`: `clerkMiddleware()` (en Next 16 "middleware" se llama "proxy").
- `src/app/layout.tsx`: `<ClerkProvider>` con textos en español (`esES`), rutas `/sign-in` y `/sign-up`, destino `/app` después de entrar y `/` después de salir.
- `src/app/sign-in/[[...sign-in]]` y `src/app/sign-up/[[...sign-up]]`: formularios de Clerk. `/sign-up` queda público hasta P4.
- `src/app/app/layout.tsx`: si no hay sesión, redirige a `/sign-in`. Muestra el `UserButton` (cerrar sesión).
- `src/lib/api.ts`: `getMe()` llama a la API desde el servidor de Next con el token de sesión en `Authorization: Bearer`. La dirección sale de `API_URL` (por defecto `http://localhost:4000`).
- `src/app/app/page.tsx`: redirige según el rol (`/app/client`, `/app/coach`, `/app/nutritionist`, `/app/admin`); sin perfil muestra "Acceso denegado" y el Id de Clerk.
- `src/components/role-guard.tsx`: en el `layout.tsx` de cada panel; si el rol no corresponde, muestra "Acceso denegado". Es comodidad de la interfaz: la protección real de los datos está en la API.

### 12.5 API (`apps/api`)

- `src/db.ts`: una sola instancia de `PrismaClient`.
- `src/index.ts`: `app.use(clerkMiddleware())`; `/health` sigue pública; `GET /me` devuelve `id`, `email`, `fullName` y `role`.
- `src/auth.ts`: `requireRole(...roles)`. Sin sesión válida responde **401** `{"error":"No autenticado"}`; sin `Profile`, con `Profile` inactivo o con rol no permitido responde **403** `{"error":"Acceso denegado"}`. Sin argumentos acepta cualquier rol. El rol se lee de `Profile.role` (la base es la única fuente; Clerk solo identifica a la persona).
- `scripts/create-profile.ts` (`pnpm dev:profile <clerk_user_id> <ROL>`): **solo desarrollo**. Lee correo y nombre desde Clerk y crea o actualiza el `Profile`. Volver a correrlo con otro rol cambia el rol. Así se creó el primer `ADMIN` en desarrollo; cómo se hará en producción sigue abierto.

### 12.6 Pruebas

| Caso | Resultado |
| --- | --- |
| `/app` sin sesión | Redirige a `/sign-in` (formulario en español) |
| Iniciar sesión | Llega a `/app` |
| Cerrar sesión y volver a `/app` | Redirige a `/sign-in` |
| `curl.exe -i http://localhost:4000/me` sin token | 401 `No autenticado` |
| Token mal formado | 401 (`x-clerk-auth-reason: token-invalid`) |
| Con sesión y sin `Profile` | `/app` muestra "Acceso denegado" y el Id de Clerk |
| `pnpm dev:profile <id> CLIENT` | `/app` lleva a "Panel del cliente"; `/app/admin` muestra "Acceso denegado" |
| `pnpm dev:profile <id> ADMIN` | `/app` lleva a "Panel de administración"; `/app/client` muestra "Acceso denegado" |

### 12.7 Problemas de P3

| # | Problema | Causa | Solución |
| --- | --- | --- | --- |
| 13 | `Clerk keys are missing from your environment` en la web | Se intentó cargar el `.env` de la raíz con `loadEnvConfig` en `next.config.ts`, pero esa función guarda en caché el primer `.env` que carga (el de `apps/web`, vacío) | Cargar el `.env` antes de arrancar Next (ver 14 y 15) |
| 14 | `--env-file= is not allowed in NODE_OPTIONS` | Con `node --env-file ... next dev`, Next pasa las opciones de Node a sus procesos hijos por `NODE_OPTIONS`, donde `--env-file` está prohibido | Usar `dotenv-cli` |
| 15 | `EADDRINUSE :::4000` en la web | Next también usa la variable `PORT` (que en el `.env` es de la API) | Fijar `-p 3000` en los scripts de la web |
| 16 | `Not Found` / mensaje de uso en `pnpm dev:profile` | Se escribió el texto de ejemplo `user_TU_ID` o faltó el rol | Copiar el Id real (`user_...`) desde `/app` o desde Clerk (Users) y poner el rol al final |
| 17 | Copiar el token a mano para probar la API con `curl` era confuso (60 s de vigencia, el portapapeles se sobrescribe, Chrome bloquea pegar en la consola) | Prueba manual poco práctica | Probar el 403 y el 200 desde la web, que envía el token sola |

## 13. Captación y registro por invitación (P4)

### 13.1 Decisiones acordadas

| # | Decisión |
| --- | --- |
| 1 | Invitación con token propio (`Lead.invite_token`), no con las invitaciones de Clerk |
| 2 | Transiciones: NEW → CONTACTED, APPROVED o REJECTED; CONTACTED → APPROVED o REJECTED; APPROVED y REJECTED son finales |
| 3 | Textos provisionales en `/`, `/servicios` y el aviso de privacidad, marcados como tales |
| 4 | El correo verificado de la cuenta de Clerk debe coincidir con el de la solicitud |

Además, propuestas no definidas en los requerimientos: WhatsApp con 8 a 15 dígitos y largos máximos por campo (ver RF-02 en `requerimientos.md`).

### 13.2 API

`pnpm --filter @culturismo/api add zod@4` (quedó Zod 4.6.7).

| Ruta | Acceso | Qué hace |
| --- | --- | --- |
| `POST /leads` | Pública | Valida con Zod (`src/schemas/lead.ts`), normaliza el correo, guarda con estado NEW. 400 con errores por campo; 409 si ya hay una solicitud abierta con ese correo (índice `Lead_email_open_key`, Prisma lo reporta como `P2002`) |
| `GET /admin/leads?status=` | ADMIN | Lista las solicitudes, las más nuevas primero. El token solo se devuelve si la solicitud está aprobada y sin canjear |
| `PATCH /admin/leads/:id` | ADMIN | Cambia el estado con `updateMany` filtrado por los estados de origen permitidos (409 si no se permite). Al aprobar: `approved_at` y token de 32 bytes (`crypto.randomBytes`, base64url) |
| `GET /invitations/:token` | Pública | Dice si el token sirve; devuelve nombre y correo para el formulario |
| `POST /invitations/:token/redeem` | Sesión de Clerk, sin `Profile` | Comprueba el correo verificado y, en una transacción, marca `redeemed_at` (solo si sigue vacío) y crea el `Profile` CLIENT con `lead_id`. Idempotente para la misma cuenta |

`express.json()` se agregó en `src/index.ts` para leer cuerpos JSON.

### 13.3 Web

- Route group `src/app/(public)/` con encabezado y pie comunes: `/`, `/servicios`, `/aplicar`, `/registro` y `/registro/completar`. Se borró la página de bienvenida de Next.
- `/aplicar`: Server Action (`actions.ts`) que envía a la API; el formulario (`apply-form.tsx`, componente de cliente con `useActionState`) muestra errores por campo, conserva lo escrito, limita los largos con `maxLength` y muestra contador en los textos largos. Usa `noValidate`: las reglas son las de la API.
- `/app/admin/solicitudes`: tarjetas con filtro por estado, píldora de estado, detalles, botones según la transición permitida (aprobar y rechazar piden confirmación) y enlace de invitación con "Copiar enlace".
- `/registro?token=...`: valida el token y muestra `<SignUp routing="hash">` con el correo ya escrito; al terminar va a `/registro/completar`, que llama al canje.
- `/sign-up`: ya no muestra el formulario de Clerk; dice que el registro es solo por invitación. No se activó el modo "Restringido" de Clerk porque bloquearía también `/registro`. Una cuenta creada por fuera no entra a nada porque no tiene `Profile`.

### 13.4 Estilos

Se aplicó `docs/guia-estilos.md`: tokens de la sección 7 en `globals.css`, fondo blanco, solo modo claro (se quitó el cambio automático a oscuro), fuente Geist de la plantilla, y clases de componentes en `src/components/ui.ts`. Píldoras de estado en `src/components/status-pill.tsx`. Los formularios de Clerk conservan su estilo propio (pendiente).

### 13.5 Cómo probar el registro con otro correo

El correo de la cuenta ADMIN ya existe en Clerk, así que para probar el canje hace falta otro correo:

- Un correo temporal (por ejemplo, de tempmail): Clerk envía el código y se lee en esa página. Así se probó.
- O un correo inventado que contenga `+clerk_test` (por ejemplo `cliente+clerk_test@example.com`): en modo desarrollo Clerk no envía nada y el código es siempre `424242`.

Conviene usar una ventana de incógnito para no mezclar la sesión de ADMIN.

### 13.6 Pruebas

| Caso | Resultado |
| --- | --- |
| `/aplicar` vacío, correo malo, WhatsApp `8888` | Error por campo; se conserva lo escrito |
| `/aplicar` dos veces con el mismo correo | La segunda: "Ya tienes una solicitud en revisión con este correo." |
| Admin: filtros, contactado, rechazado, aprobado | Estados y botones correctos; aprobado muestra el enlace |
| CLIENT abre `/app/admin/solicitudes` | "Acceso denegado" |
| `/registro?token=inventado` | "Invitación no válida" |
| Enlace válido en incógnito, registro con el correo de la solicitud | "¡Registro completo!" y luego "Panel del cliente" |
| Mismo enlace después de canjearlo, sin sesión | "Invitación no válida" |
| Admin, filtro Aprobadas | "Invitación usada el ..." y sin enlace |
| `/sign-up` y el enlace "Regístrate" de `/sign-in` | "El registro es solo por invitación" |

## 14. Profesionales y asignaciones (P5)

### 14.1 Decisiones acordadas

| # | Decisión |
| --- | --- |
| 1 | El alta de un profesional crea su cuenta en Clerk desde la API (`clerkClient.users.createUser`) con una contraseña aleatoria que nadie conoce; el profesional define la suya con "¿Olvidaste tu contraseña?" en `/sign-in`. Se usa contraseña aleatoria porque Clerk no permite crear usuarios sin contraseña cuando la contraseña es el único método de entrada |
| 2 | No se puede desactivar a un profesional con clientes asignados; primero se reasignan |
| 3 | Se adelanta una lista mínima de "Mis clientes" (parte de RF-12) para poder probar el criterio de RF-10 |

### 14.2 API

| Ruta | Acceso | Qué hace |
| --- | --- | --- |
| `GET /admin/professionals` | ADMIN | Coaches y nutricionistas con su número de clientes asignados hoy |
| `POST /admin/professionals` | ADMIN | Crea la cuenta en Clerk, el `Profile` y el `ProfessionalProfile`. Si falla la base, borra la cuenta de Clerk (acción compensatoria). 409 si el correo ya existe |
| `PATCH /admin/professionals/:id` | ADMIN | Edita datos (no correo ni rol) y activa o desactiva; 409 si se desactiva con clientes |
| `GET /admin/clients` | ADMIN | Clientes con su coach y su nutricionista vigentes |
| `PUT /admin/clients/:id/assignments` | ADMIN | `{ role, professionalId }`: valida rol y actividad del profesional; en una transacción cierra la asignación vigente (`ended_at`) y crea la nueva. `null` deja "Sin asignar" |
| `GET /professional/clients` | COACH, NUTRITIONIST | Solo los clientes con asignación vigente del profesional que llama |
| `GET /professional/clients/:id` | COACH, NUTRITIONIST | Detalle mínimo; 403 si el cliente no está asignado |

`src/access.ts` tiene `hasActiveAssignment(professionalId, clientId)`: toda ruta futura de profesional que reciba un cliente debe usarla (RNF-02). Las validaciones repetidas pasaron a `src/schemas/common.ts`.

### 14.3 Web

- `/app/admin/profesionales`: alta (tarjeta plegable), edición, activar o desactivar.
- `/app/admin/clientes`: cada cliente con selectores de coach y nutricionista (solo activos del rol correcto) y píldora "Asignado" o "Asignación incompleta".
- `/app/coach` y `/app/nutritionist`: "Mis clientes" y el detalle en `/app/<rol>/clientes/[id]`, con "Acceso denegado" si el cliente no es suyo.
- `src/components/form-field.tsx`: campo de formulario reutilizable (con `id` propio cuando hay varios formularios iguales en la página).

### 14.4 Problemas de P5

| # | Problema | Causa | Solución |
| --- | --- | --- | --- |
| 18 | `/app` se vio vacío la primera vez que un profesional entró después de cambiar su contraseña | La sesión todavía se estaba terminando de abrir | Volver a abrir `/app`; redirige bien. Queda como detalle conocido |

### 14.5 Pruebas

| Caso | Resultado |
| --- | --- |
| Crear coach y nutricionista con correos `+clerk_test` | Aparecen como Activo, 0 clientes |
| Crear otro con el mismo correo | "Ya existe una cuenta con este correo." |
| Profesional entra con "¿Olvidaste tu contraseña?" (código 424242) | Llega a su panel |
| Profesional inactivo entra | "Acceso denegado" |
| Asignar coach y nutricionista | "Asignado"; cada profesional suma 1 cliente |
| Desactivar a un profesional con clientes | Rechazado: "Reasígnalos antes de desactivarlo" |
| Cambiar de coach | El anterior queda con 0 clientes; el nuevo con 1 |
| Profesional inactivo en el selector | No aparece |
| Coach ve "Mis clientes" | Solo su cliente asignado |
| Se le quita el cliente y abre la dirección del detalle | "Acceso denegado" (RNF-02) |

## 15. Suscripción con Stripe (P6)

### 15.1 Decisiones

| # | Decisión |
| --- | --- |
| 1 | El plan se carga desde Stripe con `pnpm dev:plan <price_id>` (nombre, monto, moneda y periodo leídos de Stripe) |
| 2 | Sin suscripción activa: ver el panel, pagar y completar el perfil, pero no registrar nada (`requireActiveSubscription`, para P8 en adelante). PAST_DUE conserva el acceso. Cancelada al final del periodo: activa hasta esa fecha |
| 3 | El cliente no cancela desde la app; se cancela en el panel de Stripe |
| 4 | Variable `WEB_URL` (no secreta) para las direcciones de regreso desde Stripe |
| 5 | Plan provisional: "Plan mensual", 25 USD al mes (primero se probó con 1 USD y se cambió en el mismo precio, que aún no tenía suscripciones) |

### 15.2 Cuenta de Stripe

1. Registro en dashboard.stripe.com sin activar la cuenta (no hace falta para el modo de prueba). Nombre del negocio: "Culturismo Natural". Uso: "Create subscriptions", tipo "Services", sin productos extra, configuración en el panel.
2. **Sandbox** → Developers → API keys → **Secret key** (`sk_test_...`) en `.env` como `STRIPE_SECRET_KEY`. No se usa la publishable key: con Stripe Checkout la web no habla con Stripe.
3. Product catalog → producto "Plan mensual" con precio recurrente mensual en USD → su **Price ID** (`price_...`, no el `prod_...` del producto).

### 15.3 Stripe CLI (para recibir webhooks en local)

1. Descargar `stripe_<versión>_windows_x86_64.zip` de https://github.com/stripe/stripe-cli/releases/latest y extraerlo en `C:\Tools\stripe` (se usó la 1.55.1).
2. `C:\Tools\stripe\stripe.exe login`: autorizar en el navegador **solo el sandbox**, comprobando que el código coincida.
3. En una ventana aparte, mientras se prueba:

```
C:\Tools\stripe\stripe.exe listen --events checkout.session.completed,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted --forward-to localhost:4000/stripe/webhook
```

Muestra el **webhook signing secret** (`whsec_...`), que va en `.env` como `STRIPE_WEBHOOK_SECRET`. No cambia entre ejecuciones en la misma computadora. En producción se usará otro, creado en el panel de Stripe.

### 15.4 API

`pnpm --filter @culturismo/api add stripe@20` (quedó 20.4.1, API de Stripe `2026-02-25.clover`).

| Pieza | Qué hace |
| --- | --- |
| `src/stripe.ts` | `getStripe()`: cliente de Stripe creado al primer uso (la API arranca aunque falte la clave) |
| `scripts/create-plan.ts` (`pnpm dev:plan`) | Lee el precio y su producto de Stripe y crea o actualiza la fila de `Plan` |
| `src/subscription.ts` | `ACCESS_STATUSES` (ACTIVE, PAST_DUE), `currentSubscription` y `requireActiveSubscription` |
| `GET /client/subscription` (CLIENT) | Estado, fecha de renovación, si tiene acceso y planes activos |
| `POST /client/subscription/checkout` (CLIENT) | Crea la sesión de Checkout (modo suscripción, `metadata` con cliente y plan en la suscripción); 409 si ya tiene una activa; reutiliza el cliente de Stripe si ya pagó antes |
| `POST /stripe/webhook` (público, firmado) | Va **antes** de `express.json()` con `express.raw`, porque la firma se verifica sobre el cuerpo crudo. Verifica la firma (400 si no), ignora eventos ya procesados, vuelve a leer la suscripción desde Stripe y, en una transacción, guarda el evento en `StripeEvent` y hace upsert de `Subscription` |

### 15.5 Web

- `/app/client/billing`: "Estado: activa/inactiva", píldora del estado, plan, "Se renueva el ..." o "Se cancela el ...", aviso de pago vencido y, sin acceso, el plan con el botón "Suscribirme" (Server Action que redirige a Stripe).
- `/app/client/billing/exito` y `/cancelado`: regreso desde Stripe. La de éxito no activa nada.
- Panel del cliente: aviso amarillo "Tu suscripción no está activa" con el botón "Suscribirme".
- `src/lib/subscription.ts` (consulta y formato de precio y fecha) y `SubscriptionStatusPill` en `status-pill.tsx`.

### 15.6 Problemas y notas de P6

| # | Problema o nota | Causa | Solución |
| --- | --- | --- | --- |
| 19 | El primer precio salió en 1.00 USD | Se creó así a propósito | Se cambió a 25 USD en el mismo precio y se volvió a correr `pnpm dev:plan` |
| 20 | Se copió el `prod_...` en lugar del `price_...` | Un producto puede tener varios precios | Abrir el producto y copiar el id del precio |
| 21 | El correo temporal del cliente de prueba caducó y no se recordaba la contraseña | Correo de tempmail | Crear un cliente nuevo con un correo `+clerk_test` (código 424242) y anotar la contraseña |
| 22 | La CLI usa una versión de API más nueva (`2026-09-30.endive`) que el SDK | Versiones distintas | No afecta: del evento solo se lee id, tipo y suscripción; la suscripción se vuelve a pedir con el SDK |
| 23 | La navegación entre vistas es "a pura URL" y el botón Atrás sigue el historial | No hay menú ni ruta de regreso | Paso propio de navegación antes de P7 |

### 15.7 Pruebas

| Caso | Resultado |
| --- | --- |
| Cliente sin suscripción | Aviso amarillo en el panel; billing "inactiva" con el plan de 25 USD |
| Ir a Stripe y volver sin pagar | "Pago no completado" |
| Pagar con `4242 4242 4242 4242` | "¡Gracias por tu pago!"; la CLI muestra los eventos con `[200]`; billing "activa" con renovación en un mes; desaparece el aviso |
| `curl` al webhook con firma falsa | `400 {"error":"Firma inválida"}` |
| Cancelar al final del periodo (panel de Stripe) | Sigue "activa" con "Se cancela el ..." |
| Cancelar de inmediato | "inactiva", píldora "Cancelada" y vuelve el aviso |
| Suscribirse de nuevo | "Activa" otra vez, con el mismo cliente de Stripe |

## 16. Navegación de `/app` (entre P6 y P7)

Pedida al probar P6: para moverse había que escribir direcciones, y el botón Atrás del navegador sigue el historial, no la estructura de la app.

| Pieza | Qué hace |
| --- | --- |
| `src/components/app-nav.tsx` | Menú en la barra superior según el rol (cliente: Inicio, Mi suscripción; coach y nutricionista: Mis clientes; admin: Inicio, Solicitudes, Profesionales, Clientes). Resalta la sección actual (`usePathname`, `aria-current`). En móvil baja a su propia fila y se desplaza de lado |
| `src/components/breadcrumbs.tsx` | Ruta arriba de cada página interna (`Panel › Profesionales`, `Mis clientes › nombre`). En móvil muestra solo "← Volver a ...". Siempre lleva a la vista de arriba, no al historial |
| `getMe` con `cache()` de React | El layout, el `RoleGuard` y la página comparten una sola llamada a `/me` por carga |

Probado como admin, cliente y coach, en escritorio y a 360 px.

## 17. Base de datos de los módulos B, C y D (adelanto de P7, P11 y P15)

Decidido el 7/11/2026: crear ya en la base real las 20 tablas que faltaban, para mostrar el modelo completo (27 tablas) en pgAdmin en la entrega 2. Las pantallas de esos módulos siguen en sus pasos (P8 en adelante).

### 17.1 pgAdmin

Se instaló **pgAdmin 4** (equivalente a SQL Server Management Studio) y se conectó a la base del contenedor: host `localhost`, puerto **5433**, base `culturismo`, usuario `culturismo` (la clave es la de `.env`). El diagrama de la base se ve con clic derecho en la base → **ERD For Database**.

### 17.2 Migraciones 2 a 4

Se agregaron a `schema.prisma` los modelos de cada módulo, uno a la vez, según `docs/modelo-datos.md`. Por cada módulo: `prisma migrate dev --create-only --name modulo_x`, revisión del SQL (solo debe tocar ese módulo), reglas a mano al final y `pnpm db:migrate`. No se edita `schema.prisma` para el módulo siguiente mientras haya una migración generada sin aplicar.

| Migración | Tablas | Reglas agregadas a mano |
| --- | --- | --- |
| `20261108022351_modulo_b` | `ClientProfile`, `Exercise`, `TrainingPlan`, `TrainingDay`, `TrainingExercise`, `WorkoutLog`, `WorkoutLogSet` | Un solo plan activo por cliente (índice único filtrado en `TrainingPlan`); CHECK de rangos en `ClientProfile`, `TrainingExercise` y `WorkoutLogSet` |
| `20261108023426_modulo_c` | `MacroTarget`, `Food`, `MealPlan`, `MealPlanDay`, `MealPlanMeal`, `MealPlanItem`, `MealLog` (y el enum `MealType`) | Una meta y un plan alimenticio vigentes por cliente (índices únicos filtrados); CHECK en `MacroTarget`, `Food`, `MealPlanDay`, `MealPlanItem` y `MealLog` |
| `20261108024428_modulo_d` | `WeeklyCheckIn`, `CheckInPhoto`, `CheckInComment`, `Conversation`, `Message`, `Appointment` (y los enums `CheckInStatus`, `AppointmentType`, `AppointmentStatus`) | `week_start` es lunes (`EXTRACT(ISODOW FROM week_start) = 1`, regla nueva); rangos del check-in (peso 30–300, cintura 40–250, sueño 0–24, pasos 0–100000, adherencia 0–100, ánimo 1–5); `Appointment.duration_minutes > 0` |

Los CHECK aceptan `NULL` (igual que en SQL Server), así que las medidas opcionales del check-in pueden quedar vacías.

### 17.3 Pruebas

Cada migración lleva su prueba en `apps/api/prisma/tests/` (`modulo-a` a `modulo-d-restricciones.sql`), dentro de `BEGIN ... ROLLBACK`. `pnpm db:test` ahora corre las cuatro; también se pueden correr por separado con `pnpm db:test:a` a `pnpm db:test:d`. Los scripts usan `psql -q` para no imprimir `INSERT 0 1` en cada línea.

Resultado: **A 27/27, B 20/20, C 21/21 y D 20/20 OK.** En D se rechazan una semana que empieza en martes, un segundo check-in de la misma semana, valores fuera de rango, estados y tipos que no existen en los enums, una conversación repetida de la misma pareja, un remitente inexistente y una cita de 0 minutos; y se comprueba el borrado en cascada de fotos, comentarios y mensajes.

### 17.4 Pendiente de esos pasos

- ~~Carga inicial de `Exercise` (P7)~~: hecha en P8 (sección 18.1). Falta la de `Food` (P11).
- Decidir dónde se guardan las fotos de los check-ins (P15).

## 18. Perfil del cliente y clientes asignados (P8)

Noviembre de 2026. Cubre RF-11 y RF-12.

### 18.1 Catálogo `Exercise` (pendiente de P7)

`apps/api/prisma/seed.ts` carga 30 ejercicios aprobados (pecho, espalda, hombro, bíceps, tríceps, piernas y core) con `upsert` por `name`: se puede correr varias veces sin duplicar, como un `MERGE`. Comando: `pnpm db:seed`. También está registrado como `seed` en `prisma.config.ts`, así que corre solo después de `prisma migrate reset`. Resultado: 30 ejercicios en la tabla.

### 18.2 API

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `GET /client/profile` | CLIENT | Devuelve el perfil o `null`. Mientras no exista, sugiere meta, lesiones y disponibilidad de su solicitud (`Lead`). |
| `PUT /client/profile` | CLIENT | `upsert` del perfil y `onboarding_completed = true`. No exige suscripción (regla de P6). |
| `GET /professional/clients` | COACH, NUTRITIONIST | Ahora incluye meta, perfil completo o pendiente y estado de la suscripción (`currentSubscription`). |
| `GET /professional/clients/:id` | COACH, NUTRITIONIST | Perfil completo; antes revisa `hasActiveAssignment` (403 si no es su cliente). |

El cliente se identifica con `req.profile`. Esquema Zod en `src/schemas/client-profile.ts`: cada error dice qué corregir con un ejemplo (vacío, formato, negativo, altura escrita en metros, rango, textos sin palabras).

### 18.3 Web

- `/app/client/onboarding` (primera vez) y `/app/client/perfil` (edición) comparten el formulario; aviso de privacidad de la Ley 8968 (RNF-05, texto provisional).
- El panel del cliente muestra "Completa tu perfil" mientras no lo llene y una tarjeta con peso, altura y experiencia. "Mi perfil" se sumó a `linksByRole.CLIENT`.
- "Mis clientes" (coach y nutricionista): cifras de asignados y pendientes, tabla o tarjetas con meta, perfil y suscripción, y el detalle con el perfil completo.

### 18.4 Estándar de números y migración 5

Decidido el 19/11/2026: **punto para miles, coma para decimales y siempre 2 decimales** (`docs/guia-estilos.md`, sección 6.1). La API lo interpreta con `localeNumber` (`src/schemas/common.ts`) y redondea; la web lo muestra con `formatNumber` y `formatMoney` (`src/lib/number.ts`) y pone los puntos de miles mientras se escribe (`formatNumberInput`). La migración 5 (`20261120015124_decimales_2`) pasa las 15 columnas decimales a 2 decimales (`numeric(5,1)` → `numeric(6,2)`); solo amplía tipos y los CHECK no cambian.

### 18.5 Scripts de desarrollo

| Comando | Qué hace |
| --- | --- |
| `pnpm dev:reset` | Muestra qué borraría (no cambia nada). |
| `pnpm dev:reset --confirmar` | Borra clientes y profesionales de la base local y sus cuentas de Clerk (solo las de esa base), cancela sus suscripciones de prueba en Stripe y crea 5 cuentas `+clerk_test`: coaches Andrés y Beatriz, nutricionista Natalia y clientes Laura y Mario, con sus asignaciones. Conserva las cuentas ADMIN. |
| `pnpm dev:password "<contraseña>"` | Pone la misma contraseña a las cuentas `+clerk_test` de la base local. |

### 18.6 Problemas resueltos

| # | Problema | Causa | Solución |
| --- | --- | --- | --- |
| 22 | "Contraseña incorrecta" con las cuentas nuevas | Se crean con contraseña aleatoria | "¿Olvidaste tu contraseña?" con el código `424242`, o `pnpm dev:password` |
| 23 | "Invalid import: 'server-only' cannot be imported from a Client Component" | El formulario (`"use client"`) importaba `lib/client-profile.ts`, que usa `lib/api.ts` y Clerk del servidor | Los textos de experiencia pasaron a `lib/experience.ts`, sin dependencias del servidor. `tsc` y lint no detectan este error: solo aparece al compilar la página |
| 24 | `62,.5` mostraba "Este campo es obligatorio" | Un texto que no es número se trataba como vacío | Mensajes por tipo de error y el campo ya no deja escribir caracteres inválidos |

## 19. Plan de entrenamiento (P9: actividades P9-1, P9-2 y P9-3)

Primera actividad hecha con las fichas de `docs/actividades/` (26/11/2026). Solo API; las pantallas son P9-2 (coach) y P9-3 (cliente).

### 19.1 Decisiones aprobadas

- Límites: título del plan 100 caracteres; notas del plan y del día 500; nombre del día 60; notas del ejercicio 300; tempo 20; de 1 a 7 días por plan y de 1 a 20 ejercicios por día; series de 1 a 20; RIR de 0 a 10; descanso de 0 a 900 segundos.
- Repeticiones (decisión 7 del modelo): `10`, `8-10`, `12-10-8` o `fallo`, cada número de 1 a 999. `8 - 10` se guarda como `8-10`.
- Un plan no se edita: guardar uno nuevo desactiva el anterior (RF-13). Si el coach deja de estar asignado, el plan sigue activo para el cliente hasta que el nuevo coach arme otro.

### 19.2 API

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `GET /exercises` | cualquiera con sesión | Catálogo ordenado por grupo muscular y nombre |
| `POST /professional/clients/:clientId/training-plan` | COACH + `hasActiveAssignment` | En una transacción desactiva el plan activo y crea el nuevo con días y ejercicios. 201 con el plan; 400 con `issues` (`path` + `message`); 409 si otro guardado simultáneo ganó el índice único |
| `GET /professional/clients/:clientId/training-plan` | COACH + `hasActiveAssignment` | Plan activo o `null` |
| `GET /client/training-plan` | CLIENT (sin exigir suscripción: solo consulta) | Plan activo del cliente de la sesión, o `null` |

Archivos: `src/schemas/training-plan.ts` y `src/routes/training-plans.ts`. Las posiciones de días y ejercicios las calcula la API por orden. Los errores de validación vienen como `issues: [{ path: "days.0.exercises.1.reps", message }]` porque el plan tiene listas anidadas y `flattenError` solo sirve para campos de primer nivel. El router del coach se monta antes de `/professional` para exigir solo el rol COACH.

### 19.3 Pruebas

Script temporal con sesiones reales de Clerk (`clerkClient.sessions.createSession` y `getToken`) para las 5 cuentas `+clerk_test`, contra la API en marcha: 17 casos correctos (crear, reemplazar con un solo plan activo, consultar como coach y cliente, `reps` inválido, ejercicio inexistente, y 403 para otro coach, nutricionista, cliente e id inválido). La prueba borró sus planes al terminar. `pnpm db:test`: 88 casos correctos.

### 19.4 Problema resuelto

| # | Problema | Causa | Solución |
| --- | --- | --- | --- |
| 25 | "Invalid input: expected nonoptional" al no mandar RIR ni descanso | En Zod 4 un campo ausente del JSON solo se acepta si el esquema es `.optional()`; un `union` con `z.undefined()` seguido de `transform` no cuenta | `.optional()` antes del `transform` en `integer()` (`schemas/training-plan.ts`). Lo detectó la prueba contra la API, no la del esquema solo, porque esta siempre mandaba los campos |

### 19.5 Web del coach (actividad P9-2)

- Detalle del cliente del coach (`/app/coach/clientes/[id]`): tarjeta **Plan de entrenamiento** (`components/training-plan-card.tsx`) con el plan activo resumido o "Todavía no tiene un plan", y el botón "Crear plan" / "Crear plan nuevo". `ClientDetail` (`components/my-clients.tsx`) recibe ahora `children`: cada rol agrega sus secciones debajo del perfil sin tocar la vista del otro (la del nutricionista no cambió).
- `/app/coach/clientes/[id]/plan`: la página (Server Component) trae el cliente, el catálogo y el plan actual; el formulario `plan-builder.tsx` (`"use client"`) agrega, quita y ordena días y ejercicios, con el selector de ejercicios agrupado por músculo. Si ya hay plan, parte de una copia y avisa que lo reemplaza.
- Guardar: Server Action `saveTrainingPlan` (`actions.ts`) con el plan completo como objeto (no `FormData`, porque tiene listas anidadas). Los errores de la API (`issues` con ruta) se muestran junto a cada campo y arriba "Hay N campos por corregir"; lo escrito no se pierde. Al guardar vuelve al detalle del cliente.
- Tipos y formatos compartidos en `lib/training-plan.ts` (sin dependencias del servidor).
- En celular, RIR y descanso dicen "Opcional" en la ayuda y no en la etiqueta, para que las cajas de la misma fila queden alineadas.

Pruebas en el navegador (26/11/2026): Andrés guardó con errores a propósito (`8 a 10` y un día sin series ni repeticiones) y vio "Hay 3 campos por corregir" con cada mensaje junto a su campo, sin perder datos. Después corrigió, agregó un ejercicio, lo subió al primer lugar y guardó: en la base quedaron las posiciones en ese orden y `8 - 10` como `8-10`. "Crear plan nuevo" partió de la copia y dejó un solo plan activo. Beatriz ve "Acceso denegado" en el detalle y en el plan de Laura; Natalia ve el detalle de Laura igual que antes. A 360 px no hay desplazamiento horizontal.

**Cómo se entró con las cuentas de prueba sin contraseña:** con un *sign-in token* de Clerk (`clerkClient.signInTokens.createSignInToken({ userId })`) abierto como `http://localhost:3000/sign-in?__clerk_ticket=<token>`. Sirve solo en desarrollo, vence en minutos y no cambia la contraseña de nadie.

### 19.6 Web del cliente (actividad P9-3)

- `/app/client/entrenamiento` ("Mi entrenamiento"): título del plan, quién lo preparó y cuándo, notas, y un bloque plegable por día (`<details>`, sin JavaScript; el primero abierto). Cada ejercicio muestra nombre, grupo muscular, **series × repeticiones** y solo los datos que el coach llenó (RIR, descanso como `1 min 30 s`, tempo, notas). Sin plan: "Todavía no tienes un plan de entrenamiento" (RF-14, 2a). No exige suscripción: solo consulta.
- Inicio del cliente: tarjeta "Mi entrenamiento" con el plan y sus días, o "Todavía no tienes plan".
- Menú del cliente: "Mi entrenamiento" (en la barra inferior, "Entreno"), después de Inicio. La barra inferior queda con 4 enlaces.
- `lib/client-training-plan.ts` (solo servidor) trae el plan; devuelve `undefined` si la API falla, para mostrar un error en vez de "no tienes plan".

Pruebas en el navegador (26/11/2026): Laura ve "Fuerza 2 días v2" con los ejercicios en el orden que dejó Andrés y el descanso como "1 min 30 s"; el Día 2 se despliega. Mario ve el mensaje de "todavía no" en la página y en su inicio. A 360 px no hay desplazamiento horizontal; en celular "series × repeticiones" va debajo del nombre para no apretarlo.

## 20. Registro e historial de entrenamientos (P10: actividades P10-1 y P10-2)

### 20.1 API (actividad P10-1, 26/11/2026)

Decisiones aprobadas: la fecha del entrenamiento no puede ser futura ni de hace más de 30 días; sin rango, el historial muestra las últimas 4 semanas (28 días); el peso por serie va de 0 a 500 kg (0 = peso corporal). "Hoy" se calcula en la zona de Costa Rica (`src/dates.ts`): a las 10 p. m. del 26 en Costa Rica ya es 27 en UTC.

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `POST /client/workouts` | CLIENT + `requireActiveSubscription` | Guarda la sesión (`WorkoutLog`) con sus series (`WorkoutLogSet`) en una sola sentencia. El número de serie lo calcula la API por ejercicio. `trainingDayId` es opcional y debe ser de un plan del mismo cliente |
| `GET /client/workouts?desde&hasta` | CLIENT (solo consulta: no exige suscripción) | Historial del rango, del más reciente al más antiguo, con el rango usado |
| `GET /professional/clients/:clientId/workouts?desde&hasta` | COACH + `requireAssignedClient` | Lo mismo para un cliente suyo (RF-16) |

Archivos: `src/schemas/workout.ts`, `src/routes/workouts.ts` y `src/dates.ts`. Cambios de orden: `requireAssignedClient` pasó a `src/access.ts` para que lo usen todas las rutas `/professional/clients/:clientId/...`, y `integerField`, `labeledText` y `labeledOptionalText` pasaron a `src/schemas/common.ts`. Las series del historial salen ordenadas por ejercicio y número de serie (la tabla no guarda el orden en que se escribieron).

Pruebas: script temporal con sesiones de Clerk contra la API, 25 casos correctos (sin suscripción → 403 `SUBSCRIPTION_INACTIVE` y sí puede ver; registro con series numeradas, `42,5` y peso corporal `0`; fecha futura, de hace 31 días o inexistente; peso de 1.000 kg; repeticiones `8,5`; sin series; ejercicio inexistente; día del plan de otro cliente; historial por defecto de 28 días, por rango y con rango invertido; Mario no ve lo de Laura; Andrés ve el historial y Beatriz y Natalia reciben 403). La prueba creó una suscripción ACTIVE temporal para Laura y la borró al final junto con sus registros. `pnpm db:test`: 88 casos correctos.

### 20.2 Web (actividad P10-2, 1/12/2026)

- **Cliente.** En "Mi entrenamiento" hay botones "Registrar entrenamiento" y "Ver historial", y cada día del plan tiene "Registrar este día".
- **Registrar** (`/app/client/entrenamiento/registrar?dia=<id>`). El formulario parte de los ejercicios del día, con tantas series como pide el plan y lo que pide el plan a la vista ("Tu plan: 4 × 8-10"). En cada serie se anotan repeticiones y peso (0 = peso corporal). Se pueden agregar o quitar series y ejercicios, cambiar de día o registrar "Fuera del plan". La fecha va de hoy a 30 días atrás. Al guardar lleva al historial con "Tu entrenamiento se guardó". Sin suscripción activa, la página muestra el aviso y el enlace a "Mi suscripción" en lugar del formulario.
- **Historial** (`/app/client/entrenamiento/historial`). Filtro de fechas (un formulario GET: el rango queda en la URL y funciona sin JavaScript). Cada sesión muestra la fecha, el día del plan y las series por ejercicio ("10 reps × 42,50 kg", "peso corporal").
- **Coach.** Tarjeta "Entrenamientos realizados" en el detalle del cliente (cuántos en 4 semanas y los 3 últimos) y página `/app/coach/clientes/[id]/entrenamientos` con el mismo historial y filtro. El nutricionista no la ve.
- **Archivos.** `lib/workout.ts` (tipos, "hoy" en Costa Rica y fechas sin correrse de día), `components/workout-history.tsx` (lista y filtro, compartidos) y `components/workout-history-card.tsx`.
- **De paso.** El correo largo de "Contacto" en el detalle del cliente ya no provoca desplazamiento horizontal (pendiente anotado en P9).

Pruebas en el navegador:
- Laura (con una suscripción de prueba que se borró al final) registró el "Día 1" con errores a propósito: un peso vacío, 1.000 kg y una serie sin datos. Vio "Hay 4 campos por corregir" con cada mensaje junto a su serie y sin perder lo escrito. Corrigió, quitó una serie y guardó.
- El historial muestra lo guardado. Con el filtro del 20 al 25 de noviembre muestra "No registraste entrenamientos en estas fechas".
- Andrés ve la tarjeta y el historial de Laura. Beatriz ve "Acceso denegado" en el historial de Laura y "Todavía no registra entrenamientos" en el de Mario.
- A 360 px no hay desplazamiento horizontal.
- Laura conserva ese entrenamiento como dato de prueba.

### 20.3 Problemas resueltos

| # | Problema | Causa | Solución |
| --- | --- | --- | --- |
| 26 | "42.5" pegado de una vez en el peso quedaba "425" | `formatNumberInput` solo tomaba como coma decimal un punto recién tecleado, no uno dentro de un texto pegado | La función recibe lo insertado (`InputEvent.data`): si trae un punto y no hay coma, ese punto es la coma; "1.000" pegado se respeta como miles. También aplica al perfil (`FormField`) |
| 27 | "A tree hydrated but some attributes ... didn't match" en el formulario de registro | Las claves de la lista salían de un contador y el servidor y el navegador generaban números distintos, que iban en los `id` de las cajas | Las claves del formulario inicial salen de los ids del plan; el contador solo se usa para lo que se agrega después |

## 21. Metas de macronutrientes (P12, actividad P12-1, 1/12/2026)

Decisiones de la ficha aplicadas (propuestas que no cambian el alcance): calorías enteras de 1 a 10.000; proteína, carbohidratos y grasas de 0 a 1.000 g con 2 decimales; aviso, sin bloquear, cuando `4·P + 4·C + 9·G` se aleja más de un 10 % de las calorías. Todos los números con el estándar ("2.450" kcal, "220,5" g).

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `PUT /professional/clients/:clientId/macro-target` | NUTRITIONIST + `requireAssignedClient` | En una transacción desactiva la meta vigente y crea la nueva (`nutritionist_id` = quien llama). 400 con `fieldErrors`; 409 si otro guardado simultáneo ganó el índice único |
| `GET /professional/clients/:clientId/macro-target` | NUTRITIONIST o COACH asignado | Meta vigente o `null` |
| `GET /client/macro-target` | CLIENT (solo consulta) | Meta vigente o `null` (RF-19) |

Web:
- Detalle del cliente del nutricionista: tarjeta **Meta diaria** con las cifras, el aviso de coherencia y "Definir meta" / "Cambiar meta". El botón abre `/app/nutritionist/clientes/[id]/meta`, con un formulario que parte de la meta vigente y vuelve al detalle al guardar.
- El coach ve la misma tarjeta, sin botón.
- El cliente ve "Mi meta diaria" arriba de las tarjetas de su inicio, o "Tu nutricionista todavía no define tu meta".
- Archivos: `src/schemas/macro-target.ts` y `src/routes/macro-targets.ts` en la API; `lib/macro-target.ts`, `components/macro-target-view.tsx` y `components/macro-target-card.tsx` en la web.

Pruebas:
- Contra la API, con sesiones de Clerk: 17 casos correctos. Natalia define 2.450 kcal con "220,5" g y la cambia, y queda una sola vigente. Andrés la ve pero recibe 403 al cambiarla. Beatriz y Laura reciben 403 en la ruta de profesional y Mario recibe `null`. Se rechazan -5, "abc", "2.450,5" (decimales), 10.001 kcal, 1.001 g y un campo vacío.
- En el navegador: Natalia ve el aviso de coherencia con 2.200 kcal (los macros suman 1.945). Al guardar "2.000,5" ve "Escribe las calorías sin decimales" junto al campo. Guarda 2.000 kcal y vuelve al detalle sin aviso. Laura ve su meta en el inicio a 360 px, sin desplazamiento horizontal.
- Laura conserva esa meta (2.000 kcal) como dato de prueba.

## 22. Carga del catálogo `Food` (P11, actividad P11-1, 1/12/2026)

Decisión aprobada el 1/12/2026:
- Porción de referencia de 100 g para sólidos y 100 ml para líquidos.
- 1 unidad cuando así se mide en la práctica: huevo grande (50 g) y tortilla de maíz (26 g).
- Fuente: tabla del INCAP y, si no está ahí, USDA.

`apps/api/prisma/seed.ts` carga **49 alimentos** con `upsert` por nombre, igual que los ejercicios:
- proteínas (10);
- lácteos (5);
- cereales y tubérculos (10);
- leguminosas (4);
- frutas (8);
- verduras (7);
- grasas (5).

Los valores salen de USDA FoodData Central (SR Legacy). Los líquidos se pasaron a 100 ml con su densidad (leche 1,03 g/ml, aceite 0,91 g/ml). Los alimentos que se comen cocidos lo dicen en el nombre ("Arroz blanco, cocido").

**Pendiente para quien hace de nutricionista:** revisar los valores contra la tabla del INCAP y, si alguno difiere, cambiarlo en `seed.ts` y correr `pnpm db:seed` (se actualiza sin duplicar).

Prueba: `pnpm db:seed` dos veces seguidas. Las dos dicen "Catálogo Food listo: 49 alimentos cargados, 49 en la tabla".

## 23. Plan alimenticio (P12: actividades P12-2 y P12-3, 1/12/2026)

Decisiones de la ficha aplicadas:
- Título hasta 100 caracteres y notas hasta 500.
- De 1 a 7 días; un plan de 1 día significa "igual todos los días".

Límites para atrapar errores, con el mismo criterio que el plan de entrenamiento: hasta 8 comidas por día, 20 alimentos por comida y de más de 0 a 100 porciones por alimento ("1,5" porciones).

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `GET /foods?buscar=` | cualquiera con sesión | Catálogo ordenado por nombre; `buscar` filtra sin distinguir mayúsculas |
| `POST /professional/clients/:clientId/meal-plan` | NUTRITIONIST + `requireAssignedClient` | En una transacción desactiva el plan vigente y crea el nuevo con días, comidas y alimentos. La posición de cada comida la calcula la API. 400 con `issues` (ruta del campo); 409 si otro guardado simultáneo ganó el índice único |
| `GET /professional/clients/:clientId/meal-plan` | NUTRITIONIST o COACH asignado | Plan vigente o `null` |
| `GET /client/meal-plan` | CLIENT (solo consulta) | Plan vigente o `null` (RF-19) |

Las respuestas traen **totales calculados**, que no se guardan:
- por alimento: valores por porción × porciones;
- por comida y por día: la suma, con 2 decimales.

`MealPlanItem` no guarda posición, así que los alimentos de cada comida salen ordenados por nombre. Archivos: `src/schemas/meal-plan.ts` y `src/routes/meal-plans.ts`.

Pruebas contra la API, con sesiones de Clerk: 21 casos correctos.
- 49 alimentos en el catálogo; buscar "ARROZ" trae 2.
- Totales: desayuno de 0,5 porciones de avena y 2 huevos = 332,5 kcal; día 1 = 929 kcal.
- Comidas en orden 1, 2 y 3.
- Un solo plan vigente al reemplazar.
- Andrés lo ve pero recibe 403 al crear; Beatriz recibe 403; Mario recibe `null`.
- Rechazos con la ruta del campo: día repetido, día 8, 0 porciones, comida sin alimentos, tipo de comida inválido y alimento inexistente.
- La prueba borró sus planes al terminar. `pnpm db:test` sigue sin fallas.

### 23.1 Web (actividad P12-3)

- **Nutricionista.** En el detalle del cliente, tarjeta **Plan alimenticio** con el plan vigente (título y total de cada día) y "Crear plan" / "Crear plan nuevo". El botón abre `/app/nutritionist/clientes/[id]/plan`, con el formulario de tres niveles:
  - días de lunes a domingo, sin repetir;
  - comidas: desayuno, almuerzo, cena y merienda, que se pueden ordenar;
  - alimentos del catálogo, con sus porciones ("0,5" × 100 g).
- **Totales en vivo.** El formulario muestra el total de cada día frente a la meta ("333 de 2.000 kcal"). Si ya hay plan, parte de una copia y avisa que lo reemplaza. Los errores de la API salen junto a cada campo.
- **Coach.** Ve la misma tarjeta, sin botón.
- **Cliente.** "Mi nutrición" (`/app/client/nutricion`, en el menú con el ícono de nutrición): su meta diaria arriba y el plan por día (bloques plegables) con cada comida, sus alimentos y porciones, y el total del día frente a la meta. Si no tiene plan o meta, se le informa (RF-19, 2a). Un plan de un solo día dice "Vale para todos los días".
- **Menú.** La barra inferior del cliente queda con 5 enlaces (Inicio, Entreno, Nutrición, Perfil, Suscripción), el máximo que acordamos.
- **Archivos.** `lib/meal-plan.ts` (tipos, textos de comidas y días, totales), `components/meal-plan-view.tsx` y `components/meal-plan-card.tsx`.

Pruebas en el navegador:
- Natalia armó para Laura el plan "Déficit moderado": desayuno con 0,5 de avena y 2 huevos, y merienda con banano. El total en vivo dijo 333 de 2.000 kcal.
- Con 0 porciones de banano vio "Hay 1 campo por corregir" junto al campo. Lo corrigió y guardó; la tarjeta muestra 422 kcal.
- Laura ve su meta y el plan en "Mi nutrición" a 360 px, sin desplazamiento horizontal.
- Laura conserva ese plan como dato de prueba.

## 24. Comidas y cumplimiento (P13)

### 24.1 API (actividad P13-1, 1/12/2026)

Decisiones aprobadas el 1/12/2026 (`docs/casos-de-uso.md`, RF-21):
- Cumplimiento = consumido / meta × 100, con 2 decimales y sin tope, frente a la meta vigente **hoy**.
- Sin meta vigente, el cumplimiento es `null` ("Sin meta definida").
- La fecha sigue la regla de P10: no futura ni de hace más de 30 días.

Límites para atrapar errores: descripción hasta 200 caracteres; calorías enteras de 0 a 5.000 y cada macro de 0 a 500 g por comida.

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `POST /client/meals` | CLIENT + `requireActiveSubscription` | Guarda la comida (`MealLog`, con valores directos: decisión 6) y responde con el resumen de ese día (RF-20, paso 4) |
| `GET /client/meals?desde&hasta` | CLIENT (solo consulta) | Días con registros, del más reciente al más antiguo: comidas, totales y cumplimiento, con la meta usada |
| `GET /professional/clients/:clientId/meals?desde&hasta` | NUTRITIONIST + `requireAssignedClient` | Lo mismo para un cliente suyo (RF-21). El coach no tiene acceso |

El cumplimiento no se guarda: se calcula en la API, como la consulta `DailyMacroSummary` del modelo de datos. Si una meta tiene 0 g en un macro, ese porcentaje es `null`.

Orden en el código: la fecha de los registros (`recentDate`) y el rango del historial (`historyQuerySchema`) pasaron a `src/schemas/dates.ts`, compartidos con los entrenamientos de P10. Archivos nuevos: `src/schemas/meal-log.ts` y `src/routes/meal-logs.ts`.

Pruebas contra la API, con sesiones de Clerk: 24 casos correctos.
- Sin suscripción: 403.
- Laura, con meta de 2.000 kcal, registra desayuno y almuerzo. Totales 1.200 / 90 / 140,5 / 30 y cumplimiento 60 / 60 / 70,25 / 54,55 %.
- Un día con 2.500 kcal da 125 % (sin tope).
- Historial de 2 días con la suma correcta; un rango de un solo día trae solo ese día.
- Mario, sin meta, recibe cumplimiento `null`, y no ve lo de Laura.
- Natalia ve las comidas de Laura; Andrés (coach) y Beatriz reciben 403.
- Rechazos: fecha futura o de hace 31 días, calorías con decimales o de 5.001, 501 g, valores negativos, descripción vacía, tipo de comida inválido y rango invertido.
- Los entrenamientos conservan su mensaje de fecha.
- La prueba creó suscripciones temporales y borró todo al terminar.

### 24.2 Web (actividad P13-2)

- **Cliente.** En "Mi nutrición", el botón "Registrar comidas y ver mi cumplimiento" abre `/app/client/nutricion/comidas`:
  - **Formulario:** fecha (hoy por defecto, hasta 30 días atrás), comida, qué comió, calorías y macros, con el estándar de números.
  - **Al guardar:** vuelve con "Tu comida se guardó" y el resumen de ese día.
  - **Sin suscripción activa:** el formulario se reemplaza por el aviso y el enlace a "Mi suscripción".
  - **Historial:** filtro de fechas y, por día, barras de cumplimiento de calorías, proteína, carbohidratos y grasas. Cada barra muestra el número y el porcentaje en texto; pasa de 100 % sin romper el diseño. Sin meta: totales y "Sin meta definida".
- **Nutricionista.** Tarjeta "Comidas y cumplimiento" en el detalle del cliente (días registrados en 4 semanas y los 3 últimos con su porcentaje) y página `/app/nutritionist/clientes/[id]/comidas` con el mismo historial. El coach no la ve (RF-21 es del nutricionista).
- **Archivos.** `lib/meal-log.ts`, `components/meal-summary.tsx` (barras y lista por día, compartidas) y `components/meal-log-card.tsx`.

Pruebas en el navegador, con una suscripción de prueba para Laura que se borró al final:
- Laura escribió "520.5" kcal y vio "Escribe las calorías sin decimales" junto al campo. Corrigió a 520 y guardó.
- El resumen del día muestra 520 de 2.000 kcal (26 %), 25 de 150 g de proteína (16,67 %), 70,5 de 200 g de carbohidratos (35,25 %) y 14 de 55 g de grasas (25,45 %).
- A 360 px no hay desplazamiento horizontal. "Carbohidratos (g)" partía la etiqueta en dos líneas: "en gramos" pasó a la ayuda.
- Natalia ve la tarjeta y el historial de Laura con los mismos porcentajes.
- Laura conserva esa comida como dato de prueba.

## 25. Check-ins semanales (P16)

### 25.1 API (actividad P16-1, 1/12/2026)

Decisiones aprobadas el 1/12/2026:
- Se puede enviar el check-in de la semana actual o de la anterior; la API calcula el lunes en hora de Costa Rica.
- Se puede seguir comentando un check-in ya revisado; `reviewed_at` guarda la primera revisión.

Rangos del modelo de datos (propuestos) y CHECK de la migración 4: peso 30–300 kg, cintura 40–250 cm, sueño 0–24 h, pasos promedio por día 0–100.000, adherencia 0–100 y ánimo 1–5. Todos son opcionales y siguen el estándar de números ("62,5", "8.500").

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `POST /client/check-ins` | CLIENT + `requireActiveSubscription` | Crea el check-in con estado `SUBMITTED` para `week: current` o `previous`. Duplicado de semana (RF-23, 3a): 409 `CHECKIN_DUPLICATE`, que se revisa antes y también con el índice único |
| `GET /client/check-ins` | CLIENT (solo consulta) | Historial con comentarios (autor y rol) y el lunes de la semana actual |
| `GET /professional/clients/:clientId/check-ins` | COACH o NUTRITIONIST + `requireAssignedClient` | Historial de un cliente suyo (RF-24) |
| `GET /professional/check-ins/pendientes` | COACH o NUTRITIONIST | Check-ins `SUBMITTED` de todos sus clientes asignados (RF-25, paso 1) |
| `GET /professional/check-ins/:checkInId` | COACH o NUTRITIONIST | Detalle, si el cliente es suyo; si no, 403 (no 404, para no revelar que existe) |
| `POST /professional/check-ins/:checkInId/comments` | COACH o NUTRITIONIST | En una transacción guarda el comentario y pone `REVIEWED` |

`src/dates.ts` suma `mondayOf`. Archivos nuevos: `src/schemas/check-in.ts` y `src/routes/check-ins.ts`.

Pruebas contra la API, con sesiones de Clerk: 31 casos correctos.
- Sin suscripción: 403.
- Laura envía el de esta semana con "62,5" kg y "8.500" pasos; un segundo envío de la misma semana da 409. Envía el de la semana anterior con campos vacíos.
- El historial sale ordenado.
- Rechazos con mensaje claro: peso 25, sueño 25, pasos con decimales, adherencia 101, ánimo 0 o 6, semana inválida y "abc".
- Andrés y Natalia ven los check-ins de Laura; Beatriz recibe 403 al listar, abrir y comentar.
- Andrés tiene 2 pendientes. Al comentar, el check-in pasa a revisado y sale de pendientes. Natalia comenta después y `reviewed_at` no cambia.
- Laura ve los comentarios con autor y rol, y no puede comentar.
- La prueba borró sus datos.

Problema resuelto (28): con `z.union([...]).pipe(...)`, un texto como "abc" en una medida opcional devolvía "Invalid input" (el mensaje genérico de Zod, en inglés). La medida opcional ahora se valida en un solo `transform` con `parseLocaleNumber` y siempre da un mensaje en español.

### 25.2 Web (actividad P16-2)

- **Cliente.**
  - `/app/client/check-ins` muestra el estado de esta semana ("Enviar check-in" o la píldora Enviado / Revisado) y el historial con los comentarios de sus profesionales (autor, rol y fecha).
  - `/app/client/check-ins/nuevo` tiene el formulario: semana (esta o la anterior; las ya enviadas salen deshabilitadas), peso, cintura, sueño, pasos, adherencia, ánimo de 1 a 5 con texto ("4 · Bien") y notas. Todo es opcional menos la semana.
  - Sin suscripción activa, aviso con enlace a "Mi suscripción".
- **Menú del cliente.** La barra inferior del celular ya tenía 5 enlaces. Se resolvió así, como propuesta (README de actividades): "Mis check-ins" está en el menú lateral, pero no en la barra inferior (`bottom: false` en `linksByRole`). En el celular se llega desde la tarjeta "Check-in semanal" del inicio.
- **Coach y nutricionista.**
  - Menú con "Mis clientes" y "Check-ins por revisar" (ahora tienen barra inferior en el celular).
  - La página de pendientes lista los check-ins sin comentar de todos sus clientes, o "Todo al día".
  - El detalle muestra lo que reportó el cliente, los comentarios y el formulario "Comentar y marcar revisado".
  - En el detalle del cliente, sección "Check-ins" con los 3 últimos.
- **Resaltado del menú.** `app-nav.tsx` ahora resalta el enlace de ruta más larga que coincide: `/app/coach/check-ins` resalta "Check-ins" y no "Mis clientes".
- **Archivos.** `lib/check-in.ts`, `lib/check-in-actions.ts` (Server Action compartida por los dos roles), `components/check-in-view.tsx`, `check-in-comment-form.tsx` y `check-in-pages.tsx`, y `CheckInStatusPill` en `status-pill.tsx`.

Pruebas en el navegador, con una suscripción de prueba para Laura que se borró al final:
- Laura envió el check-in de esta semana con sueño 30 h y vio "Escribe las horas de sueño entre 0 y 24 h" junto al campo. Corrigió a 7,5 y lo envió: "62.3" quedó 62,30 kg y "9200" quedó 9.200 pasos.
- Andrés lo vio en "Check-ins por revisar", lo comentó y quedó "Revisado"; su lista pasó a "Todo al día".
- Laura ve el comentario en su historial a 360 px, sin desplazamiento horizontal.
- Laura conserva ese check-in como dato de prueba.

## 26. Mensajes (P17)

### 26.1 API (actividad P17-1, 1/12/2026)

Decisiones aprobadas el 1/12/2026:
- El cliente sin suscripción activa puede leer pero no enviar.
- Si la asignación terminó, el cliente sigue viendo el historial, pero nadie puede escribir.
- Mensajes de hasta 2.000 caracteres.
- Sin tiempo real: la web consulta cada pocos segundos.

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `GET /conversations` | CLIENT, COACH o NUTRITIONIST | Una fila por pareja con asignación vigente (aunque no tenga mensajes) y, para el cliente, las de asignaciones terminadas con historial (`assigned: false`). Trae el otro participante, el último mensaje y los no leídos |
| `GET /conversations/:otherId/messages?antes=` | los mismos | Los últimos 50 mensajes (o los anteriores a `antes`), del más viejo al más nuevo, con `canWrite` y el motivo si no puede escribir. Marca como vistos los recibidos (RF-26, paso 4) |
| `POST /conversations/:otherId/messages` | los mismos | Crea o reutiliza la conversación (`upsert` por la pareja) y guarda el mensaje. Si no puede escribir: 403 `CANNOT_WRITE` con el motivo |

Seguridad: la pareja se arma con `req.profile` y el id del otro, y la API decide quién es el cliente y quién el profesional según los roles. Cliente con cliente, profesional con profesional, administradores o ids inválidos: 403. Para leer o escribir se exige asignación vigente; el cliente solo puede leer el historial de una asignación terminada. Archivo nuevo: `src/routes/messages.ts`.

Pruebas contra la API, con sesiones de Clerk: 25 casos correctos.
- Lista inicial con Andrés y Natalia.
- Sin suscripción: lee pero no envía.
- Envío y respuesta; no leídos y "visto"; una sola conversación por pareja.
- 403 para Beatriz, cliente con cliente, profesional con profesional e id inválido.
- Mensaje vacío o de 2.001 caracteres: 400.
- Paginación de 50 con `antes`.
- Asignación terminada: Laura ve el historial sin poder escribir y Andrés recibe 403.
- La prueba restauró la asignación y borró las conversaciones.

### 26.2 Web (actividad P17-2)

- **Una sola sección para los tres roles:** `/app/mensajes` (lista) y `/app/mensajes/[otherId]` (conversación). La API decide con quién puede hablar cada uno, así que no hace falta una copia por rol.
- **Lista:** cada conversación posible con el otro participante y su rol, el último mensaje ("Tú: …"), la hora y los no leídos ("1 nuevo"). Una asignación terminada dice "solo lectura".
- **Conversación:**
  - burbujas (propias a la derecha), hora de Costa Rica y "Visto" bajo el último mensaje propio leído;
  - "Ver mensajes anteriores" para pasar de 50;
  - Enter envía y Shift + Enter hace un salto de línea;
  - si no puede escribir (sin suscripción o sin asignación), se muestra el motivo en lugar del cuadro de texto.
- **Actualización:** la conversación consulta cada 5 segundos mientras está abierta (decisión: sin tiempo real). El componente `"use client"` no puede importar `lib/api.ts`, así que habla con la API a través de una ruta de Next, `app/api/conversations/[otherId]/messages/route.ts`, que agrega el token de la sesión y devuelve la respuesta tal cual.
- **Menú:**
  - El cliente tiene "Mensajes" en la barra inferior. "Mi suscripción" pasa a solo el menú lateral (`bottom: false`) y en el celular se llega desde la tarjeta del inicio.
  - Coach y nutricionista tienen "Mensajes" como tercer enlace.
- **Archivos:** `lib/messages.ts`, `app/app/mensajes/` y la ruta de `app/api/`.

Pruebas en el navegador, con una suscripción de prueba para Laura que se borró al final:
- Laura escribió a Andrés con Enter.
- Con la conversación abierta, un mensaje de Andrés (insertado en la base) apareció solo en unos 5 segundos.
- Andrés vio "1 nuevo" en su lista. Al abrir la conversación, su respuesta mostraba "Visto" porque Laura ya la había leído.
- A 360 px no hay desplazamiento horizontal.
- Laura conserva esa conversación como dato de prueba.

## 27. Citas (P17)

### 27.1 API (actividad P17-3, 1/12/2026)

Transiciones aprobadas el 1/12/2026 (`docs/casos-de-uso.md`, RF-28):
- Programada → Confirmada, solo por el cliente.
- Programada o Confirmada → Cancelada, por cualquiera de los dos.
- Confirmada → Completada, solo por el profesional y cuando la hora ya pasó.
- Cancelada y Completada son finales.

Otras reglas:
- Duración de 1 a 240 minutos (30 por defecto).
- Tipos propuestos: entrenamiento, nutrición y seguimiento.
- No se validan choques de horario, porque RF-27 no lo pide.

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `POST /professional/clients/:clientId/appointments` | COACH o NUTRITIONIST + `requireAssignedClient` | Agenda la cita con estado `SCHEDULED`. `startsAt` tiene que ser futura (RF-27, 2a) |
| `GET /appointments?desde&hasta` | CLIENT, COACH o NUTRITIONIST | Citas donde participa, de la más próxima a la más lejana, con el otro participante y `allowedStatuses`: los cambios que puede hacer ahora |
| `PATCH /appointments/:id/status` | participantes | Cambia el estado. Quien no participa recibe 403 (RF-28, 2a). Una transición no permitida, de otro lado o un "completada" antes de la hora da 409 `INVALID_TRANSITION` con un mensaje claro (RF-28, 3a). Solo actualiza si el estado no cambió mientras tanto |

**Hora:** la web manda la hora de Costa Rica ("AAAA-MM-DDTHH:mm", como un `<input type="datetime-local">`). La API la interpreta en UTC−6 (`parseCostaRicaDateTime` en `src/dates.ts`) y la guarda en `timestamptz`. Archivos nuevos: `src/schemas/appointment.ts` (incluye la tabla `TRANSITIONS`) y `src/routes/appointments.ts`.

Pruebas contra la API, con sesiones de Clerk: 29 casos correctos.
- Agendar mañana; la hora se guarda en Costa Rica.
- Validaciones: fecha pasada o inválida, duración 0 o 241, tipo inválido.
- 403 para Beatriz y para el cliente al agendar.
- La agenda de cada participante, con los cambios que puede hacer.
- Recorrido completo: Natalia no puede confirmar; Laura confirma; completar antes de la hora da 409; ya pasada, Natalia la completa; Completada → Cancelada da 409.
- Cancelada → Confirmada da 409.
- Filtro `?desde`.
- La prueba borró sus citas.

### 27.2 Web (actividad P17-4)

- **Agenda `/app/citas`, la misma para los tres roles:**
  - "Próximas y pendientes": incluye las que ya pasaron pero tienen algo por hacer, como marcar completada.
  - "Anteriores".
  - Cada cita muestra la fecha y la hora de Costa Rica ("jueves, 3 de diciembre, 10:30 a. m."), el tipo, la duración, el otro participante, el estado (píldora) y las notas.
  - Solo aparecen los botones de los cambios que la API permite a quien mira (Confirmar, Cancelar, Marcar completada). Cancelar pide confirmación.
- **Profesional:**
  - Tarjeta "Citas" en el detalle del cliente, con sus próximas citas con ese cliente y "Agendar cita".
  - El botón abre `/app/<rol>/clientes/[id]/cita`: fecha y hora (`datetime-local`, mínimo ahora), tipo (entrenamiento para el coach y nutrición para el nutricionista por defecto), duración y notas.
- **Cliente:**
  - Tarjeta "Próxima cita" en el inicio ("por confirmar" si está programada).
  - "Citas" va en el menú lateral; en el celular se llega desde esa tarjeta (la barra inferior ya tiene 5 enlaces).
- **Coach y nutricionista:** "Citas" como cuarto enlace de su menú.
- **Ajuste en la API:** con la fecha vacía ahora se dice "Elige la fecha y la hora".
- **React:** el lint no permite llamar a `Date.now()` mientras se dibuja un componente. Las comparaciones con la hora actual quedaron en `lib/appointment.ts` (`splitAppointments`, `nextAppointment`, `upcomingWith`).
- **Archivos:** `lib/appointment.ts`, `lib/appointment-actions.ts` (Server Actions), `components/appointment-actions.tsx`, `appointment-form.tsx` y `appointment-pages.tsx`, `AppointmentStatusPill` y `CalendarIcon`.

Pruebas en el navegador:
- Natalia envió el formulario sin fecha y vio el error. Agendó para Laura el jueves 3 a las 10:30 a. m.; su tarjeta muestra la cita como "Programada" a esa hora.
- Laura la ve en "Próxima cita" del inicio ("por confirmar").
- En "Citas" (360 px), Laura la confirmó; quedó "Confirmada" y solo con "Cancelar".
- Laura conserva esa cita como dato de prueba.

## 28. PDF de los planes (P14, actividad P14-1, 1/12/2026)

Decisión aprobada el 1/12/2026: **pdfmake en la API**, donde están los datos y los permisos. Se instaló `pdfmake` 0.2.23 (con `@types/pdfmake` 0.2.12) en `apps/api`. Se eligió la serie 0.2 porque tiene la forma conocida de generar PDF en Node (`PdfPrinter`); se fijó una versión de enero de 2026. Se usan las fuentes estándar del PDF (Helvetica): no hay que cargar archivos de fuentes y cubren el español.

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `GET /client/pdf/plan-entrenamiento` y `/client/pdf/plan-alimenticio` | CLIENT | PDF de su plan activo; 404 con mensaje si no tiene |
| `GET /professional/clients/:clientId/pdf/plan-entrenamiento` | COACH + `requireAssignedClient` | PDF del plan de entrenamiento de un cliente suyo |
| `GET /professional/clients/:clientId/pdf/plan-alimenticio` | NUTRITIONIST o COACH + `requireAssignedClient` | PDF del plan alimenticio de un cliente suyo |

**Contenido del PDF:**
- Encabezado con los colores de la guía, el cliente, quién lo preparó y cuándo.
- El plan completo por día: ejercicios con series, repeticiones, RIR, descanso y tempo; o comidas con alimentos, porciones y kcal, más la meta diaria y el total de cada día.
- Pie con la fecha de generación y el número de página.
- Los números siguen el estándar ("2.000 kcal", "0,50 × 100 g").
- Se descarga como archivo (`Content-Disposition: attachment`).

**Web:**
- Botón "Descargar PDF" en "Mi entrenamiento" y "Mi nutrición" del cliente, y "PDF" en las tarjetas de plan del detalle del cliente (coach y nutricionista). Solo aparecen si hay plan.
- La descarga pasa por la ruta de Next `app/api/pdf/[kind]/route.ts`, que agrega el token y devuelve el archivo (solo acepta los dos tipos y un `cliente` con forma de uuid).
- Archivos de la API: `src/pdf.ts` (documentos y envío) y `src/routes/pdfs.ts`. `findActivePlan` y los DTO de los planes se exportan para reutilizarlos.

**Pruebas:**
- Contra la API, con sesiones de Clerk: 11 casos correctos.
  - Laura descarga los dos PDF.
  - Andrés descarga los dos de Laura; Natalia, el alimenticio.
  - Natalia no puede bajar el de entrenamiento; Beatriz y Laura reciben 403 en la ruta de profesional.
  - Mario, sin plan, recibe 404 con mensaje.
- Se revisaron los dos PDF: texto, tildes y números correctos.
- En el navegador, las rutas de Next devuelven `application/pdf` a Laura y a Andrés, y 403 a Laura en la de profesional.

### 25.3 Fotos del check-in (actividad P16-3, 1/12/2026)

Decisión aprobada el 1/12/2026:
- Las fotos se guardan en una carpeta local de la API, **`apps/api/uploads/check-ins/<check-in>/<uuid>.<ext>`**, ignorada por Git (`.gitignore`).
- La base solo guarda la referencia (`CheckInPhoto.storage_key`).
- Son fotos corporales (RNF-05): nunca son públicas.
- Para un despliegue real habrá que pasar a un servicio de archivos.

| Ruta | Rol | Qué hace |
| --- | --- | --- |
| `POST /client/check-ins/:checkInId/photos?angulo=` | CLIENT dueño del check-in + `requireActiveSubscription` | Recibe la imagen como cuerpo (no JSON; va antes de `express.json()`). Revisa el tipo real por los primeros bytes: JPG, PNG o WEBP, o 415. Máximo 5 MB (413 con mensaje), hasta 3 fotos (409) y ángulo frente, lado o espalda (400). El nombre del archivo es aleatorio |
| `DELETE /client/check-ins/:checkInId/photos/:photoId` | CLIENT dueño | Borra la foto y el archivo |
| `GET /check-in-photos/:photoId` | el cliente dueño o un profesional asignado | Devuelve la imagen con `Cache-Control: private, no-store`. Cualquier otro: 403. Además comprueba que la ruta quede dentro de la carpeta |

El historial de check-ins (cliente y profesional) trae ahora `photos` (id, ángulo y fecha).

**Web:**
- En el historial del cliente, cada check-in muestra sus fotos y un cargador: ángulo, archivo y "Subir foto", con "Borrar" en cada una y el aviso "Solo las ven tu coach y tu nutricionista".
- El profesional ve las miniaturas en el detalle del check-in.
- Las imágenes y la subida pasan por rutas de Next (`app/api/check-in-photos/[photoId]` y `app/api/check-ins/[checkInId]/photos`) que agregan el token.
- Archivos: `src/routes/check-in-photos.ts` en la API; `components/check-in-photos.tsx` en la web.

**Pruebas:**
- Contra la API, con sesiones de Clerk: 21 casos correctos.
  - Sin suscripción: 403.
  - Sube PNG, JPG y WEBP en carpeta con nombre aleatorio. Una cuarta foto da 409.
  - Rechazos: ángulo inválido, texto que dice ser PNG, más de 5 MB, cuerpo vacío y subir a un check-in ajeno.
  - Ven la foto el dueño y sus dos profesionales; otro coach y otra clienta reciben 403.
  - Al borrar, también se borra el archivo.
  - La prueba borró sus datos y su carpeta.
- En el navegador (Laura con una suscripción de prueba que se borró al final):
  - Una imagen subida por la misma ruta que usa el botón se muestra como miniatura "Frente".
  - "Subir foto" sin archivo dice "Elige una foto."
  - Andrés ve la miniatura en el detalle del check-in, sin cargador ni "Borrar".
  - La herramienta del navegador no puede elegir un archivo del disco, así que esa parte del botón se probó con una imagen generada en la página.
- Laura conserva esa foto de prueba, que queda en `apps/api/uploads/` (fuera de Git).

## 29. Pruebas y cierre (P18, actividad P18-1, 1 a 3/12/2026)

Resumen por RF y RNF en `docs/pruebas-aceptacion.md`.

### 29.1 Prueba automática de acceso (RF-06, RNF-01, RNF-02)

`apps/api/scripts/check-access.ts`, comando `pnpm dev:check-access` (con la API encendida). Recorre 41 rutas privadas sin sesión y con las 5 cuentas de prueba:

- sin sesión, toda ruta privada responde 401;
- quien no tiene permiso recibe 403 (nunca 2xx ni 400: no llega a validar los datos);
- quien sí tiene permiso no recibe 401 ni 403.

No cambia datos: las escrituras van con cuerpo vacío. Resultado del 1/12/2026: **246 comprobaciones, todas correctas**.

### 29.2 Búsqueda de secretos (RNF-03)

Sin hallazgos:

- `.env` está ignorado; solo se versiona `.env.example`.
- No hay claves `sk_`, `pk_`, `whsec_` ni `ghp_` en el código ni en el historial de Git (`git log -p --all`).
- Las únicas URL con clave son ejemplos (`cambiar_esta_clave`) o la base temporal del CI (`culturismo_ci`).

### 29.3 Respaldo y restauración (RNF-13, pregunta abierta 14)

- `pnpm db:backup` (`apps/api/scripts/backup-db.ts`): `pg_dump -Fc` dentro del contenedor y `docker cp` a `backups/culturismo_<fecha>_<hora>.dump`. Se usa `docker cp` y no una redirección de la consola porque PowerShell daña los archivos binarios.
- `pnpm db:restore <archivo> --db <base>` (`apps/api/scripts/restore-db.ts`): crea la base si no existe y ejecuta `pg_restore --clean --if-exists --no-owner --single-transaction`. Sobre la base principal exige `--confirmar`.
- `backups/` está en `.gitignore`.
- Prueba: respaldo de 68 KB; restaurado dos veces en `culturismo_prueba_restore` (la segunda sobre la primera, para probar `--clean`); las 28 tablas con la misma cantidad de filas que la original; las pruebas SQL de A a D sobre la copia sin ninguna `FALLA`; luego se borró la copia.
- Se encontró y corrigió un error del propio script: sin `--db`, tomaba el primer argumento como nombre de la base.
- Documentado en `guia-instalacion.md`, sección 8. Queda para el despliegue programar el respaldo diario.

### 29.4 Instalación desde cero (RNF-11, pregunta abierta 17)

Clon de la rama desde GitHub en una carpeta temporal, con los mismos pasos del CI:

| Paso | Resultado |
| --- | --- |
| `pnpm install --frozen-lockfile` | 14,8 s, sin pedir `approve-builds` |
| `prisma generate` | Correcto |
| `typecheck` de la API | Sin errores |
| `lint` de la web | Sin errores |
| `tsc --noEmit` de la web | Sin errores |
| `build` de la API | Sin errores |

Total: 39 s. La base desde cero (las 5 migraciones con `migrate deploy` y `db:test`) la prueba el CI en cada PR. No se levantó un segundo contenedor porque usaría el mismo nombre (`culturismo_db`) y el mismo puerto.

En la guía se corrigió lo que había quedado viejo: `/sign-up` ya no registra, la web no muestra la página de bienvenida de Next.js, faltaba `pnpm db:seed` y faltaban los comandos de respaldo y la prueba de acceso.

### 29.5 Pantallas de 360 a 1920 px (RNF-08)

Se cargó cada pantalla en un marco de 360, 768, 1280 y 1920 px de ancho con la sesión de cada rol (entrada con `signInTokens`) y se midió el `scrollWidth` del documento: 34 pantallas, 136 mediciones (detalle en `pruebas-aceptacion.md`, sección 4). Para el administrador se creó un ADMIN de prueba (`admin.prueba+clerk_test`), que se borró al terminar; la cuenta ADMIN de quien lidera no se usó.

**Error encontrado:** a 768 px, "Mis clientes" del coach y de la nutricionista estiraba la página a 940 px. La causa era el texto `sr-only` del encabezado de la última columna: es `position: absolute` y el contenedor con `overflow-x-auto` no era `relative`, así que no lo recortaba. Corrección en su propio PR (#23, rama `fix/p18-tabla-clientes-768`): `relative` en el contenedor. Medido de nuevo: 768 px exactos a 768, 1024 y 1280.

### 29.6 Pendiente (QA manual de quien lidera)

- Chrome, Edge y Firefox (RNF-09) y un celular real.
- Subir una foto real al check-in con el botón.
- Revisar los valores de `Food` contra la tabla del INCAP (están tomados de USDA).
- Precio final del plan (pregunta abierta 10) y acceso al repositorio para el grupo (pregunta abierta 16).
- RNF-06 (carga) y la programación del respaldo diario quedan para cuando exista un entorno de demostración.

## 30. Contenido gráfico de las páginas públicas (P19, actividad P19-1, 5/12/2026)

Al revisar la rúbrica de la entrega final se vio que los criterios 3 (gráficos originales) y 4 (galería, video, noticias, redes, correos) pedían cosas que no están en los RF. Quien lidera decidió hacer solo lo sencillo que no cambia los requerimientos ni el stack, y consultar al profesor el resto.

Hecho:

- **Logo** original en SVG (`components/logo.tsx`) en el encabezado público, el pie y el menú de `/app`; `app/icon.svg` como ícono de la pestaña (se borró el `favicon.ico` de Next.js).
- Se borraron los SVG de ejemplo de `apps/web/public/`.
- **Banner** y **galería** de 7 ilustraciones en `/servicios`, con vista ampliada en un `<dialog>` (botones, flechas del teclado y Esc).
- **Novedades y consejos** en la portada (3 artículos fijos con "Leer más") y el enlace "Novedades" en el menú.
- **Redes sociales** en el pie, con enlaces provisionales.

Pruebas en el navegador:

- `/`, `/servicios` y `/aplicar` sin desborde a 360, 768, 1024, 1280 y 1920 px.
- Con el enlace nuevo, el encabezado se partía en dos líneas entre 768 y 1279 px. Ahora los enlaces se muestran desde 1280 px; antes van en el menú desplegable. El encabezado mide 76 px en todos los anchos de computadora.
- La galería abre, pasa de "1 de 7" a "2 de 7" con la flecha y se cierra con Esc. En pantallas bajas la imagen ampliada se limita al 55 % del alto.
- El menú de `/app` con el logo nuevo no se vio en el navegador (Docker estaba apagado); solo pasó tipos y lint.

## 31. Correo de aviso a los administradores (P20, actividad P20-1, 7/12/2026)

Respuesta del profesor del 5/12/2026 a las consultas de la rúbrica (CLAUDE.md, preguntas 28 a 31):

- Se pueden usar las herramientas que el equipo quiera (React, Next.js y Tailwind cuentan).
- Algo debe enviar correos, por ejemplo un aviso de control a los administradores.
- No hace falta carro de compras: la suscripción con Stripe sirve.
- Los "ejemplos del día del proyecto" son pruebas en vivo sobre lo hecho: lo importante es que no haya errores básicos.

Hecho:

- `nodemailer` 8.0.11 (con `@types/nodemailer` 8.0.2) en `apps/api`. Es el equivalente de `SmtpClient` de .NET. Se fijó la serie 8 porque los tipos publicados son de esa serie.
- `src/mail.ts`:
  - `sendMail` nunca lanza errores: si falla, solo lo anota en la consola;
  - `notifyAdminsNewLead` envía el aviso a todos los `Profile` con rol `ADMIN` activos, con los datos de la solicitud (escapados en el HTML), la fecha en hora de Costa Rica y el botón "Ver solicitudes".
- `POST /leads` (RF-02) llama al aviso **después** de responder, para que la persona no espere al servidor de correo.
- Variables nuevas, todas opcionales: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` y `MAIL_FROM`. Sin `SMTP_HOST` y fuera de producción se usa una cuenta de prueba de Ethereal y la consola muestra el enlace de vista previa. `.env.example` no se puede editar desde la sesión: quien lidera agrega esas líneas (sin valores reales).

Pruebas (API encendida, sin `SMTP_HOST`):

- `POST /leads` respondió 201 y la consola mostró "Enviado a 1 destinatario(s)" con el enlace de Ethereal.
- El correo llegó a la cuenta ADMIN con asunto, tabla de datos, fecha "7 de diciembre de 2026 a las 9:54 p. m." y botón.
- Las tildes llegan bien.
- Un mensaje con `<b>Hola</b>` se muestra como texto, no como HTML.
- Las lesiones y el mensaje vacíos salen como "—".
- Una prueba con `curl` desde Git Bash guardó "años" con un carácter roto: era la codificación de la consola, no la API. Con el cuerpo en un archivo UTF-8 llegó bien.
- Se borraron las solicitudes de prueba.

## 32. QA general antes de la entrega final (8/12/2026)

Pruebas que se corrieron:

- Tipos y lint de la API y la web, sin errores. `pnpm db:test`: 88 restricciones OK. `pnpm dev:check-access`: 246 comprobaciones OK.
- Un script temporal de 133 pruebas funcionales de la API con las cuentas +clerk_test, todas OK. Cubrió:
  - solicitudes e invitaciones;
  - administración;
  - el bloqueo sin suscripción;
  - los planes (y su reemplazo), entrenamientos, meta, plan alimenticio y comidas;
  - check-ins, comentarios y fotos;
  - mensajes con "Visto";
  - citas con todas sus transiciones;
  - un profesional desactivado.
  Los datos de prueba se borraron.
- En el navegador:
  - todas las páginas del cliente cargan;
  - las de otros roles muestran "Acceso denegado";
  - registrar un entrenamiento convierte "62.5" en "62,5" y valida el rango.
- Una revisión del código buscó errores lógicos.

Errores corregidos:

- **Números enteros (alto).** En calorías, pasos y adherencia, teclear "10.000" tecla por tecla dejaba "10,000", porque el punto se toma como coma decimal. La API lo leía como 10 y lo guardaba sin aviso.
  - La web usa `formatIntegerInput` en esos campos: los puntos solo agrupan miles.
  - La API rechaza la coma en campos enteros (`wholeNumberText` y la revisión del check-in).
- **Mensajes:** el cliente perdía el historial con un profesional que fue reasignado y luego desactivado. Ahora lo puede leer, pero no escribir.
- **Mensajes:** Enter dos veces seguidas enviaba el mensaje dos veces.
- **Profesionales:** vaciar el teléfono al editar no lo borraba.
- **Registro:** quien abría la invitación con otra cuenta abierta quedaba sin salida. Ahora tiene "Cerrar sesión y volver a la invitación".
- **API:** un error no previsto respondía HTML con la pila. Ahora responde JSON sin detalles.
- **Fechas:** el saludo del cliente y las fechas de las solicitudes usan la hora de Costa Rica aunque el servidor esté en UTC.

Quedan anotados, sin corregir (riesgo bajo para la demostración):

- dos fotos subidas a la vez pueden pasar el límite de 3;
- Stripe `unpaid` se trata como `PAST_DUE` y conserva el acceso;
- una cita sigue activa si cambia la asignación;
- cuando un profesional comenta un check-in, sale de "por revisar" también para el otro.
