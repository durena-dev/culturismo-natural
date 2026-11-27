# P9-2. Web: el coach arma el plan de entrenamiento

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p9-web-coach-plan` | P9 | RF-13 | P9-1 |

## Objetivo

Pantalla donde el coach arma el plan de un cliente suyo y lo guarda con la API de P9-1.

## Incluye

- En el detalle del cliente del coach (`/app/coach/clientes/[id]`), una tarjeta **"Plan de
  entrenamiento"** con el plan activo resumido (título, días y cantidad de ejercicios) o "Sin
  plan", y el botón "Crear plan" (o "Crear plan nuevo" si ya tiene uno).
- Página `/app/coach/clientes/[id]/plan` con el formulario:
  - Título y notas del plan.
  - Agregar, quitar y reordenar días (nombre y notas).
  - En cada día, agregar, quitar y reordenar ejercicios: ejercicio del catálogo (selector con
    búsqueda o agrupado por músculo), series, repeticiones, RIR, descanso en segundos, tempo y
    notas.
  - Si ya hay plan activo, el formulario parte de una copia de ese plan y avisa: "Al guardar,
    este plan reemplaza al actual".
- Server Action que llama a la API y muestra los errores por campo que devuelva.
- `<Breadcrumbs>`: Mis clientes → nombre del cliente → Plan de entrenamiento.

## No incluye

- La API (P9-1) ni la vista del cliente (P9-3).
- Plantillas de planes o copiar planes entre clientes.

## Notas técnicas

- El detalle del cliente (`ClientDetail` en `apps/web/src/components/my-clients.tsx`) es el mismo
  para coach y nutricionista: la tarjeta nueva se muestra solo al coach (por ejemplo, con una
  prop según `basePath` o el rol), sin romper la vista del nutricionista.
- El formulario dinámico es un componente `"use client"`. No puede importar `lib/api.ts`: los
  ejercicios del catálogo y el plan actual se leen en el Server Component de la página y se pasan
  como props.
- Los tipos compartidos (plan, día, ejercicio) van en un archivo sin dependencias del servidor,
  como `lib/experience.ts`.
- En celular (360 px) cada ejercicio se ve como tarjeta, no como tabla.

## Listo cuando

- El coach crea un plan de 3 días con varios ejercicios y lo ve en el detalle del cliente.
- Un error de validación (por ejemplo, repeticiones `8 a 10`) se muestra junto al campo y no se
  pierde lo que el coach escribió.
- Crear otro plan reemplaza al anterior.
- Un coach que entra por URL a un cliente que no es suyo ve "Acceso denegado".
- Se usa bien a 360 px y en computadora.
