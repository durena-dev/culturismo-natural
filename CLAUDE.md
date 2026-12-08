# Culturismo Natural

Plataforma web de asesoría personalizada en entrenamiento y nutrición. Proyecto del curso **Programación de Aplicaciones y Servicios Web** (ULACIT), grupo 1, profesor Ing. Mauricio Rivera Villalobos, Lic. Es un proyecto del **equipo**. Quien trabaje con Claude Code en el desarrollo viene de .NET Core y SQL Server y está aprendiendo este stack.

**Objetivo:** centralizar captación, suscripción, planificación de entrenamiento y nutrición, seguimiento semanal y comunicación entre coaches, nutricionistas y clientes. **Solo web**; la app móvil está descartada.

**Estado:** el análisis terminó (documento de requerimientos v1.0 y presentación; al profesor le gustaron la idea y el documento). El desarrollo se hace en un **repositorio nuevo desde cero**, `culturismo-natural`, en `C:\Proyectos` y en GitHub (privado). El profesor aceptó la *idea* del proyecto de un compañero, no su código; el repo `VladFenn22/fitness-naturalCR` queda solo como **referencia de contexto**.

**Completado: P0 a P20** (ver `@docs/plan-desarrollo.md`). Funcionan en local el monorepo pnpm, la API con `/health`, la web con Next.js y PostgreSQL en Docker. El **modelo de datos está aprobado como base de trabajo** (15/10/2026): el equipo resolvió sus 9 decisiones de diseño (ver `@docs/modelo-datos.md`, sección 9). En P2 se instaló Prisma 6 y se aplicó la migración 1 (`init_modulo_a`) con las 7 tablas del Módulo A; sus restricciones se prueban con `pnpm db:test`. En P3 se integró Clerk: la web exige sesión en `/app` y lleva a cada rol a su panel; la API verifica la sesión y el rol con `requireRole` y expone `GET /me`. En P4 se hicieron las páginas públicas, `/aplicar`, la gestión de solicitudes del administrador y el registro por invitación (`/registro`); `/sign-up` quedó cerrado y se aplicó la paleta de la guía de estilos. En P5 el administrador da de alta coaches y nutricionistas (la API crea su cuenta en Clerk) y asigna a cada cliente uno de cada uno; la API aplica "cada profesional ve solo a sus clientes" con `hasActiveAssignment` (`src/access.ts`). En P6 el cliente paga con Stripe Checkout (modo de prueba), un webhook firmado crea y actualiza `Subscription`, y sin suscripción activa el cliente solo puede ver, pagar y completar su perfil (`requireActiveSubscription`). Después de P6 se agregó la navegación de `/app` (menú por rol y ruta con "Volver"). El 8/11/2026 se adelantó la base de datos de P7, P11 y P15 para la entrega 2: migraciones `modulo_b`, `modulo_c` y `modulo_d` aplicadas, con lo que **existen las 27 tablas** del modelo, y sus restricciones se prueban con `pnpm db:test` (A, B, C y D). En P8 se cargaron 30 ejercicios (`pnpm db:seed`), el cliente completa y edita su perfil (`/app/client/onboarding` y `/app/client/perfil`) y "Mis clientes" muestra el perfil y el estado; se definió el estándar de números (punto de miles, coma decimal, 2 decimales) con la migración 5 (`decimales_2`). Registro detallado en `@docs/bitacora-instalacion.md`. En P9 el coach arma el plan de entrenamiento de cada cliente suyo (`/app/coach/clientes/[id]/plan`; el nuevo reemplaza al anterior) y el cliente lo ve en `/app/client/entrenamiento`. En P10 el cliente registra sus entrenamientos serie por serie (`/app/client/entrenamiento/registrar`, exige suscripción) y consulta su historial; el coach ve el historial de sus clientes. En P12-1 el nutricionista define la meta diaria de calorías y macros (`/app/nutritionist/clientes/[id]/meta`) y el cliente la ve en su inicio. En P11-1 se cargaron 49 alimentos en `Food` (`pnpm db:seed`). En P12-2 y P12-3 el nutricionista arma el plan alimenticio (`/app/nutritionist/clientes/[id]/plan`) y el cliente lo ve con su meta en `/app/client/nutricion`. En P13 el cliente registra sus comidas y ve su cumplimiento frente a la meta (`/app/client/nutricion/comidas`, registrar exige suscripción); el nutricionista lo ve en `clientes/[id]/comidas`. En P16 el cliente envía su check-in semanal (`/app/client/check-ins`) y el coach y el nutricionista lo revisan y comentan (`/app/<rol>/check-ins`). En P17-1 y P17-2 el cliente y sus profesionales se escriben en `/app/mensajes` (con "Visto"; la conversación se actualiza cada 5 segundos). En P17-3 y P17-4 el profesional agenda citas desde el detalle del cliente y los dos participantes las confirman, cancelan o completan en `/app/citas` según las transiciones aprobadas. En P14 el cliente y sus profesionales descargan en PDF el plan de entrenamiento y el alimenticio (pdfmake en la API). En P16-3 el cliente agrega hasta 3 fotos a cada check-in (carpeta `apps/api/uploads/`, fuera de Git; solo las ven el cliente y sus profesionales). En P18 se cerraron las pruebas: los 28 RF pasan (`@docs/pruebas-aceptacion.md`), `pnpm dev:check-access` revisa el acceso de 41 rutas con 246 comprobaciones, `pnpm db:backup` y `pnpm db:restore` hacen el respaldo (RNF-13), la guía se probó con un clon limpio y se midieron 34 pantallas de 360 a 1920 px (se corrigió un desborde a 768 px en "Mis clientes"). En P19 (después del cierre, por la rúbrica de la entrega final) se agregaron el logo original (`components/logo.tsx`, `app/icon.svg`), un banner y una galería de ilustraciones en `/servicios`, novedades en la portada y redes sociales en el pie, sin cambiar RF ni stack. En P20, por indicación del profesor, la API avisa por correo a los administradores activos cuando llega una solicitud (`src/mail.ts` con nodemailer; sin `SMTP_HOST`, en desarrollo usa Ethereal y muestra un enlace de vista previa en la consola). **Siguiente:** QA manual de quien lidera (navegadores y celular real, foto real en el check-in, valores de `Food` contra el INCAP), precio final del plan y la presentación final. Desde noviembre de 2026 colabora un compañero con Codex: cada actividad va en su rama y su PR (`@docs/guia-colaboracion.md`, `AGENTS.md`); las actividades de P9 a P18 están en `docs/actividades/`.

