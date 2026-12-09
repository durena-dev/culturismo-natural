# Guía de colaboración: Culturismo Natural

Cómo se suma alguien del equipo al desarrollo, con cualquier herramienta (VS Code, Codex, Claude
Code). Desde noviembre de 2026 **cada actividad va en su propia rama y su propio PR**, y quien
lidera el proyecto lo revisa antes de unirlo a `main`.

**Desde el 8/12/2026 el repositorio es público y `main` está protegida** (GitHub → *Settings* →
*Branches*):

- nadie puede hacer `git push` directo a `main`: todo cambio entra por un PR;
- el PR necesita el CI en verde (`verificar`) y **una aprobación** de quien lidera;
- las conversaciones de la revisión deben quedar resueltas, y un `push` nuevo anula la aprobación;
- no se permite `push --force` ni borrar `main`.

Quien lidera es administradora del repositorio y puede unir sus propios PR sin aprobación de otra
persona (`gh pr merge --admin`), pero siempre con el CI en verde.

## 1. Primera vez: acceso y entorno

1. **Acceso al repo.** Quien administra el repo te agrega en GitHub → *Settings* → *Collaborators*.
   Acepta la invitación que llega a tu correo.
2. **Clonar:**

   ```
   git clone https://github.com/durena-dev/culturismo-natural.git
   cd culturismo-natural
   ```

3. **Levantar el proyecto** siguiendo `docs/guia-instalacion.md` (secciones 1 a 3). Resumen:

   ```
   pnpm install
   Copy-Item .env.example .env      # luego llenar las claves
   pnpm db:up
   pnpm db:migrate
   pnpm db:seed
   pnpm dev
   ```

4. **Tus propias cuentas de Clerk y Stripe (recomendado).** Crea tu aplicación gratis en
   dashboard.clerk.com (instancia *Development*, con correo y contraseña) y tu sandbox en
   Stripe, y pon esas claves en tu `.env`. Así tus usuarios de prueba no chocan con los de otra
   persona: cada quien tiene su propia base local, y si comparten Clerk los mismos correos de
   prueba ya existirían.
5. **Tu cuenta de administrador.** Regístrate en `/sign-in` (la primera vez, desde el panel de
   Clerk → *Users* → *Create user*), entra a `/app`, copia tu Id de Clerk (`user_...`) y corre
   `pnpm dev:profile <tu Id> ADMIN`.
6. **Datos de prueba.** `pnpm dev:reset --confirmar` crea 2 coaches, 1 nutricionista y 2 clientes
   con correos `+clerk_test` y sus asignaciones; `pnpm dev:password "<tu clave>"` les pone una
   contraseña. Con correos `+clerk_test`, el código de verificación de Clerk es siempre `424242`.

## 2. Cómo trabajar una actividad

Las actividades de P9 a P18 ya están escritas en `docs/actividades/`, una ficha por PR (por
ejemplo `P11-1-carga-food.md`), con la rama, el alcance y cuándo está lista. Quien lidera
asigna una por su código ("haz la P11-1") y actualiza la tabla del `README.md` de esa carpeta.

Cada actividad sigue estos pasos:

1. **Partir de `main` actualizado:**

   ```
   git switch main
   git pull
   git switch -c feat/p11-carga-food
   ```

   Nombres de rama: `feat/<paso>-<tema>`, `fix/<tema>`, `docs/<tema>`.

2. **Programar** solo lo que pide la actividad. Si usas Codex, empieza cada tarea con algo así:

   > Lee AGENTS.md y docs/actividades/<ficha de la actividad>. Haz esa actividad: muéstrame el
   > plan antes de programar. Trabaja en la rama actual; no toques `main`.

3. **Comprobar** antes de subir:

   ```
   pnpm --filter @culturismo/api typecheck
   pnpm --filter @culturismo/web lint
   pnpm --filter @culturismo/web exec tsc --noEmit
   pnpm db:test
   ```

   Y probar en el navegador, también en ancho de celular.

4. **Commits** pequeños, en español, con prefijo: `feat:`, `fix:`, `docs:`, `chore:`.
   Ejemplo: `feat(db): cargar el catálogo inicial de Food`. Nunca subas `.env`.

5. **Subir y abrir el PR:**

   ```
   git push -u origin feat/p11-carga-food
   ```

   En GitHub aparece el botón *Compare & pull request*. Llena la plantilla: qué se hizo, cómo
   probarlo y capturas si hay pantallas.

6. **Revisión.** El CI corre solo (tipos, lint, migraciones en una base limpia y pruebas de
   restricciones); debe quedar en verde. Quien lidera revisa y deja comentarios; corriges en la
   misma rama (`git push` de nuevo) hasta que se apruebe (cada `push` nuevo pide aprobar otra vez). **Quien lidera hace el merge**, no
   quien abrió el PR.

7. **Después del merge:** `git switch main`, `git pull`, y la siguiente actividad en una rama
   nueva.

## 3. Reglas para no pisarse

- **Migraciones: una a la vez.** Prisma ordena las migraciones por fecha. Antes de crear una,
  actualiza tu rama (`git pull origin main`). Si mientras tu PR está abierto se une otra
  migración a `main`, avisa: hay que regenerar la tuya para que quede después. Nunca edites una
  migración que ya está en `main`.
- **Archivos compartidos** (`apps/api/src/index.ts`, `app-nav.tsx`, `schema.prisma`, los
  documentos de `docs/`): cambios pequeños y solo en tu sección, para que los conflictos sean
  fáciles de resolver.
- **Conflictos:** `git pull origin main` en tu rama, resuelve los archivos marcados, prueba de
  nuevo y `git push`. Si no estás seguro, pregunta antes de resolver.
- **Una actividad por PR.** Lo que encuentres fuera de alcance va en "Pendientes" del PR.
- **No inventar requisitos:** lo que no esté en `docs/` se pregunta; las dudas van en el PR.

## 4. Qué revisa quien lidera en cada PR

La lista de la plantilla del PR: alcance, seguridad (`requireRole`, `hasActiveAssignment`,
`req.profile`), validación con Zod, migración y su prueba, estándar de números, estilo de
`ui.ts`, interfaz responsiva, secretos y documentación al día.
