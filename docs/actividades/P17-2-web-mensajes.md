# P17-2. Web: mensajes

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p17-web-mensajes` | P17 | RF-26 | P17-1 |

## Objetivo

Pantalla de mensajes para cliente, coach y nutricionista.

## Incluye

- `/app/<rol>/mensajes` (o una ruta común `/app/mensajes` si se justifica en el PR): lista de
  conversaciones con nombre, rol del otro, último mensaje y contador de no leídos.
- Conversación: mensajes en burbujas (propios a la derecha), hora con la zona de Costa Rica,
  "Visto" en el último mensaje propio leído, y caja para escribir con botón "Enviar".
- Actualización periódica mientras la conversación está abierta (según la decisión de P17-1).
- Enlace "Mensajes" en `linksByRole` de los tres roles, con el contador de no leídos si no
  complica el menú.
- En celular: la lista y la conversación son pantallas distintas (la conversación con "Volver").

## Notas técnicas

- La parte que consulta cada pocos segundos es `"use client"` y no puede importar `lib/api.ts`:
  usar una Server Action o una ruta de Next (`app/api/...`) que reenvíe el token.
- El texto del mensaje se muestra como texto (React ya lo escapa): no usar
  `dangerouslySetInnerHTML`.

## Listo cuando

- Laura y Andrés conversan desde dos navegadores y los mensajes aparecen sin recargar.
- El "Visto" aparece cuando el otro abre la conversación.
- Se usa bien a 360 px, con el teclado del celular abierto.
