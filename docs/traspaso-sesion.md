# Traspaso de sesión (8 de noviembre de 2026)

Resumen de lo que hay que recordar para continuar en una sesión nueva. Leer junto con `CLAUDE.md`.

## 1. Forma de trabajar (acordada)

- Quien programa lidera el proyecto y **decide**: lo que aprueba queda decidido, no "pendiente del equipo".
- Viene de .NET y SQL Server: explicar con analogías de .NET y SQL Server, en español.
- Un paso a la vez. Dar comandos exactos y esperar la salida que pega. Commit solo cuando lo pide y **sin push**.
- Antes de generar entregables (Word, PowerPoint), mostrar el contenido para su visto bueno.

## 2. Estado del código

**Commits en `main` (sin push desde P4):** P4 `9b2fd5f`, P5 `ff7607f`, P6 `dec059e`, navegación `be96e2e`.

**Completado:** P0 a P6 (RF-01 a RF-10) y la navegación de `/app` (menú por rol en `app-nav.tsx`, ruta con "Volver" en `breadcrumbs.tsx`). Detalle en `docs/bitacora-instalacion.md` (secciones 11 a 16).

**Hecho (8/11/2026): las 27 tablas existen en la base real.** Se adelantó la parte de base de datos de P7, P11 y P15 (decidido el 7/11/2026 para que pgAdmin muestre el modelo completo en la entrega 2), una migración por módulo:

| Módulo | Migración | Prueba |
| --- | --- | --- |
| B (7 tablas) | `20261108022351_modulo_b` aplicada | `pnpm db:test:b` 20/20 OK |
| C (7 tablas + enum `MealType`) | `20261108023426_modulo_c` aplicada | `pnpm db:test:c` 21/21 OK |
| D (6 tablas + 3 enums) | `20261108024428_modulo_d` aplicada | `pnpm db:test:d` 20/20 OK |

`pnpm db:test` corre A, B, C y D (A 27/27). Reglas a mano: índices únicos filtrados de un solo plan activo (`TrainingPlan`) y de una meta y un plan alimenticio vigentes (`MacroTarget`, `MealPlan`); CHECK de rangos en `ClientProfile`, `TrainingExercise`, `WorkoutLogSet`, `MacroTarget`, `Food`, `MealPlanDay`, `MealPlanItem`, `MealLog`, `WeeklyCheckIn` (incluido `week_start` en lunes) y `Appointment` (`duration_minutes > 0`).

Documentación actualizada: `modelo-datos.md` (27 tablas creadas, CHECK de lunes, `submitted_at` con `now()`), `plan-desarrollo.md` (P7, P11 y P15 con la base hecha), `bitacora-instalacion.md` (sección 17) y `CLAUDE.md`.

**Pendientes de esos pasos:** carga inicial de `Exercise` (P7) y `Food` (P11); dónde se guardan las fotos de los check-ins (P15). **Siguiente paso de desarrollo: P8**, después de la entrega 2.

**Commit:** ver el estado de `git log`; el de los módulos B a D se pide con aprobación y **sin push**.

## 3. Herramientas y cuentas

- **pgAdmin 4** instalado y conectado: host `localhost`, puerto **5433**, base `culturismo`, usuario `culturismo`. Diagrama: clic derecho en la base → **ERD For Database**.
- **Stripe** (sandbox): plan "Plan mensual", 25 USD/mes, `price_1UTWVoIPzpp5A3CxtLLXwEiC`. Stripe CLI en `C:\Tools\stripe` (`stripe listen ...`, ver `CLAUDE.md`). Tarjeta de prueba `4242 4242 4242 4242`.
- **Cuentas de prueba:** usar correos `+clerk_test` (código siempre `424242`). Profesionales: "¿Olvidaste tu contraseña?" en `/sign-in`. Desde el 19/11/2026 (`pnpm dev:reset --confirmar`, que deja solo las cuentas ADMIN): coaches Andrés (`coach.a+clerk_test@example.com`) y Beatriz (`coach.b+...`), nutricionista Natalia (`nutri.a+...`), clientes Laura (`cliente.a+...`, con Andrés y Natalia) y Mario (`cliente.b+...`, con Beatriz y Natalia), sin suscripción. Todas entran con "¿Olvidaste tu contraseña?".

