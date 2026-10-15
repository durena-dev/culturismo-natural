# Bitácora de configuración del entorno (P0, P1 y P2)

Registro de lo que se hizo para dejar listo el repositorio nuevo de **Culturismo Natural**, en el orden real en que ocurrió, con los problemas que aparecieron y cómo se resolvieron. Corresponde a los pasos **P0** (entorno operativo), **P1** (repo nuevo y estructura base) y **P2** (base de datos del Módulo A con Prisma, sección 11) de `docs/plan-desarrollo.md`.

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
| Prueba en equipo limpio (RNF-11) | **Por verificar** | Falta clonar en otra carpeta o con otra persona |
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
- ~~Aprobar las decisiones abiertas de `docs/modelo-datos.md` para comenzar el P2~~. Hecho; P2 completado (sección 11). Sigue el **P3** (autenticación con Clerk).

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
