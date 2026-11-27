# AGENTS.md — instrucciones para agentes de código (Codex y similares)

Proyecto **Culturismo Natural**: plataforma web de asesoría en entrenamiento y nutrición (curso
Programación de Aplicaciones y Servicios Web, ULACIT). Monorepo pnpm con Next.js 16 + Tailwind 4
(`apps/web`), Express 5 + TypeScript + Zod + Prisma 6 (`apps/api`) y PostgreSQL 16 en Docker.

## Antes de escribir código

1. Lee **`CLAUDE.md`** completo: es la fuente principal de contexto del proyecto (estado, stack,
   versiones, estructura, estándar de código y preguntas abiertas). Todo lo que dice ahí vale
   también para ti, aunque el nombre del archivo mencione a otra herramienta.
2. Lee **`docs/guia-colaboracion.md`**: cómo se trabaja con ramas y PR.
   Si te asignan una actividad por código (por ejemplo "P9-1"), su ficha está en
   **`docs/actividades/`**: síguela al pie de la letra (rama, alcance, "No incluye" y "Listo
   cuando"), junto con las reglas comunes de `docs/actividades/README.md`. Si la ficha tiene
   "Decisiones antes de empezar" sin resolver, pregunta antes de programar.
3. Según la tarea, lee el documento que corresponda **antes** de programar:
   - `docs/requerimientos.md` y `docs/casos-de-uso.md` (RF-01 a RF-28, mismo código).
   - `docs/modelo-datos.md`: fuente de verdad del esquema (nombres exactos de tablas y campos).
   - `docs/plan-desarrollo.md`: qué cubre cada paso (P0 a P18).
   - `docs/guia-estilos.md`: colores, componentes y el **estándar de números** (sección 6.1).
4. Mira cómo está hecho un paso parecido ya terminado (por ejemplo P8: perfil del cliente) y
   sigue el mismo patrón en lugar de inventar uno nuevo.

## Reglas que no se negocian

- **Una tarea = una rama = un PR** contra `main`. Nunca trabajes ni hagas push directo a `main`.
  Rama: `feat/p11-carga-food`, `fix/...`, `docs/...`.
- **Alcance:** haz solo lo que pide la tarea. Lo que encuentres fuera de alcance, anótalo en la
  descripción del PR como "Pendientes", no lo arregles en el mismo PR.
- **Seguridad (RF-06, RNF-01, RNF-02):** toda ruta privada de la API usa `requireRole(...)`;
  toda ruta de profesional que reciba un cliente comprueba `hasActiveAssignment` antes de leer
  datos; el cliente se identifica con `req.profile`, **nunca** con un id que mande el navegador.
- **Validación (RNF-12):** entradas con Zod en `apps/api/src/schemas/` con mensajes en español
  que digan cómo corregir el error; restricciones también en la base.
- **Base de datos:** cambios de esquema **siempre** con migración de Prisma
  (`--create-only`, revisar el SQL, agregar a mano CHECK e índices filtrados, aplicar). Cada
  migración lleva su prueba SQL en `apps/api/prisma/tests/`. **Una sola migración por PR**, y
  antes de crearla actualiza tu rama con `main` (ver la guía de colaboración).
- **Secretos (RNF-03):** nunca subas `.env` ni claves. Si agregas una variable, súmala a
  `.env.example` sin valor real.
- **Web:** un componente `"use client"` no puede importar `apps/web/src/lib/api.ts` ni nada que
  lo importe (trae Clerk del servidor). Interfaz en español, responsiva desde 360 px, con las
  clases de `apps/web/src/components/ui.ts`. Si agregas una sección de `/app`, súmala a
  `linksByRole` en `apps/web/src/components/app-nav.tsx`.
- **Números:** punto de miles, coma decimal y 2 decimales. Mostrar con `formatNumber` /
  `formatMoney` (`apps/web/src/lib/number.ts`); leer en la API con `localeNumber`
  (`apps/api/src/schemas/common.ts`).
- **Documentación en el mismo PR:** si cambia un RF, caso de uso o tabla, actualiza el documento;
  al terminar un paso, súmalo a `docs/bitacora-instalacion.md` y `docs/plan-desarrollo.md`.
- Usa **pnpm**, nunca npm ni yarn.

## Antes de abrir el PR (deben pasar)

```
pnpm --filter @culturismo/api typecheck
pnpm --filter @culturismo/web lint
pnpm --filter @culturismo/web exec tsc --noEmit
pnpm db:test            # si tocaste la base
```

El CI de GitHub corre lo mismo en cada PR. Completa la plantilla del PR (qué se hizo, cómo se
probó, capturas si hay pantallas nuevas).
