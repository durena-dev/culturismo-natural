# P16-3. Fotos del check-in

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p16-fotos-checkin` | P16 | RF-23 (fotos) | P16-2 |

## Objetivo

Que el cliente adjunte fotos (frente, lado, espalda) a su check-in y que solo él y sus
profesionales asignados puedan verlas.

## Decisión antes de empezar (bloquea la actividad)

**Resuelto el 1/12/2026:** quien lidera aprobó las propuestas de esta sección tal como están.

**Dónde se guardan los archivos** (pregunta abierta 13 de `CLAUDE.md`; la base solo guarda
`storage_key` en `CheckInPhoto`). Opciones para que el líder elija:

- **Carpeta local de la API** (por ejemplo `apps/api/uploads/`, fuera de Git): lo más simple
  para el curso; no sirve si la app se despliega en un servidor sin disco persistente.
- **Servicio de archivos** (por ejemplo Cloudinary, Supabase Storage o S3) con su capa
  gratuita: sirve al desplegar; agrega una cuenta y variables nuevas en `.env.example`.

Son fotos corporales: datos sensibles (RNF-05, Ley 8968). En cualquier opción, **nunca públicas**:
la API las entrega solo a quien tiene permiso.

## Incluye (cuando se decida)

- Subida de hasta 3 fotos por check-in, con su ángulo, solo imágenes (JPG, PNG, WEBP) y un
  tamaño máximo (propuesta: 5 MB cada una).
- Ruta para ver una foto que comprueba que quien la pide es el cliente dueño o un profesional
  asignado.
- Mostrar las fotos en el formulario (vista previa), en el historial del cliente y en la
  revisión del profesional.
- La variable o carpeta nueva documentada en `.env.example`, `.gitignore` y
  `docs/guia-instalacion.md`.

## Listo cuando

- Laura sube 3 fotos; Andrés y Natalia las ven; Beatriz recibe 403 aun con la URL de la foto.
- Un PDF o un archivo de 20 MB se rechaza con mensaje claro.
- Ninguna foto queda dentro del repositorio.
