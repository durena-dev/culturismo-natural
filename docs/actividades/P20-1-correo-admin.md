# P20-1. Correo de aviso a los administradores

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p20-correo-admin` | P20 | RF-02 | — |

## Objetivo

Cumplir la indicación del profesor del 5/12/2026 para la rúbrica de la entrega final: el sistema debe enviar algún correo, por ejemplo un aviso de control a los administradores.

## Incluye

- Al crear una solicitud de acceso (`POST /leads`, RF-02), la API envía un correo a cada `Profile` con rol `ADMIN` activo:
  - asunto "Nueva solicitud de acceso: <nombre>";
  - los datos de la solicitud y la fecha en hora de Costa Rica;
  - un botón a `/app/admin/solicitudes`.
- `src/mail.ts` con `nodemailer` 8.0.11. Variables opcionales: `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS` y `MAIL_FROM`.
- Sin `SMTP_HOST` y fuera de producción se usa una cuenta de prueba de Ethereal: el correo no llega, pero la consola muestra un enlace para verlo.
- Si el correo falla, la solicitud igual se guarda; el error solo se anota en la consola.

## No incluye

- El correo de invitación al cliente (RF-03 sigue con el enlace copiado a mano).
- Otros avisos (pagos, citas). Se pueden sumar después con `sendMail`.

## Listo cuando

- Una solicitud válida genera el correo con los datos correctos; una inválida o repetida no lo genera.
- Tipos de la API sin errores y documentación actualizada (`requerimientos.md`, `casos-de-uso.md`, `guia-instalacion.md`, bitácora 31, `CLAUDE.md`).
