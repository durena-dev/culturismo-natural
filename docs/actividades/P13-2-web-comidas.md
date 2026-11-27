# P13-2. Web: registrar comidas y ver cumplimiento

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p13-web-comidas` | P13 | RF-20, RF-21 | P13-1 |

## Objetivo

Pantallas para que el cliente registre sus comidas y vea sus totales y su cumplimiento, y para
que el nutricionista vea el historial de cada cliente suyo.

## Incluye

- **Cliente**, dentro de la sección Nutrición (`/app/client/nutricion/comidas`):
  - Formulario: fecha (hoy por defecto), tipo de comida, descripción, calorías y macros
    (`formatNumberInput` en los gramos).
  - Resumen del día: totales y barras de cumplimiento de calorías, proteína, carbohidratos y
    grasas frente a la meta, con el número en texto (el color nunca es el único indicador).
  - Historial por días con filtro de fechas.
- **Nutricionista:** en el detalle del cliente, sección "Comidas y cumplimiento" con los últimos
  días y enlace al historial completo.
- Sin meta: totales visibles y el texto "Sin meta definida" en lugar del porcentaje.
- Sin suscripción activa: el formulario se reemplaza por el aviso con enlace a "Mi
  suscripción".

## Listo cuando

- Laura registra desayuno y almuerzo y ve los totales del día actualizados al instante.
- Natalia ve esos registros y el cumplimiento; Andrés (coach) no ve esta sección.
- Las barras pasan de 100 % sin romper el diseño.
- Se usa bien a 360 px.
