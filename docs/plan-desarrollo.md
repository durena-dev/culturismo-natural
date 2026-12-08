# Plan de desarrollo: Culturismo Natural

> **Qué está definido y qué no.** Lo definido: los 28 RF, los 15 RNF y su reparto por entrega del curso (Tabla 1 del documento de requerimientos). Lo que es **propuesta, no decidido**: el orden fino de los pasos, la división en pasos pequeños y las fechas exactas. Ajustar con el equipo antes de empezar cada entrega.

## 1. Entregas del curso

Del documento de requerimientos (Tabla 1, "Planificación del proyecto por etapas"):

| Entrega | Semana | Entregables propuestos | RF |
| --- | --- | --- | --- |
| 1 | 5 | Documento de requerimientos, diagramas de casos de uso, modelo de datos inicial y entorno de desarrollo operativo. | — |
| 2 | 10 | Módulos de acceso y suscripción, perfil del cliente y planes de entrenamiento, con interfaz web y API funcionando. | RF-01 a RF-16 |
| 3 | 15 | Módulo de nutrición y documentos, seguimiento y comunicación, pruebas, correcciones y presentación final. | RF-17 a RF-28 |

**Las semanas 5, 10 y 15 las propuso el equipo en el documento; el profesor no las ha confirmado.** Confirmar fechas reales, la hora de exposición y si se entregan juntos el Word y el PowerPoint.

Trabajo en equipo: el desarrollo, la documentación, la investigación y los laboratorios son del equipo. El repo es nuevo y el del compañero (`VladFenn22/fitness-naturalCR`) es solo referencia: el profesor aceptó la idea, no el código.

Estado actual (15/10/2026):

- El documento de requerimientos (v1.0) y la presentación ya se hicieron, y al profesor le gustaron la idea y el documento.
- **P0 y P1 completados** (octubre de 2026): repo `culturismo-natural` en GitHub, monorepo pnpm, API con `/health`, web con Next.js y PostgreSQL en Docker. Detalle en `@docs/bitacora-instalacion.md`.
- El **modelo de datos está aprobado como base de trabajo** (15/10/2026), con sus 9 decisiones de diseño resueltas (ver `@docs/modelo-datos.md`, sección 9).
- **P2 completado** (octubre de 2026): Prisma 6.19.3 instalado, migración 1 (`init_modulo_a`) aplicada con las 7 tablas del Módulo A, y las restricciones probadas con `pnpm db:test` (27 casos correctos). Detalle en `@docs/bitacora-instalacion.md`, sección 11.
- **P3 completado** (octubre de 2026): Clerk en la web (`/sign-in`, `/sign-up`, `/app` protegida) y en la API (`requireRole`, `GET /me`), con paneles por rol bajo `/app`. Detalle en `@docs/bitacora-instalacion.md`, sección 12.
- **P4 completado** (octubre de 2026): páginas públicas, formulario `/aplicar`, gestión de solicitudes del administrador y canje de invitación en `/registro`; `/sign-up` cerrado. Se aplicó la paleta de `@docs/guia-estilos.md`. Detalle en `@docs/bitacora-instalacion.md`, sección 13.
- **P5 completado** (octubre de 2026): alta y edición de coaches y nutricionistas, asignación de cada cliente con historial, y la regla "cada profesional ve solo a sus clientes" en la API (`hasActiveAssignment`), con una lista mínima de "Mis clientes" (adelanto de RF-12). Detalle en `@docs/bitacora-instalacion.md`, sección 14.
- **P6 completado** (octubre de 2026): pago con Stripe Checkout en modo de prueba, webhook firmado que crea y actualiza `Subscription`, página `/app/client/billing` y la regla de acceso sin suscripción activa. Plan provisional de 25 USD al mes. Detalle en `@docs/bitacora-instalacion.md`, sección 15.
- **Navegación completada** (octubre de 2026), pedida al probar P6: menú por rol en `/app` y ruta de migas con "Volver" a la vista de arriba. Detalle en `@docs/bitacora-instalacion.md`, sección 16.
- **Base de datos de P7, P11 y P15 adelantada** (8/11/2026), para mostrar el modelo completo en la entrega 2: migraciones 2 a 4 (`modulo_b`, `modulo_c`, `modulo_d`) aplicadas, con lo que existen las 27 tablas, y sus restricciones probadas con `pnpm db:test` (A, B, C y D: 88 casos correctos). Falta de esos pasos la carga inicial de `Food` (P11) y decidir dónde se guardan las fotos de los check-ins (P15). Detalle en `@docs/bitacora-instalacion.md`, sección 17.
- **P8 completado** (noviembre de 2026): carga de 30 ejercicios (`pnpm db:seed`, pendiente de P7), perfil del cliente con `/app/client/onboarding` y `/app/client/perfil`, "Mis clientes" con perfil y estado, estándar de números (punto de miles, coma decimal, 2 decimales) y migración 5 (`decimales_2`). Detalle en `@docs/bitacora-instalacion.md`, sección 18. 
- **P9 completado** (26/11/2026), en tres actividades con su PR: API del plan de entrenamiento (P9-1), pantalla donde el coach lo arma (P9-2) y vista del cliente (P9-3). Detalle en `@docs/bitacora-instalacion.md`, sección 19. 
- **P10 completado** (1/12/2026): API (P10-1) y pantallas para registrar entrenamientos y ver el historial, del cliente y del coach (P10-2). Detalle en la sección 20 de la bitácora. **Siguiente:** P11 (carga de `Food`) y P12.