## Documentación (leer antes de programar)

- @docs/requerimientos.md: RF-01 a RF-28, RNF-01 a RNF-15, reglas de negocio y roles. **Aprobado.**
- @docs/casos-de-uso.md: un caso de uso por RF (mismo código), con flujos.
- @docs/modelo-datos.md: 27 tablas, relaciones y diagrama Mermaid. **Aprobado como base de trabajo (15/10/2026); fuente de verdad del esquema.**
- @docs/plan-desarrollo.md: pasos P0 a P18 y entregas del curso.
- @docs/guia-estilos.md: paleta (azul petróleo + naranja), estados, componentes y tokens de Tailwind 4. **Aplicada en P4** y rediseño del lienzo aplicado en noviembre de 2026 (tokens en `globals.css`, clases en `src/components/ui.ts`, íconos en `src/components/icons.tsx`).
- @docs/guia-instalacion.md: cómo levantar el proyecto en otro equipo (RNF-11).
- @docs/bitacora-instalacion.md: qué se hizo en P0 a P18, la navegación y la base de datos de B a D, y los problemas resueltos.
- @docs/pruebas-aceptacion.md: resultado de cada RF y RNF con su evidencia (P18).
- `docs/manual-usuario.md`: manual de usuario por rol, con lo que hay que revisar en el QA.
- @docs/guia-colaboracion.md: ramas, PR y revisión para el equipo (y `AGENTS.md` para Codex).
- `docs/actividades/`: una ficha por actividad de P9 a P18 (una actividad = una rama = un PR), con alcance, reglas, decisiones pendientes y criterios de "listo". El `README.md` de la carpeta tiene la tabla de estado, dependencias y responsables.

