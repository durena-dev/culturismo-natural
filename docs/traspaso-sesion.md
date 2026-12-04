# Traspaso de sesión (3 de diciembre de 2026)

Lo necesario para continuar en una sesión nueva. Leer junto con `CLAUDE.md` (estado general y reglas), `docs/actividades/README.md` (tabla de actividades) y `docs/bitacora-instalacion.md` (detalle de cada paso, secciones 18 a 28).

## 1. Forma de trabajar (acordada)

- **Quien lidera decide**: lo que aprueba queda decidido.
- **Desde el 26/11/2026, modo autónomo**: Claude hace cada actividad completa sin esperar aprobación del plan. Eso incluye código, prueba contra la API con sesiones reales, prueba en el navegador (computadora y 360 px) y documentación. Después abre el PR, espera el CI en verde y lo une. La persona hace QA y gestión, y revisa todo al final.
- **Una actividad = una rama = un PR** (`docs/actividades/`). La rama se crea desde `main` actualizado. Mientras corre el CI se puede empezar la siguiente en una rama encima, y luego unir `main` en ella.
- **Decisiones**: las propuestas que no cambian el alcance se aplican y se anotan. Las que bloquean se le preguntan juntas.
- **No inventar requisitos.** Los textos de la interfaz y la documentación van en español.

## 2. Estado (3/12/2026)

**Completado y unido a `main`, de P0 a P17, con los 28 RF funcionando.** Último merge: PR #22 (`e001043`, fotos del check-in).

| Paso | Qué | PR |
| --- | --- | --- |
| P9 | Plan de entrenamiento (coach arma, cliente ve) | #3, #4, #5 |
| P10 | Registro e historial de entrenamientos | #6, #7 |
| P11 | Catálogo `Food` (49 alimentos, valores USDA) | #10 |
| P12 | Metas de macros y plan alimenticio | #8, #11, #12 |
| P13 | Comidas y cumplimiento | #13, #14 |
| P14 | PDF de los planes (pdfmake 0.2.23 en la API) | #21 |
| P16 | Check-ins, revisión y fotos (`apps/api/uploads/`, fuera de Git) | #15, #16, #22 |
| P17 | Mensajes (actualización cada 5 s) y citas (transiciones aprobadas) | #17 a #20 |
| — | Decisiones del 1/12/2026 (Food, cumplimiento, PDF, fotos, citas) | #9 |

## 3. En curso: P18, pruebas y cierre

**Rama `docs/p18-pruebas-cierre`** (sale de `main` en `e001043`). Ficha en `docs/actividades/P18-1-pruebas-cierre.md`.

Hecho en la rama:

1. **Prueba automática de acceso**: `apps/api/scripts/check-access.ts`, comando `pnpm dev:check-access`. Se corre con la API encendida. Revisa 41 rutas privadas sin sesión y con las 5 cuentas de prueba, **246 comprobaciones, todas correctas** el 1/12/2026. Está agregado en `package.json` de la raíz y de `apps/api`.
2. **Búsqueda de secretos (RNF-03), sin hallazgos**:
   - `.env` está ignorado; solo se versiona `.env.example`.
   - No hay claves `sk_`, `pk_`, `whsec_` ni `ghp_` en el código ni en todo el historial.
   - Las únicas URL con clave son ejemplos o la base de pruebas del CI: `cambiar_esta_clave` en `.env.example` y en la bitácora, y `culturismo_ci` en `ci.yml`.

Falta (en este orden):

3. **Respaldo y restauración (RNF-13, pregunta abierta 14)**:
   - scripts `pnpm db:backup` (`docker exec culturismo_db pg_dump -Fc ...` a una carpeta `backups/` ignorada por Git) y `pnpm db:restore`;
   - probar la restauración en una base temporal;
   - documentarlo en `guia-instalacion.md`.
4. **Instalación desde cero (RNF-11, pregunta abierta 17)**:
   - clonar en una carpeta temporal y correr `pnpm install --frozen-lockfile`, `prisma generate`, `typecheck`, `lint` y `tsc`;
   - la base desde cero ya la prueba el CI con `migrate deploy`;
   - corregir la guía si falta algo.