## 2. Reglas para ordenar el trabajo

- Primero lo que todo lo demás necesita: entorno, base de datos, autenticación y roles.
- Cada paso es pequeño y termina con algo que se pueda probar.
- Los pasos de base de datos van **antes** del módulo que los usa, con una migración por módulo.
- Cada paso cierra con los criterios de aceptación de sus RF (en `@docs/requerimientos.md`).
- Dependencias del documento: RF-12 depende de RF-10; RF-10 habilita el control de acceso de RF-06; todo caso autenticado depende de RF-05.

## 3. Resumen de pasos

| Paso | Qué se hace | Casos de uso | RNF clave | Entrega |
| --- | --- | --- | --- | --- |
| P0 | Entorno operativo (Git, Node, pnpm, Docker) | — | RNF-11 | 1 |
| P1 | Repo nuevo y estructura base del monorepo (`/health`, `.env.example`) | — | RNF-03, RNF-10, RNF-11 | 1 |
| P2 | Base de datos del Módulo A + migración 1 | (soporte de RF-01 a RF-10) | RNF-12, RNF-15 | 1 → 2 |
| P3 | Autenticación y control de acceso | RF-05, RF-06 | RNF-01, RNF-02 | 2 |
| P4 | Captación y registro por invitación | RF-01, RF-02, RF-03, RF-04 | RNF-05 | 2 |
| P5 | Administración de profesionales y asignaciones | RF-10 | RNF-02 | 2 |
| P6 | Suscripción con Stripe | RF-07, RF-08, RF-09 | RNF-04 | 2 |
| P7 | Base de datos del Módulo B + migración 2 (**hecha**, con la carga de `Exercise` en P8) | (soporte de RF-11 a RF-16) | RNF-12 | 2 |
| P8 | Perfil del cliente y clientes asignados | RF-11, RF-12 | RNF-05 | 2 |
| P9 | Plan de entrenamiento | RF-13, RF-14 | RNF-12 | 2 |
| P10 | Registro e historial de entrenamientos | RF-15, RF-16 | RNF-02 | 2 |
| P11 | Base de datos del Módulo C + migración 3 y carga de `Food` (**hecho**) | (soporte de RF-17 a RF-22) | RNF-12 | 3 |
| P12 | Metas y plan alimenticio | RF-17, RF-18, RF-19 | RNF-12 | 3 |
| P13 | Registro de comidas y cumplimiento | RF-20, RF-21 | RNF-05 | 3 |
| P14 | PDF de planes | RF-22 | — | 3 |
| P15 | Base de datos del Módulo D + migración 4 (**hecha**) | (soporte de RF-23 a RF-28) | RNF-12 | 3 |
| P16 | Check-ins semanales | RF-23, RF-24, RF-25 | RNF-02, RNF-05 | 3 |
| P17 | Mensajes y citas | RF-26, RF-27, RF-28 | RNF-02 | 3 |
| P18 | Pruebas, correcciones y cierre | RF-01 a RF-28 (verificación) | RNF-06 a RNF-09, RNF-13 | 3 |
| P19 | Contenido gráfico para la rúbrica final (logo, banner, galería, novedades, redes) | RF-01 (contenido) | RNF-08 | 3 |
| P20 | Correo de aviso a los administradores (indicación del profesor) | RF-02 | RNF-03 | 3 |

## 4. Detalle de cada paso

De P9 a P18, cada paso está dividido en actividades de un PR cada una en `docs/actividades/` (ver su `README.md`).

### Entrega 1: base del proyecto

**P0. Entorno operativo.** Verificar que estén instalados Git, Node, pnpm y Docker Desktop. *Listo cuando:* `git --version`, `node --version`, `pnpm --version` y `docker --version` responden.

