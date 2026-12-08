# Actividades de desarrollo (P9 a P18)

Cada archivo de esta carpeta es **una actividad = una rama = un PR**. Están escritas para que quien
lidera solo diga "haz la actividad P9-1" y quien la toma (persona, Codex o Claude Code) tenga todo:
qué hacer, qué no hacer, qué archivos tocar, qué reglas aplicar y cuándo está lista.

Los pasos (P9, P10, ...) vienen de `docs/plan-desarrollo.md`; los RF, de `docs/requerimientos.md` y
`docs/casos-de-uso.md`; las tablas, de `docs/modelo-datos.md`. **Las 27 tablas ya existen**
(migraciones 1 a 5), así que ninguna actividad necesita migración salvo que la ficha lo diga.

## Cómo pedir una actividad

Quien lidera le dice a su compañero (o le pega a Codex):

> Lee `AGENTS.md` y `docs/actividades/<archivo de la actividad>`. Haz esa actividad: crea la rama
> que indica desde `main` actualizado, muéstrame el plan antes de programar, y al terminar corre
> las comprobaciones y abre el PR con la plantilla.

Antes de asignar, revisa en la tabla que sus **dependencias** estén unidas a `main` y que la
sección **"Decisiones antes de empezar"** de la ficha esté resuelta (las propuestas que trae cada
ficha se dan por buenas si quien lidera las aprueba; entonces se anotan en el documento que diga).

## Tabla de actividades

Estado: Pendiente → En curso (con rama) → En revisión (PR abierto) → Hecha (unida a `main`).
Quien lidera actualiza esta tabla al asignar y al unir cada PR.

| Código | Actividad | RF | Depende de | Bloqueada por | Responsable | Estado |
| --- | --- | --- | --- | --- | --- | --- |
| [P11-1](P11-1-carga-food.md) | Carga inicial del catálogo `Food` | (RF-18) | — | — | Líder (con Claude Code) | Hecha |
| [P9-1](P9-1-api-plan-entrenamiento.md) | API del plan de entrenamiento | RF-13, RF-14 | — | — | Líder (con Claude Code) | Hecha |
| [P9-2](P9-2-web-coach-arma-plan.md) | Web: el coach arma el plan | RF-13 | P9-1 | — | Líder (con Claude Code) | Hecha |
| [P9-3](P9-3-web-cliente-ve-plan.md) | Web: el cliente ve su plan | RF-14 | P9-1 | — | Líder (con Claude Code) | Hecha |
| [P10-1](P10-1-api-entrenamientos.md) | API de registro e historial de entrenamientos | RF-15, RF-16 | P9-1 | — | Líder (con Claude Code) | Hecha |
| [P10-2](P10-2-web-entrenamientos.md) | Web: registrar e historial de entrenamientos | RF-15, RF-16 | P10-1, P9-3 | — | Líder (con Claude Code) | Hecha |
| [P12-1](P12-1-metas-macros.md) | Metas de macronutrientes (API y web) | RF-17, RF-19 | — | — | Líder (con Claude Code) | Hecha |
| [P12-2](P12-2-api-plan-alimenticio.md) | API del plan alimenticio | RF-18, RF-19 | P11-1 | — | Líder (con Claude Code) | Hecha |
| [P12-3](P12-3-web-plan-alimenticio.md) | Web: el nutricionista arma y el cliente ve el plan alimenticio | RF-18, RF-19 | P12-1, P12-2 | — | Líder (con Claude Code) | Hecha |
| [P13-1](P13-1-api-comidas.md) | API de registro de comidas y cumplimiento | RF-20, RF-21 | P12-1 | — | Líder (con Claude Code) | Hecha |
| [P13-2](P13-2-web-comidas.md) | Web: registrar comidas y ver cumplimiento | RF-20, RF-21 | P13-1 | — | Líder (con Claude Code) | Hecha |
| [P14-1](P14-1-pdf-planes.md) | PDF del plan de entrenamiento y del alimenticio | RF-22 | P9-1, P12-2 | — | Líder (con Claude Code) | Hecha |
| [P16-1](P16-1-api-checkins.md) | API de check-ins semanales (sin fotos) | RF-23, RF-24, RF-25 | — | — | Líder (con Claude Code) | Hecha |
| [P16-2](P16-2-web-checkins.md) | Web: check-ins del cliente y revisión del profesional | RF-23, RF-24, RF-25 | P16-1 | — | Líder (con Claude Code) | Hecha |
| [P16-3](P16-3-fotos-checkin.md) | Fotos del check-in | RF-23 | P16-2 | — | Líder (con Claude Code) | Hecha |
| [P17-1](P17-1-api-mensajes.md) | API de mensajes | RF-26 | — | — | Líder (con Claude Code) | Hecha |
| [P17-2](P17-2-web-mensajes.md) | Web: mensajes | RF-26 | P17-1 | — | Líder (con Claude Code) | Hecha |
| [P17-3](P17-3-api-citas.md) | API de citas | RF-27, RF-28 | — | — | Líder (con Claude Code) | Hecha |
| [P17-4](P17-4-web-citas.md) | Web: agenda de citas | RF-27, RF-28 | P17-3 | — | Líder (con Claude Code) | Hecha |
| [P18-1](P18-1-pruebas-cierre.md) | Pruebas de aceptación y cierre | RF-01 a RF-28 | todas | — | Líder (con Claude Code) | Hecha |
| [P19-1](P19-1-contenido-publico.md) | Contenido gráfico de las páginas públicas (rúbrica final) | RF-01 | P18-1 | — | Líder (con Claude Code) | Hecha |
| [P20-1](P20-1-correo-admin.md) | Correo de aviso a los administradores | RF-02 | — | — | Líder (con Claude Code) | Hecha |