5. **Pantallas de 360 a 1920 px (RNF-08)**: recorrer las páginas principales de cada rol midiendo `scrollWidth`. Las de P9 a P17 ya se probaron a 360 px.
6. **`docs/pruebas-aceptacion.md`**:
   - una fila por RF (RF-01 a RF-28) con el caso, la cuenta, el resultado y la evidencia. La evidencia está en la bitácora: P3 a P6 en las secciones 12 a 15; P8 en la 18; P9 a P17 en la 19 a la 28;
   - la tabla de RNF con su método de validación.
7. Actualizar el plan, la tabla de actividades, la bitácora (sección 29), `CLAUDE.md` (preguntas abiertas 14 y 17) y este archivo. Después: PR, CI y unión.

**Le toca a la persona (QA manual)**:
- probar en Chrome, Edge y Firefox (RNF-09) y en su celular real;
- subir una foto real al check-in con el botón (la herramienta del navegador no puede elegir archivos);
- revisar los valores de `Food` contra la tabla del INCAP (están tomados de USDA);
- definir el precio final del plan (pregunta abierta 10);
- dar acceso al repositorio al grupo (pregunta abierta 16).

## 4. Cómo se trabaja en esta máquina

- **Servicios**: Docker Desktop encendido, `pnpm db:up` y `pnpm dev`. La API corre en `localhost:4000` y la web en `localhost:3000`.
- **GitHub CLI**: `C:\Program Files\GitHub CLI\gh.exe`, que no está en el PATH del shell. A `gh` hay que pasarle `</dev/null`; si no, a veces se queda esperando.
  - **Unir**: revisar `gh pr checks <n>` y, si está en verde, `gh pr merge <n> --merge --delete-branch`.
  - **Push, pull y fetch**: el Git Credential Manager se cuelga, así que se usa `gh` como ayudante solo en el comando:
    ```
    git -c credential.helper= -c "credential.helper=!'/c/Program Files/GitHub CLI/gh.exe' auth git-credential" push -u origin <rama>
    ```
  - **Cuerpo del PR**: escribirlo con la herramienta de archivos y pasarlo con `--body-file`.
- **El repositorio no tiene auto-merge.** El ruleset de `main` no se aplica en un repo privado gratuito.
- **`.env` y `.env.example` no se pueden leer** desde la sesión (permisos), así que las variables nuevas se evitan.
- **Probar la API con sesiones reales**: un script temporal en `apps/api/scripts/__tmp-*.ts` con `clerkClient.sessions.createSession({ userId })` y `getToken`. Al final revoca las sesiones y borra lo que creó. Se corre con `npx tsx --env-file=../../.env scripts/<archivo>.ts` desde `apps/api`.
- **Entrar al navegador sin contraseña**:
  - `clerkClient.signInTokens.createSignInToken({ userId, expiresInSeconds })` y abrir `http://localhost:3000/sign-in?__clerk_ticket=<token>`;
  - antes, cerrar la sesión anterior con `window.Clerk.signOut({ redirectUrl: '/' })` y comprobar que `window.Clerk.user` quedó vacío (a veces hay que repetirlo).
- **Suscripción de prueba**: para registrar, el cliente necesita una `Subscription` ACTIVE. En las pruebas se crea con `stripeCustomerId: "cus_prueba_..."` y se borra al final.
- **Cuentas de prueba** (`pnpm dev:reset --confirmar`; el código de verificación de Clerk es `424242`):
  - Laura (`cliente.a+clerk_test@example.com`): sus profesionales son Andrés (coach, `coach.a+`) y Natalia (nutricionista, `nutri.a+`).
  - Mario (`cliente.b+`): sus profesionales son Beatriz (`coach.b+`) y Natalia.
- **Datos de prueba que quedaron en la base local**: Laura tiene un plan de entrenamiento ("Fuerza 2 días v2"), un entrenamiento del 1/12, meta de 2.000 kcal, plan alimenticio ("Déficit moderado"), una comida, un check-in comentado con una foto, una conversación con Andrés y una cita confirmada con Natalia (3/12, 10:30). Ninguno tiene suscripción.

## 5. Entregas del curso

Los archivos de las entregas están en `entregas/` y no se versionan. La entrega 3 cubre RF-17 a RF-28 y el cierre. Las fechas no están confirmadas por el profesor (pregunta abierta 6).