**P1. Repo nuevo y estructura base.** Crear `C:\Proyectos\culturismo-natural` con Git y un monorepo pnpm (`apps/api`, `apps/web`, `packages/shared`, `docs/`); copiar `CLAUDE.md` y `docs/`; levantar la base PostgreSQL con Docker; arrancar la API con una ruta `/health`; crear `.env.example` sin secretos. Se toma el repo `VladFenn22/fitness-naturalCR` solo como referencia y se evitan sus errores (paquete mal ubicado en `packages/src/`, carpeta suelta con nombre raro, falta de `.env.example`). *Listo cuando:* el entorno se levanta en 5 comandos o menos (RNF-11), `/health` responde y `.env` está excluido del control de versiones (RNF-03).

**P2. Base de datos del Módulo A.** **Completado.** *Requisito previo:* ya cumplido; las 9 decisiones de `@docs/modelo-datos.md` están resueltas (sección 9). Se instala Prisma 6 en `apps/api` y se crea `prisma/schema.prisma`. Crear o ajustar en `schema.prisma`: `Lead`, `Profile`, `ProfessionalProfile`, `ProfessionalAssignment`, `Plan`, `Subscription`, `StripeEvent`. Escribir los índices filtrados y CHECK a mano en el SQL de la migración. *Listo cuando:* `prisma migrate dev` corre en una base limpia y las restricciones rechazan datos inválidos y duplicados (RNF-12).

### Entrega 2: acceso, suscripción, perfil y entrenamiento (RF-01 a RF-16)

**P3. Autenticación y control de acceso.** **Completado.** Integrar Clerk (`/sign-in`, `/sign-up`), sincronizar el usuario con `Profile` y su `role`, y crear el middleware y las validaciones de la API que bloquean rutas sin sesión o sin rol. *Cubre:* RF-05, RF-06. *Listo cuando:* credenciales válidas llevan al panel del rol; sin sesión no se accede a `/app` ni a servicios protegidos.

**P4. Captación y registro por invitación.** **Completado.** Páginas públicas `/` y `/servicios`; formulario `/aplicar`; lista de solicitudes y aprobación para el Administrador con generación de token; canje del token. *Cubre:* RF-01, RF-02, RF-03, RF-04. *Listo cuando:* una solicitud válida se crea en estado "nuevo", el administrador la aprueba y obtiene un enlace, y ese enlace se puede usar una sola vez.

**P5. Profesionales y asignaciones.** **Completado.** Alta de coaches y nutricionistas y asignación de cada cliente. Desde aquí se aplica en la API la regla "cada profesional ve solo a sus clientes". *Cubre:* RF-10. *Listo cuando:* cada cliente queda con un coach y un nutricionista.

**P6. Suscripción con Stripe.** **Completado.** Sesión de pago en modo suscripción (modo pruebas), páginas de éxito y cancelación, webhook con verificación de firma, y `/app/client/billing`. Requiere cargar un `Plan` (precio y `stripe_price_id` por definir). *Cubre:* RF-07, RF-08, RF-09. *Listo cuando:* un evento firmado actualiza la suscripción, uno con firma inválida se rechaza, y el cliente ve "activa" o "inactiva" con su fecha de renovación.

**P7. Base de datos del Módulo B.** **Completado** (la carga de `Exercise` se hizo en P8). `ClientProfile`, `Exercise`, `TrainingPlan`, `TrainingDay`, `TrainingExercise`, `WorkoutLog`, `WorkoutLogSet`; migración 2 con el índice de un solo plan activo y los CHECK de rangos; carga inicial de `Exercise`.

**P8. Perfil del cliente y clientes asignados.** **Completado.** Flujo `/onboarding` y edición de perfil con validación de rangos; lista de clientes asignados para coach y nutricionista (la versión mínima, con nombre y correo, ya existe desde P5; aquí se agrega el perfil y el estado). *Cubre:* RF-11, RF-12.

**P9. Plan de entrenamiento.** **Completado** (26/11/2026; actividades P9-1, P9-2 y P9-3). El coach crea el plan (días, ejercicios, series, repeticiones, RIR, descanso, tempo, notas), la API desactiva el plan anterior y el cliente consulta su plan activo. *Cubre:* RF-13, RF-14. *Listo cuando:* queda un único plan activo por cliente y, si no hay plan, se informa.

**P10. Registro e historial de entrenamientos.** **Completado** (1/12/2026; actividades P10-1 y P10-2). El cliente registra lo realizado; cliente y coach consultan el historial con las restricciones de propiedad. *Cubre:* RF-15, RF-16.

> **Cierre de la Entrega 2:** RF-01 a RF-16 funcionando en interfaz web y API.

### Entrega 3: nutrición, seguimiento, pruebas y cierre (RF-17 a RF-28)

