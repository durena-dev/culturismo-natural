# Traspaso de sesión (3 de diciembre de 2026)

Lo necesario para continuar en una sesión nueva. Leer junto con `CLAUDE.md` (estado general y reglas), `docs/actividades/README.md` (tabla de actividades) y `docs/bitacora-instalacion.md` (detalle de cada paso, secciones 18 a 28).

## 1. Forma de trabajar (acordada)

- **Quien lidera decide**: lo que aprueba queda decidido.
- **Desde el 26/11/2026, modo autónomo**: Claude hace cada actividad completa sin esperar aprobación del plan. Eso incluye código, prueba contra la API con sesiones reales, prueba en el navegador (computadora y 360 px) y documentación. Después abre el PR, espera el CI en verde y lo une. La persona hace QA y gestión, y revisa todo al final.
- **Una actividad = una rama = un PR** (`docs/actividades/`). La rama se crea desde `main` actualizado. Mientras corre el CI se puede empezar la siguiente en una rama encima, y luego unir `main` en ella.
- **Decisiones**: las propuestas que no cambian el alcance se aplican y se anotan. Las que bloquean se le preguntan juntas.
- **No inventar requisitos.** Los textos de la interfaz y la documentación van en español.

## 2. Estado (3/12/2026)

**Completado de P0 a P18, con los 28 RF funcionando y probados** (`docs/pruebas-aceptacion.md`). P18 se cerró con dos PR: #23 (corrección del desborde a 768 px en "Mis clientes") y el de `docs/p18-pruebas-cierre` (pruebas, respaldo y documentación).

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
| P18 | Pruebas y cierre (bitácora, sección 29) | #23 y el de `docs/p18-pruebas-cierre` |
| — | Decisiones del 1/12/2026 (Food, cumplimiento, PDF, fotos, citas) | #9 |

## 3. Lo que queda

Herramientas que dejó P18:

- `pnpm dev:check-access`: prueba de acceso de 41 rutas con las 5 cuentas (246 comprobaciones), con la API encendida.
- `pnpm db:backup` y `pnpm db:restore <archivo> --db <base>` (o `--confirmar` para la principal): respaldo en `backups/`, fuera de Git (`guia-instalacion.md`, sección 8).

**Le toca a la persona (QA manual)**:
- probar en Chrome, Edge y Firefox (RNF-09) y en su celular real;
- subir una foto real al check-in con el botón (la herramienta del navegador no puede elegir archivos);
- revisar los valores de `Food` contra la tabla del INCAP (están tomados de USDA);
- definir el precio final del plan (pregunta abierta 10);
- dar acceso al repositorio al grupo (pregunta abierta 16) y, si se puede, que otra persona siga la guía de instalación en su equipo (pregunta abierta 17).

Para un despliegue (no pedido por el curso): prueba de carga (RNF-06), HTTPS (RNF-03), programar el respaldo diario (RNF-13), servicio de archivos para las fotos y el webhook de Stripe de producción.

Mejora posible anotada en P18: `Lead` y `Appointment` cambian de estado sin `updated_at` (RNF-15); haría falta una migración.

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
- **Respaldos**: `pnpm db:backup` antes de cualquier prueba que pueda dañar datos.
- **Datos de prueba que quedaron en la base local**: Laura tiene un plan de entrenamiento ("Fuerza 2 días v2"), un entrenamiento del 1/12, meta de 2.000 kcal, plan alimenticio ("Déficit moderado"), una comida, un check-in comentado con una foto, una conversación con Andrés y una cita confirmada con Natalia (3/12, 10:30). Ninguno tiene suscripción.

## 5. Entregas del curso

Los archivos de las entregas están en `entregas/` y no se versionan. La entrega 3 cubre RF-17 a RF-28 y el cierre. Las fechas no están confirmadas por el profesor (pregunta abierta 6).