Usa siempre los nombres exactos de esos archivos para tablas, campos, actores y casos de uso.

## Comandos (desde la raíz, PowerShell en Windows)

```
pnpm install                 # instala dependencias de todo el monorepo
Copy-Item .env.example .env  # una sola vez; luego cambiar la clave en .env
pnpm db:up                   # levanta PostgreSQL en Docker (docker compose up -d)
pnpm db:migrate              # aplica migraciones pendientes y genera Prisma Client
pnpm dev                     # arranca API y web a la vez
pnpm db:down                 # apaga la base de datos (no borra los datos)
pnpm db:test                 # prueba las restricciones de los módulos A, B, C y D (BEGIN ... ROLLBACK)
pnpm db:test:d               # solo un módulo (db:test:a a db:test:d)
pnpm db:studio               # Prisma Studio para ver los datos
pnpm db:seed                 # carga o actualiza los catálogos Exercise (30 ejercicios) y Food (49 alimentos)
pnpm dev:reset [--confirmar] # solo desarrollo: borra clientes y profesionales y crea 5 cuentas +clerk_test
pnpm dev:password "<clave>"  # solo desarrollo: misma contraseña para las cuentas +clerk_test
pnpm dev:profile <clerk_user_id> <ROL>  # solo desarrollo: crea o cambia el Profile de un usuario de Clerk
pnpm dev:plan <price_id>     # crea o actualiza la fila de Plan leyendo el precio desde Stripe
pnpm dev:check-access        # con la API encendida: prueba el acceso de 41 rutas con las cuentas +clerk_test
pnpm db:backup               # respaldo de la base en backups/ (fuera de Git)
pnpm db:restore <archivo> --db <base>  # restaura en otra base; sobre la principal exige --confirmar
C:\Tools\stripe\stripe.exe listen --events checkout.session.completed,customer.subscription.created,customer.subscription.updated,customer.subscription.deleted --forward-to localhost:4000/stripe/webhook  # ventana aparte al probar pagos
pnpm --filter @culturismo/api exec prisma migrate dev --create-only --name <nombre>  # nueva migración sin aplicar
pnpm --filter @culturismo/api typecheck
pnpm --filter @culturismo/web lint
```

| Servicio | Dirección |
| --- | --- |
| Web (Next.js) | http://localhost:3000 |
| API (Express) | http://localhost:4000, salud en `/health` |
| PostgreSQL | puerto **5433** de la máquina, 5432 dentro del contenedor `culturismo_db` |
| pgAdmin 4 (instalado) | host `localhost`, puerto 5433, base y usuario `culturismo`; diagrama: clic derecho en la base → ERD For Database |

El puerto 5433 se eligió para no chocar con otro PostgreSQL local (en la máquina de desarrollo el 5432 lo usaba un contenedor de un laboratorio). El puerto 4000 de la API es una propuesta (`PORT` en `.env`).

## Tecnología

El stack lo define el documento de requerimientos (Tabla 3). Versiones:

