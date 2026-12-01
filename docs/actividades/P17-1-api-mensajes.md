# P17-1. API de mensajes

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p17-api-mensajes` | P17 | RF-26 | — |

## Objetivo

Conversación entre el cliente y cada profesional asignado, con indicador de visto.

## Incluye

- `GET /conversations` (cliente, coach o nutricionista): las conversaciones posibles de quien
  llama, una por cada pareja con **asignación vigente**, con el otro participante, el último
  mensaje y cuántos no leídos tiene. Las parejas sin conversación todavía aparecen igual (se
  crea al enviar el primer mensaje).
- `GET /conversations/:otherProfileId/messages`: mensajes de la pareja, del más viejo al más
  nuevo, con paginación simple (propuesta: los últimos 50 y `?antes=<fecha>` para más). Al
  consultarlos, marca `read_at = now()` en los mensajes recibidos sin leer (RF-26, paso 4).
- `POST /conversations/:otherProfileId/messages`: crea o reutiliza la `Conversation` (UNIQUE
  `client_id`, `professional_id`) y guarda el `Message` con `sender_id = req.profile.id`.
- Esquema Zod en `apps/api/src/schemas/message.ts`.

## Seguridad (lo más importante de esta actividad)

- La pareja se arma con `req.profile` y el id del otro; la API decide quién es el cliente y quién
  el profesional según los roles. Si quien llama es cliente, el otro debe ser un profesional
  **asignado a él**; si es profesional, el otro debe ser un cliente suyo (`hasActiveAssignment`).
  Si no, 403.
- Cliente con cliente o profesional con profesional: 403.
- Sin `requireActiveSubscription`: se decide abajo.

## Decisiones antes de empezar

**Aplicadas el 1/12/2026** con las propuestas de abajo (detalle en `docs/bitacora-instalacion.md`, sección 26).

- **¿El cliente sin suscripción activa puede escribir?** La regla de P6 dice que sin suscripción
  solo puede ver, pagar y completar su perfil. Propuesta: puede **leer** pero no **enviar**.
- **Largo máximo del mensaje:** propuesta: 2000 caracteres.
- **Asignación terminada:** propuesta: el historial sigue visible para el cliente, pero ya no
  se puede escribir.
- **Tiempo real:** no lo pide RF-26. Propuesta: la web consulta cada pocos segundos mientras la
  conversación está abierta; sin WebSockets.

## Listo cuando

- Laura escribe a Andrés; Andrés lo ve como no leído; al abrirlo, Laura ve "Visto".
- Laura no puede escribirle a Beatriz (403), ni Beatriz a Laura.
- Dos mensajes seguidos usan la misma `Conversation`.
