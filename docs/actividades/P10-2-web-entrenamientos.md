# P10-2. Web: registrar entrenamientos y ver el historial

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p10-web-entrenamientos` | P10 | RF-15, RF-16 | P10-1, P9-3 |

## Objetivo

Pantallas para que el cliente registre lo que entrenó y vea su historial, y para que el coach vea
el historial de cada cliente suyo.

## Incluye

- En `/app/client/entrenamiento`, botón **"Registrar entrenamiento"** en cada día del plan, que
  abre `/app/client/entrenamiento/registrar?dia=<id>` con los ejercicios de ese día ya listados
  (el cliente llena repeticiones y peso de cada serie). También se puede registrar sin día del
  plan, eligiendo ejercicios del catálogo.
- `/app/client/entrenamiento/historial`: lista de sesiones por fecha con sus series, filtro por
  rango de fechas.
- En el detalle del cliente del coach, una tarjeta o sección **"Historial de entrenamientos"**
  con las últimas sesiones y enlace a la lista completa.
- Pesos con `formatNumber` (`62,50 kg`) y campo de peso con el mismo `sanitize` del perfil
  (`formatNumberInput`).
- Si el cliente no tiene suscripción activa, el botón lleva a "Mi suscripción" con el aviso de
  que la necesita para registrar.

## No incluye

- Gráficos de progreso (no los pide RF-16).

## Listo cuando

- Laura registra la sesión del "Día 1" y la ve en su historial con los pesos bien formateados.
- Andrés ve esa sesión en el detalle de Laura; Beatriz no puede verla.
- El formulario se usa cómodo a 360 px (campos numéricos con teclado decimal).