- Monorepo con **pnpm** workspaces (pnpm 12.11.2). Usar pnpm, no npm, para no chocar con el lockfile. Paquetes: `@culturismo/api` y `@culturismo/web`.
- Web: **Next.js 16.1.6**, React 19.2.3, Tailwind CSS 4, ESLint 9. Instalado.
- API: **Express 5.2.1** con **TypeScript 5.9** y `tsx` para desarrollo. Instalado.
- Base de datos: **PostgreSQL 16** en Docker (contenedor `culturismo_db`, base `culturismo`, volumen `db_data`). Instalado. **Prisma 6.19.3** (`schema.prisma` clásico, `prisma migrate dev`). Instalado en `apps/api`; `prisma.config.ts` carga el `.env` de la raíz con `dotenv`, porque con ese archivo Prisma no lee `.env` por su cuenta. Las llaves `uuid` las genera la base (`gen_random_uuid()`).
- Autenticación: **Clerk**, instalado en P3: `@clerk/nextjs` 7.9.15 (Clerk Core 3: usar `<Show when="signed-in">`, no `<SignedIn>`; `createRouteMatcher` está obsoleto, revisar la sesión en cada página o layout), `@clerk/localizations` (español) y `@clerk/express` 2.1.78 (`clerkMiddleware()` + `getAuth()`; `requireAuth` está obsoleto). El rol vive solo en `Profile.role`; Clerk solo identifica a la persona.
- Validación: **Zod 4.6.7**, instalado en `apps/api` en P4 (esquemas en `src/schemas/`; errores por campo con `z.flattenError`).
- Pagos: **Stripe 20.4.1** (`stripe` en `apps/api`, API `2026-02-25.clover`), modo de prueba (sandbox), instalado en P6. Stripe Checkout en modo suscripción: la web no habla con Stripe y no se usa publishable key. En esta versión `current_period_end` está en `subscription.items.data[0]`, no en la suscripción. Variables: `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` (de `stripe listen`) y `WEB_URL`. Webhooks en local con la **Stripe CLI** 1.55.1 en `C:\Tools\stripe`. Tarjeta de prueba `4242 4242 4242 4242`.
- Carga del `.env` de la raíz: la API con `--env-file` de Node en sus scripts; la web con `dotenv-cli` (`dotenv -e ../../.env -- next dev -p 3000`). En la web no sirven `loadEnvConfig` (caché) ni `node --env-file` (Next lo rechaza en `NODE_OPTIONS`), y el `-p 3000` evita que Next tome el `PORT` de la API.
- Correo: **`nodemailer` 8.0.11** en la API (P20). Variables opcionales `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` y `MAIL_FROM`; sin `SMTP_HOST` y fuera de producción usa una cuenta de prueba de Ethereal.
- PDF: **`pdfmake` 0.2.23** en la API (decidido el 1/12/2026; instalado en P14), con las fuentes estándar del PDF (Helvetica).
- Node.js: la máquina de desarrollo usa v24.21.0. Editor: Visual Studio Code. Git y GitHub.

## Estructura de carpetas

