# P11-1. Carga inicial del catálogo `Food`

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p11-carga-food` | P11 | soporte de RF-18 | — |

## Objetivo

Llenar el catálogo `Food` con unos **50 alimentos** y sus valores nutricionales, para que el
nutricionista pueda armar planes (P12). Es lo único que falta de P11: la tabla ya existe
(migración 3).

## Incluye

- Agregar los alimentos a `apps/api/prisma/seed.ts`, junto a los ejercicios, con `upsert` por
  `name`, como se hizo con `Exercise`: correr `pnpm db:seed` dos veces no duplica nada.
- Mensaje final del seed con cuántos alimentos se cargaron, igual que el de ejercicios.
- Documentación: `docs/modelo-datos.md` (sección 7: ya hay lista inicial de `Food`),
  `docs/plan-desarrollo.md` (P11 completo), `docs/bitacora-instalacion.md` y la pregunta abierta
  15 de `CLAUDE.md`.

## No incluye

- Pantallas ni rutas de la API para el catálogo (eso es P12-2).
- Cambios a la tabla `Food`.

## Datos (`docs/modelo-datos.md`, tabla `Food`)

`name` (único), `serving_size` (> 0), `serving_unit` (`g`, `ml` o `unidad`), `calories`,
`protein_g`, `carbs_g`, `fat_g`, todos por porción de referencia y con 2 decimales.

## Decisiones antes de empezar (las aprueba quien lidera)

**Resuelto el 1/12/2026:** quien lidera aprobó las propuestas de esta sección tal como están.

1. **Porción de referencia.** Propuesta: 100 `g` para sólidos, 100 `ml` para líquidos y 1
   `unidad` solo cuando así se mide en la práctica (por ejemplo, huevo o tortilla).
2. **Fuente de los valores.** No se inventan. Propuesta: Tabla de Composición de Alimentos de
   Centroamérica (INCAP) y, para lo que no esté ahí, USDA FoodData Central. La fuente se anota en
   un comentario por grupo en `seed.ts` y en el PR.
3. **La lista.** Alimentos comunes en Costa Rica, por grupos: proteínas (pollo, res, cerdo,
   pescado, atún, huevo, claras), lácteos (leche, yogur griego, queso), cereales y tubérculos
   (arroz, avena, pan, tortilla, papa, camote, yuca, plátano), leguminosas (frijoles, lentejas,
   garbanzos), frutas, verduras, grasas (aguacate, aceite de oliva, maní, mantequilla de maní) y
   suplementos comunes (proteína de suero). **Primero se propone la lista completa con sus
   valores en el PR (o en un mensaje) y se programa cuando quien lidera la aprueba.**

## Listo cuando

- `pnpm db:seed` carga los ~50 alimentos y, corrido de nuevo, no duplica.
- Cada alimento tiene porción, unidad y los cuatro valores, con su fuente anotada.
- `pnpm db:studio` muestra la tabla `Food` llena.
- Las comprobaciones de `AGENTS.md` pasan.

## Cómo probar

```
pnpm db:seed
pnpm db:seed
pnpm db:studio
```

La segunda corrida debe decir el mismo total en la tabla.
