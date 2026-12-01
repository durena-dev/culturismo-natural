# P12-1. Metas de macronutrientes (API y web)

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p12-metas-macros` | P12 | RF-17, RF-19 (parte de metas) | — |

## Objetivo

El nutricionista define la meta diaria de calorías y macros de un cliente suyo; la nueva
reemplaza a la anterior; el cliente ve su meta vigente.

## Incluye

**API**

- `PUT /professional/clients/:id/macro-target` (`requireRole("NUTRITIONIST")` +
  `hasActiveAssignment`): en una transacción desactiva la meta vigente y crea la nueva con
  `nutritionist_id = req.profile.id`.
- `GET /professional/clients/:id/macro-target` (nutricionista o coach asignado): meta vigente o
  `null`.
- `GET /client/macro-target` (`requireRole("CLIENT")`, solo consulta): la meta vigente o `null`.
- Esquema Zod en `apps/api/src/schemas/macro-target.ts`.

**Web**

- En el detalle del cliente del nutricionista, tarjeta **"Meta diaria"** con calorías,
  proteína, carbohidratos y grasas, y botón "Definir meta" / "Cambiar meta" que abre
  `/app/nutritionist/clientes/[id]/meta`.
- Formulario con los cuatro campos (`inputMode="decimal"` y `formatNumberInput` en los gramos).
- Para el cliente: tarjeta "Mi meta diaria" en `/app/client` (o "Tu nutricionista todavía no
  define tu meta").

## Datos y validación

`MacroTarget` (`docs/modelo-datos.md`): `calories` entero > 0; `protein_g`, `carbs_g` y `fat_g`
≥ 0 con 2 decimales (`localeNumber`). RF-17 pide valores positivos: rechazar negativos con
mensaje claro. El índice único de una meta vigente por cliente ya está en la base.

## Decisiones antes de empezar

**Aplicadas el 1/12/2026** con las propuestas de abajo (detalle en `docs/bitacora-instalacion.md`, sección 21).

- **Máximos razonables** (para atrapar errores de tipeo). Propuesta: calorías hasta 10.000;
  cada macro hasta 1.000 g.
- **Aviso de coherencia** (opcional): mostrar, sin bloquear, si `4·P + 4·C + 9·G` se aleja más
  de un 10 % de las calorías. Propuesta: sí, como aviso en la pantalla.

## No incluye

- El plan alimenticio (P12-2 y P12-3) ni el cumplimiento (P13).

## Listo cuando

- Natalia define la meta de Laura; al cambiarla, solo queda una vigente.
- Andrés (coach) ve la meta pero no puede cambiarla (403 en el `PUT`).
- Laura ve su meta en el inicio; Mario, sin meta, ve el aviso.
- `-5` o `abc` en un campo se rechaza con mensaje claro.