## 4. Entrega 2 del curso (fecha: 11 de noviembre de 2026)

**Rúbrica:** APA e índice con la entrega 1 incluida (0.5), casos de uso modificados (1.5), **diseño de BD con imagen, diccionario de datos y procesos (3.5)**, propuesta de diseño del aplicativo (2), presentación de 6 diapositivas o más (2), responder preguntas (0.5).

**Comentarios del profesor sobre la entrega 1:** incluir el plan nutricional (Módulo C) y tener en cuenta el uso en celular. Quiere enfocarse en el **diagrama de BD y el flujo relacional**, y en **las vistas**.

**Material listo:**

| Pieza | Dónde | Estado |
| --- | --- | --- |
| Word y PowerPoint de la entrega 1 | `entregas/*Parte 1.docx` y `*.pptx` | Base para la versión 2.0 (conservar su formato) |
| Borrador del contenido | `entregas/borrador-entrega-2.md` | **Texto aprobado.** Pendientes: fecha de portada, si declarar RF-11 a RF-16 en la etapa 3, si especificar los 28 casos de uso completos |
| Rediseño visual (7 pantallas + flujo relacional) | Lienzo de diseño: https://claude.ai/artifact/Xx8kBg7qt9kcHVp8q3DW8f | **Le gustó.** Landing (computadora y celular), cliente (inicio, entreno, nutrición), coach, admin y "Flujo relacional del cliente". Fuentes: Barlow Condensed (títulos) e Inter (texto) |
| Diagramas ER generados | `entregas/img/bd-general.png` y `bd-modulo-a..d.png` (scripts en `entregas/herramientas/`) | Hechos; alternativa a pgAdmin |
| Modelo en DBML | `entregas/bd/culturismo-natural.dbml` | Para dbdiagram.io (el acomodo automático es el primer ícono de la barra inferior; "Snowflake") |
| Diagrama desde la base real | pgAdmin, ERD Tool | **Preferido** cuando estén las 27 tablas |

**Pasos que faltan para la entrega:**

1. ~~Terminar el Módulo D (sección 2).~~ Hecho el 8/11/2026.
2. Exportar el diagrama completo desde pgAdmin (y por módulo si se ve mejor).
3. Generar el **Word v2.0** a partir del de la entrega 1: portada, índice automático, secciones actualizadas, casos de uso con tabla de cambios, capítulo de **diseño de BD** (diagramas, diccionario de las 27 tablas, reglas de integridad, tabla de procesos y flujo relacional), **propuesta de diseño** (capturas del lienzo, en computadora y celular), avance del desarrollo y referencias APA nuevas. El enlace del repositorio del Word 1 apunta al del compañero: cambiarlo por `https://github.com/durena-dev/culturismo-natural`.
4. Generar el **PowerPoint** (unas 13 diapositivas, mismo diseño que el de la entrega 1; contenido en el borrador, sección 5).
5. Guion de la demostración en vivo y guía de preguntas probables con respuestas (para quien expone; no se entrega).

**Después de la entrega:** aplicar el rediseño del lienzo a la aplicación real.

## 5. Otras notas

- Prisma: si `pnpm dev` está corriendo, detenerlo antes de `pnpm db:migrate` (en Windows puede bloquear la regeneración del cliente).
- No editar `schema.prisma` para un módulo nuevo mientras haya una migración generada sin aplicar: `migrate dev` mezclaría los cambios.
- `.env` y `.env.example` no se pueden leer desde la sesión (permisos); quien programa los edita a mano.
