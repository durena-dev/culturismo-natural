# P12-3. Web: el nutricionista arma y el cliente ve el plan alimenticio

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p12-web-plan-alimenticio` | P12 | RF-18, RF-19 | P12-1, P12-2 |

## Objetivo

Pantallas para armar el plan alimenticio (nutricionista) y consultarlo junto con la meta
(cliente).

## Incluye

- **Nutricionista:** en el detalle del cliente, tarjeta "Plan alimenticio" (resumen o "Sin
  plan") y página `/app/nutritionist/clientes/[id]/plan` con el formulario:
  - Título y notas.
  - Días (1 a 7) y, en cada día, comidas (desayuno, almuerzo, cena, merienda) y, en cada
    comida, alimentos del catálogo con su cantidad de porciones.
  - Totales del día calculados mientras arma (calorías y macros) y, si hay meta, la
    comparación con la meta.
  - Si ya hay plan vigente, parte de una copia y avisa que lo reemplaza.
- **Cliente:** página `/app/client/nutricion` con la meta vigente arriba y el plan por día y
  comida; mensajes si no hay plan o no hay meta (RF-19, 2a). Enlace "Nutrición" en
  `linksByRole.CLIENT` con ícono nuevo.
- Cantidades y totales con `formatNumber`; la porción se muestra como el alimento la define
  (por ejemplo, `1,50 × 100 g`).

## Notas técnicas

- Como en P9-2: el formulario es `"use client"` y recibe el catálogo de alimentos y el plan
  actual como props desde el Server Component. Con ~50 alimentos, filtrarlos en el navegador
  está bien.
- Los totales en vivo se calculan en el navegador solo para mostrar; los que valen son los de
  la API.

## Listo cuando

- Natalia arma un plan de 2 días para Laura y Laura lo ve con la meta arriba.
- Los totales que ve Natalia al armar coinciden con los que muestra la API.
- Mario, sin plan, ve el mensaje correspondiente.
- Se usa bien a 360 px.
