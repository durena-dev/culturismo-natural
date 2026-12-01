# P14-1. PDF del plan de entrenamiento y del plan alimenticio

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p14-pdf-planes` | P14 | RF-22 | P9-1, P12-2 (y sus pantallas, para poner el botón) |

## Objetivo

Que cliente, coach y nutricionista descarguen en PDF el plan al que tienen acceso.

## Decisión antes de empezar (bloquea la actividad)

**Resuelto el 1/12/2026:** quien lidera aprobó las propuestas de esta sección tal como están.

**Librería:** `pdfmake` o `@react-pdf/renderer` (pregunta abierta 8 de `CLAUDE.md`). Propuesta:
`pdfmake` en la API, porque el PDF se arma donde están los datos y los permisos, y no agrega
peso a la web. Al aprobarla, se instala con `pnpm --filter @culturismo/api add pdfmake` y se
cierra la pregunta 8 en `CLAUDE.md`.

## Incluye

- `GET /client/training-plan/pdf` y `GET /client/meal-plan/pdf` (cliente, su plan vigente).
- `GET /professional/clients/:id/training-plan/pdf` (coach asignado) y
  `GET /professional/clients/:id/meal-plan/pdf` (nutricionista o coach asignado).
- Respuesta `application/pdf` con `Content-Disposition: attachment; filename="..."`.
- Contenido: nombre del cliente, profesional, fecha, título, notas y el plan completo por día
  (mismos datos y formato de números que en pantalla), con los colores de la guía de estilos.
- Botón "Descargar PDF" en las páginas de plan del cliente y del profesional. La descarga pasa
  por una ruta de Next que reenvía el token (la web no habla directo con la API desde el
  navegador).
- Sin plan vigente: 404 con mensaje, y el botón no se muestra.

## Listo cuando

- El PDF abre bien en el navegador y en el visor del sistema, con tildes y "ñ" correctas.
- Contiene todo el plan (ningún día ni ejercicio o alimento falta).
- Un profesional sin asignación recibe 403.
