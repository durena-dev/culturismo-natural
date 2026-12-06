# P19-1. Contenido gráfico de las páginas públicas (rúbrica de la entrega final)

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `feat/p19-contenido-publico` | P19 | RF-01 (contenido) | P18 |

## Objetivo

Cubrir los puntos sencillos de la rúbrica de la entrega final (criterios 3 y 4) **sin cambiar los requerimientos aprobados ni el stack**. Es contenido y presentación de las páginas públicas, que ya eran provisionales (CLAUDE.md, pregunta abierta 20). Aprobado por quien lidera el 5/12/2026.

## Incluye

- **Logo original** en SVG (`components/logo.tsx`): hexágono azul petróleo, mancuerna blanca y una hoja naranja ("natural"). Va en el encabezado público, en el pie y en el menú de `/app`. También es el ícono de la pestaña (`app/icon.svg`), que reemplaza el `favicon.ico` de Next.js.
- Se borraron los SVG de ejemplo de `create-next-app` (`apps/web/public/`).
- **Banner** ilustrado en `/servicios`.
- **Galería** en `/servicios`: 7 ilustraciones originales (`components/illustrations.tsx`). Cada una se abre en grande en un `<dialog>` con Anterior, Siguiente, flechas del teclado y Esc (`components/gallery.tsx`).
- **Novedades y consejos** en la portada: 3 artículos con ilustración y "Leer más". El texto es fijo y provisional; no hay base de datos ni administración.
- **Redes sociales** en el pie de las páginas públicas (Instagram, Facebook y YouTube). Los enlaces son **provisionales** porque el servicio no tiene cuentas propias.

## No incluye (consultado al profesor)

- Envío de correos, jQuery o Bootstrap, carro de compras y video. Ver las preguntas abiertas de `CLAUDE.md` (28 a 31).

## Listo cuando

- Lint y tipos de la web sin errores.
- Portada, servicios y aplicar sin desborde de 360 a 1920 px.
- La galería abre, cambia de imagen con botones y flechas, y cierra con Esc.