**P11. Base de datos del Módulo C.** **Completado** (carga de `Food` el 1/12/2026, actividad P11-1). `MacroTarget`, `Food`, `MealPlan`, `MealPlanDay`, `MealPlanMeal`, `MealPlanItem`, `MealLog`; migración 3; carga inicial de `Food`. La carga de `Food` (49 alimentos) está en `pnpm db:seed`.

**P12. Metas y plan alimenticio.** **Completado** (1/12/2026; actividades P12-1, P12-2 y P12-3). El nutricionista define la meta de macronutrientes y arma el plan; el cliente los consulta. *Cubre:* RF-17, RF-18, RF-19.

**P13. Comidas y cumplimiento.** **Completado** (1/12/2026; actividades P13-1 y P13-2). Registro de comidas del cliente; consulta con totales por día y porcentaje de cumplimiento (consulta o vista `DailyMacroSummary`). *Cubre:* RF-20, RF-21. *Listo cuando:* los totales coinciden con la suma de los registros del día.

**P14. PDF de planes.** **Completado** (1/12/2026; actividad P14-1, con `pdfmake` en la API). Generar el PDF del plan de entrenamiento y del alimenticio. *Cubre:* RF-22.

**P15. Base de datos del Módulo D.** `WeeklyCheckIn`, `CheckInPhoto`, `CheckInComment`, `Conversation`, `Message`, `Appointment`; migración 4. Decidir dónde se guardan las fotos (la BD solo guarda la referencia).

**P16. Check-ins semanales.** **Completado** (1/12/2026; actividades P16-1, P16-2 y P16-3). Envío del check-in (uno por cliente y semana), historial y revisión con comentario por el profesional. *Cubre:* RF-23, RF-24, RF-25.

**P17. Mensajes y citas.** **Completado** (1/12/2026; actividades P17-1 a P17-4). Conversación cliente–profesional con indicador de visto; agenda de citas con fecha futura y cambio de estado con transiciones válidas. *Cubre:* RF-26, RF-27, RF-28.

**P18. Pruebas, correcciones y cierre.** **Completado** (3/12/2026; actividad P18-1). Resultado en `docs/pruebas-aceptacion.md`: los 28 RF pasan; RNF-06 (carga) y RNF-09 (navegadores) quedan para la prueba manual y el entorno de demostración. Se agregaron `pnpm dev:check-access`, `pnpm db:backup` y `pnpm db:restore`, y se corrigió un desborde a 768 px (PR #23). Recorrer los criterios de aceptación de los 28 RF y los métodos de validación de los RNF: acceso sin sesión y entre roles (RNF-01, RNF-02), revisión de secretos (RNF-03), carga básica (RNF-06), `/health` (RNF-07), pantallas entre 360 y 1920 px (RNF-08), navegadores (RNF-09), respaldo y restauración (RNF-13). Preparar la presentación final.

**P19. Contenido gráfico para la rúbrica final.** **Completado** (5/12/2026; actividad P19-1). Agregado después del cierre para cubrir los criterios sencillos de la rúbrica de la entrega final sin cambiar los RF ni el stack: logo original, banner y galería de ilustraciones en `/servicios`, novedades en la portada y enlaces a redes (provisionales). Lo que cambiaría el alcance (correos, jQuery o Bootstrap, carro, video) se consultó al profesor (CLAUDE.md, preguntas 28 a 31).

**P20. Correo de aviso a los administradores.** **Completado** (7/12/2026; actividad P20-1). Por indicación del profesor, al llegar una solicitud de acceso (RF-02) la API avisa por correo a los administradores activos (nodemailer; Ethereal en desarrollo si no hay SMTP).

## 5. Pendientes que bloquean pasos

| Bloquea | Pendiente |
| --- | --- |
| P1 | Nombre del repo decidido (`culturismo-natural`). Pendiente: dar acceso al resto del grupo en GitHub (Settings, Collaborators). La guía de instalación se probó en una carpeta limpia en P18 (RNF-11); falta que otra persona la siga en su equipo. |
| Despliegue | Definir cómo se crea el primer usuario `ADMIN` en producción (en desarrollo se usa `pnpm dev:profile`). |
| P4 (contenido) | Textos comerciales de `/` y `/servicios` y el aviso de privacidad de la Ley 8968 (RNF-05): hoy son provisionales. |
| Presentación | Poner el precio y la moneda definitivos del plan (hoy 25 USD provisional): editar o crear el precio en Stripe y correr `pnpm dev:plan <price_id>`. |
| P15 | Elegir dónde se guardan las fotos de los check-ins. |
| Todas | Confirmar fechas de entrega con el profesor. |