## Cómo repartir sin pisarse

- **Trabajo en paralelo sin conflictos:** hay cuatro líneas independientes al inicio:
  entrenamiento (P9-1), nutrición (P11-1 y P12-1), check-ins (P16-1) y mensajes (P17-1). Dos
  personas pueden trabajar a la vez si cada una toma una línea distinta.
- **Archivos que tocan casi todas** (`apps/api/src/index.ts`, `apps/web/src/components/app-nav.tsx`,
  `docs/bitacora-instalacion.md`, `docs/plan-desarrollo.md`): cambios de pocas líneas y solo en su
  sección. Si hay conflicto, se resuelve con `git pull origin main` en la rama (ver
  `docs/guia-colaboracion.md`, sección 3).
- **Menú del cliente:** la barra inferior del celular ya tiene 3 enlaces (Inicio, Perfil,
  Suscripción). Con entrenamiento, nutrición, check-ins, mensajes y citas pasaría de 8. La primera
  actividad web que lleve el menú a más de 5 enlaces debe proponer en su PR cómo agruparlos (por
  ejemplo un enlace "Más"), sin decidirlo por su cuenta.
- **Patrón a copiar:** P8 (perfil del cliente) es la referencia de cómo se hace una actividad
  completa: esquema Zod en `apps/api/src/schemas/`, router en `apps/api/src/routes/`, tipos y
  llamadas en `apps/web/src/lib/`, Server Action en la carpeta de la página y formulario
  `"use client"` aparte.

## Reglas comunes a todas las fichas

No se repiten en cada ficha; valen siempre (detalle en `AGENTS.md` y `CLAUDE.md`):

1. Ruta privada de la API → `requireRole(...)`. Ruta de profesional con un cliente →
   `hasActiveAssignment` antes de leer, y 403 si no hay asignación. Cliente → `req.profile`,
   nunca un id que mande el navegador.
2. Rutas del cliente que **registran** algo → `requireActiveSubscription` después de
   `requireRole("CLIENT")`. Las que solo **consultan**, no (regla de P6: sin suscripción el
   cliente puede ver, pagar y completar su perfil).
3. Entradas validadas con Zod y mensajes en español que digan cómo corregir. Números con
   `localeNumber` y mostrados con `formatNumber` (punto de miles, coma decimal, 2 decimales).
4. Pantallas en español, responsivas desde 360 px, con `ui.ts`, `icons.tsx`, `<Breadcrumbs>` en
   cada página interna y el enlace en `linksByRole` si es una sección nueva.
5. Al terminar: `typecheck`, `lint`, `tsc` y `db:test` en verde, prueba en el navegador (también a
   ancho de celular) y, en el mismo PR, la bitácora y el plan actualizados.
6. Lo que no esté definido en `docs/` **no se inventa**: se pregunta o se anota en "Pendientes"
   del PR.