```
apps/api/        Express + TypeScript (src/index.ts, src/auth.ts con requireRole, src/db.ts,
                 src/access.ts con hasActiveAssignment y requireAssignedClient, src/dates.ts (fechas en hora
                 de Costa Rica), src/subscription.ts con
                 requireActiveSubscription, src/stripe.ts, src/routes/ con un Router por recurso
                 (training-plans.ts: catálogo de ejercicios y plan de entrenamiento; workouts.ts: registro e
                 historial de entrenamientos; macro-targets.ts: meta de macronutrientes; meal-plans.ts: catálogo de
                 alimentos y plan alimenticio; meal-logs.ts: comidas y cumplimiento; check-ins.ts: check-ins semanales; messages.ts: conversaciones y mensajes; appointments.ts: citas; pdfs.ts: descargas en PDF; check-in-photos.ts: fotos del check-in), src/pdf.ts (documentos de pdfmake), src/mail.ts (correos con nodemailer) y el webhook de Stripe, src/schemas/ con Zod, common.ts y dates.ts compartidos) y prisma.config.ts
apps/api/uploads/ Fotos de los check-ins (P16-3); ignorada por Git
backups/         Respaldos de la base (pnpm db:backup, P18); ignorada por Git
apps/api/prisma/ schema.prisma, migrations/ (una por módulo) y tests/ (pruebas SQL de restricciones)
apps/api/scripts/ Scripts de desarrollo (create-profile.ts, create-plan.ts, reset-test-data.ts,
                 set-test-passwords.ts, check-access.ts, backup-db.ts, restore-db.ts); prisma/seed.ts carga los catálogos Exercise y Food
apps/web/        Next.js (src/app). src/proxy.ts (Clerk), src/lib/api.ts (llamadas a la API con token),
                 src/lib/ (client-profile.ts y client-training-plan.ts solo servidor; number.ts,
                 experience.ts, training-plan.ts, workout.ts, macro-target.ts, meal-plan.ts, meal-log.ts y
                 check-in.ts, messages.ts y appointment.ts para ambos lados; appointment-actions.ts; check-in-actions.ts con la Server Action de comentar),
                 src/app/api/ (rutas de Next que reenvían a la API con el token, para componentes "use client"),
                 src/components/ (ui.ts con clases de la guía, form-field, role-guard,
                 status-pill, my-clients (ClientDetail con children para las secciones de cada rol),
                 training-plan-card, workout-history y workout-history-card, macro-target-view y
                 macro-target-card, meal-plan-view y meal-plan-card, meal-summary y meal-log-card, check-in-view, check-in-comment-form y check-in-pages, app-nav con
                 el menú por rol (bottom: false deja un enlace fuera de la barra inferior),
                 breadcrumbs).
                 Cada página interna de /app lleva <Breadcrumbs> con la vista de arriba.
                 Público en src/app/(public)/: / (portada, a todo el ancho) y, dentro del grupo (con-margen), /servicios, /aplicar y /registro.
                 Privado bajo /app: /app/client (y onboarding, perfil, entrenamiento con registrar e historial, nutricion con comidas, check-ins con nuevo,
                 billing, billing/exito, billing/cancelado),
                 /app/coach y /app/nutritionist (con check-ins y check-ins/[id], y clientes/[id]; el coach arma el plan en clientes/[id]/plan
                 y ve lo entrenado en clientes/[id]/entrenamientos; el nutricionista define la meta en
                 clientes/[id]/meta, arma el plan en clientes/[id]/plan y ve las comidas en clientes/[id]/comidas),
                 /app/mensajes (y mensajes/[otherId]) y /app/citas para cliente, coach y nutricionista,
                 /app/admin (solicitudes, profesionales, clientes)
packages/shared/ Esquemas Zod compartidos entre web y api (carpeta vacía por ahora)
docs/            Los documentos de arriba
docker-compose.yml   PostgreSQL
.env.example         Plantilla de variables (se sube); .env real nunca se sube
pnpm-workspace.yaml  Workspace y paquetes autorizados a ejecutar scripts (allowBuilds)
```

No hay `apps/mobile`: la app móvil está descartada. Errores del repo de referencia que **no hay que repetir**: un paquete suelto en `packages/src/` fuera de `packages/shared/src`, una carpeta con nombre raro (`prisma apps/api/prisma/schema.prisma`) y la falta de `.env.example`.

## Estándar de código (derivado de los RNF)

