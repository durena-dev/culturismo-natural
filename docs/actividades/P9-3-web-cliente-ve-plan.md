# P9-3. Web: el cliente ve su plan de entrenamiento

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p9-web-cliente-plan` | P9 | RF-14 | P9-1 |

## Objetivo

Que el cliente vea su plan activo organizado por día, con los ejercicios en orden.

## Incluye

- Página `/app/client/entrenamiento` que usa `GET /client/training-plan`:
  - Título, notas y nombre del coach si la API lo devuelve.
  - Un bloque por día (en celular, días plegables o pestañas) con sus ejercicios: nombre, series
    × repeticiones, RIR, descanso (mostrar `90 s` o `1 min 30 s`), tempo y notas.
  - Sin plan: mensaje "Tu coach todavía no te asigna un plan de entrenamiento" (RF-14, 2a).
- Enlace "Entrenamiento" en `linksByRole.CLIENT` con un ícono nuevo en `icons.tsx`.
- Tarjeta resumen en el inicio del cliente (`/app/client`): título del plan y número de días, o
  "Sin plan".

## No incluye

- Registrar lo entrenado (P10-2). Esta página es la que luego tendrá el botón "Registrar
  entrenamiento", pero no en esta actividad.

## Listo cuando

- Laura ve el plan que le armó Andrés, con los días y ejercicios en el mismo orden.
- Mario, sin plan, ve el mensaje de "todavía no".
- La página se lee bien a 360 px (sin desplazamiento horizontal) y en computadora.
- El menú del cliente muestra el enlace nuevo (ver la nota del README sobre la barra inferior).
