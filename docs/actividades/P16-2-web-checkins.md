# P16-2. Web: check-ins del cliente y revisión del profesional

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p16-web-checkins` | P16 | RF-23, RF-24, RF-25 | P16-1 |

## Objetivo

Pantallas para enviar el check-in semanal y ver el historial (cliente), y para revisar y
comentar los check-ins (coach y nutricionista).

## Incluye

- **Cliente:** `/app/client/check-ins` con:
  - Estado de esta semana: "Pendiente de enviar" con botón, o "Enviado" / "Revisado" con
    `status-pill`.
  - Formulario (`/app/client/check-ins/nuevo`): peso, cintura, horas de sueño, pasos
    promedio por día, adherencia (0–100), ánimo (1–5, con texto además de la escala) y notas.
    Pesos y medidas con `formatNumberInput`.
  - Historial por semana con los valores y los comentarios de sus profesionales.
  - Enlace "Check-ins" en `linksByRole.CLIENT`.
- **Coach y nutricionista:**
  - Enlace "Check-ins" en su menú con la lista de **pendientes** de todos sus clientes.
  - Detalle de un check-in con los valores, los comentarios y el formulario para comentar; al
    enviar queda "Revisado".
  - En el detalle del cliente, sección con el historial de check-ins.
- Estados con `status-pill` y colores de estado de la guía (`SUBMITTED` = "Enviado",
  `REVIEWED` = "Revisado").

## No incluye

- Fotos (P16-3). Gráficos de evolución (no los pide RF-24).

## Listo cuando

- Laura envía el check-in de la semana; un segundo intento muestra el mensaje de duplicado.
- Andrés lo ve en sus pendientes, lo comenta y desaparece de pendientes; Laura ve el
  comentario.
- Beatriz no lo ve ni entrando por URL.
- Se usa bien a 360 px.