- Todo el código en **TypeScript** (RNF-10).
- Cambios de esquema **siempre con migración** de Prisma, versionada (RNF-10). Los índices únicos filtrados y los CHECK se escriben a mano en el SQL de la migración: generarla con `--create-only`, revisar el SQL, agregar las reglas y luego aplicarla. Cada migración de módulo lleva su prueba SQL en `apps/api/prisma/tests/`.
- Validar entradas con **Zod** en la API y dejar restricciones en la base (RNF-12).
- Secretos solo en variables de entorno; `.env` nunca se sube al repo (RNF-03). Si se agrega una variable, actualizar también `.env.example` sin valores reales. No guardar datos de tarjeta (RNF-04).
- Toda ruta privada exige sesión y rol; el cliente ve solo lo suyo y el profesional solo a sus clientes (RF-06, RNF-01, RNF-02). En la API, cada ruta privada usa `requireRole(...)`, y toda ruta de profesional que reciba un cliente comprueba `hasActiveAssignment` antes de leer datos; el cliente se identifica con `req.profile`, nunca con un id que mande el navegador. La revisión de la web (`RoleGuard`) es comodidad, no seguridad. Las páginas privadas cuelgan de `/app`.
- Números con el estándar de `@docs/guia-estilos.md` (sección 6.1): punto de miles, coma decimal, 2 decimales; mostrar con `formatNumber`/`formatMoney` (`apps/web/src/lib/number.ts`) y leer en la API con `localeNumber` (`src/schemas/common.ts`).
- Un componente `"use client"` no puede importar `lib/api.ts` ni nada que lo use (trae Clerk del servidor): lo compartido va en archivos sin dependencias del servidor, como `lib/experience.ts` y `lib/number.ts`.
- Colores, estados y componentes según `@docs/guia-estilos.md` (los colores de estado se reservan para estados y el color nunca es el único indicador).
- Interfaz en **español** y responsiva de 360 a 1920 px (RNF-08). **Indicación del profesor: la app debe poder usarse en móvil.** Se resuelve con web responsiva (sin app nativa). Propuesta, no decidido: diseñar *mobile-first* con Tailwind (partir de 360 px y ampliar) y probar cada pantalla en celular.
- Tablas en inglés PascalCase singular, columnas en snake_case, llaves `uuid`, fechas `timestamptz` (ver `modelo-datos.md`).
- pnpm 12 bloquea por defecto los scripts de instalación de los paquetes. Los autorizados quedan en `allowBuilds` de `pnpm-workspace.yaml` (hoy `esbuild`, `sharp`, `prisma`, `@prisma/client` y `@prisma/engines` en `true`, `unrs-resolver` en `false`). Para autorizar otro: `pnpm approve-builds`.
- Los generadores (por ejemplo `create-next-app`) crean su propio `pnpm-lock.yaml`, `pnpm-workspace.yaml` y `node_modules`. Dentro de `apps/` hay que borrarlos y ejecutar `pnpm install` desde la raíz.
- Si cambia un RF, un caso de uso o una tabla, actualizar el documento correspondiente en el mismo cambio.

## Forma de trabajar

<!-- PENDIENTE: pegar aquí el bloque "MI FORMA DE TRABAJAR" del archivo de prompts. No venía pegado en el pedido y no se inventó. Si contradice lo de abajo, manda ese bloque. -->

Acuerdos de las conversaciones de análisis (válidos mientras el bloque de arriba no diga otra cosa):

- **Quien programa está aprendiendo.** No construir el proyecto completo de una vez. Ir **paso a paso** (un paso del plan a la vez), explicando el porqué.
- Explicar con **analogías de .NET Core y SQL Server** (por ejemplo, Prisma como Entity Framework, `uuid` como `uniqueidentifier`).
- Dar **comandos exactos** y esperar el resultado que la persona pegue antes de seguir.
- El repo del compañero es solo **referencia**: no copiar su código sin revisarlo antes con quien desarrolla.
- No inventar requisitos: lo no definido va a "Preguntas abiertas".

## Preguntas abiertas

1. **Bloque "MI FORMA DE TRABAJAR":** no se pegó en el pedido; falta incluirlo arriba.
2. **Resuelto el 15/10/2026:** las 9 decisiones del modelo de datos (tabla `Profile` con rol, un coach y un nutricionista vigentes, catálogos `Exercise` y `Food`, mensajería por pareja, `CheckInComment`, `MealLog` con macros directos, `reps` como texto validado, `avg_daily_steps`, correo de `Lead` único mientras la solicitud esté abierta). Ver `modelo-datos.md`, sección 9.
3. **Valores aún propuestos dentro del modelo:** `PAST_DUE` e `INCOMPLETE` de `SubscriptionStatus`, los tipos de `AppointmentType` y los rangos de validación (peso, cintura, pasos). Se pueden ajustar durante el desarrollo.
4. **Modelo `Coach`:** el repo de referencia lo tiene; el diseño aprobado lo reemplaza por `Profile` + `ProfessionalProfile` + `ProfessionalAssignment`.
5. **Repo de referencia incompleto:** su API (`src/index.ts`, 29 rutas) llama `macroTarget`, `mealLog`, `conversation`, `message` y `appointment`, que no existen en su esquema ni en sus migraciones. No copiar su esquema tal cual.
6. **Fechas del curso:** semanas 5, 10 y 15 las propuso el equipo; el profesor no las ha confirmado. Tampoco se confirmó si se entregan juntos el Word y el PowerPoint.
7. **Equipo:** nombres de los integrantes y quién es Product Owner y Scrum Master están "por asignar".
8. **Resuelto el 1/12/2026:** librería de PDF `pdfmake`, en la API (el PDF se arma donde están los datos y los permisos).
9. **Versión de Prisma: resuelto en P2.** Se instaló Prisma 6.19.3 fijando `prisma@6` (no el CLI 8.0.0-rc del laboratorio). Sigue sin definirse una versión mínima de Node.
10. **Plan de suscripción:** en P6 se cargó un plan **provisional**, "Plan mensual", 25 USD al mes (`price_1UTWVoIPzpp5A3CxtLLXwEiC`, sandbox). Falta el precio y la moneda definitivos antes de la presentación. El primer `ADMIN` en **desarrollo** se crea con `pnpm dev:profile` (P3); en **producción** sigue sin definirse.
19. **Resuelto en P4:** `/sign-up` ya no registra; el registro es solo por `/registro?token=...` y exige que el correo de la cuenta coincida con el de la solicitud.
20. **Contenido provisional (P4):** textos de `/` y `/servicios`, precio del plan y aviso de privacidad de la Ley 8968 (RNF-05) en `/aplicar`.
21. **Propuestas de validación (P4):** formato de WhatsApp (8 a 15 dígitos) y largos máximos de la solicitud. Hoy los máximos están duplicados en la API y en el formulario; se pueden mover a `packages/shared`.
22. **Correo de invitación:** el administrador copia el enlace a mano; no se envía correo automático (no lo pide RF-03). Desde P20 sí se avisa por correo a los administradores cuando llega una solicitud (pregunta 29).
24. **Resuelto en P6:** sin suscripción activa el cliente solo ve, paga y completa su perfil (la API bloquea los registros con `requireActiveSubscription`, a usar desde P8); PAST_DUE conserva el acceso. El cliente no cancela desde la app (se hace en el panel de Stripe). El webhook de producción y su secreto se definen al desplegar.
25. **Resuelto después de P6:** menú por rol en `/app` (`app-nav.tsx`) y ruta con "Volver" a la vista de arriba (`breadcrumbs.tsx`). Al agregar una sección nueva, sumar su enlace en `linksByRole`.
23. **Profesionales (P5):** el correo y el rol de un profesional no se editan (si hay error, se desactiva y se crea otro). No hay aviso automático al profesional cuando se le crea la cuenta: el administrador le indica que use "¿Olvidaste tu contraseña?".
11. **Resuelto el 1/12/2026:** transiciones de las citas (tabla en `docs/casos-de-uso.md`, RF-28): Programada → Confirmada (cliente) o Cancelada; Confirmada → Completada (profesional, después de la hora) o Cancelada; Cancelada y Completada son finales.
12. **Check-in:** `avg_daily_steps` es el promedio diario (decidido). Los rangos de peso, cintura y altura siguen siendo propuestos, no definidos.
13. **Resuelto el 1/12/2026:** las fotos del check-in se guardan en una carpeta local de la API, fuera de Git, y solo se entregan a quien tiene permiso. Para un despliegue real habrá que pasar a un servicio de archivos.
14. **Resuelto en P18 (3/12/2026):** respaldo con `pnpm db:backup` (`pg_dump` del contenedor a `backups/`, fuera de Git) y restauración con `pnpm db:restore` (probada en una base temporal); ver `docs/guia-instalacion.md`, sección 8. Falta programar el respaldo diario cuando haya un servidor.
15. **Datos de catálogo iniciales:** `Exercise` cargado en P8 (30 ejercicios). Para `Food` se decidió el 1/12/2026 la porción de referencia (100 g o 100 ml; 1 unidad para huevo o tortilla) y la fuente (tabla del INCAP y, si no está ahí, USDA FoodData Central); la carga es la actividad P11-1. Tampoco se definió `Plan`.
16. **Acceso al repositorio:** falta agregar como colaboradores en GitHub a todo el grupo y, si lo pide, al profesor.
17. **Validación de RNF-11, en parte resuelta en P18 (3/12/2026):** un clon limpio en otra carpeta instaló, generó, pasó tipos y lint y compiló sin errores en 39 s; la guía se corrigió. Falta que otra persona la siga en su propio equipo.
18. **Estilos:** la paleta se aplicó en P4 y el rediseño del lienzo en noviembre de 2026 (Barlow Condensed e Inter, portada, menú lateral y barra inferior en `/app`, tarjetas; ver `docs/guia-estilos.md`). Los formularios de Clerk usan la paleta (`appearance` en `app/layout.tsx`) y `/sign-in` oculta «Regístrate». El logo se hizo en P19. Pendientes: modo oscuro y las pantallas del cliente de entrenamiento y nutrición (se diseñaron en el lienzo y se construyen desde P8).
26. **Perfil del cliente (P8), propuestas:** niveles de experiencia (Principiante, Intermedio y Avanzado, guardados como `BEGINNER`, `INTERMEDIATE` y `ADVANCED`), campos obligatorios (todos menos lesiones), largos máximos (500 y 1000) y que los textos deban tener al menos una letra. El aviso de privacidad del perfil es provisional, como el de `/aplicar`.
27. **Resuelto en P8 (19/11/2026):** estándar de números: punto de miles, coma decimal y siempre 2 decimales (`guia-estilos.md`, 6.1; migración 5).
28. **Resuelto por el profesor (respuesta del 5/12/2026): herramientas.** Se pueden usar las herramientas que el equipo quiera; React, Next.js y Tailwind cuentan para el criterio 12. No se agrega jQuery ni Bootstrap.
29. **Resuelto en P20 (7/12/2026): correos.** El profesor pidió que algo envíe correos, por ejemplo un aviso de control a los administradores. Al llegar una solicitud se avisa a los ADMIN activos. Falta que quien lidera agregue a `.env.example` (sin valores) y a su `.env` las variables `SMTP_*` y `MAIL_FROM` si quiere que el correo llegue de verdad.
30. **Resuelto en parte por el profesor: carro de compras y video.** No hace falta carro: la suscripción con Stripe Checkout sirve. No respondió sobre el video dentro del sitio (criterio 4); el video de demostración del sistema (criterio 13) sigue pendiente de grabar.
31. **Resuelto por el profesor: criterio 9.** Los ejemplos son pruebas en vivo el día de la presentación sobre lo que el equipo hizo; lo importante es que funcione sin errores básicos (QA manual con `docs/manual-usuario.md`).
32. **Redes sociales (P19):** los enlaces del pie apuntan a las páginas generales de Instagram, Facebook y YouTube porque el servicio no tiene cuentas propias; se cambian en `components/public-shell.tsx`.
