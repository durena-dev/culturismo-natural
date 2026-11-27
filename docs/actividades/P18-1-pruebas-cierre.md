# P18-1. Pruebas de aceptación y cierre

| Rama | Paso | RF | Depende de |
| --- | --- | --- | --- |
| `docs/p18-pruebas-cierre` (y `fix/...` por cada error encontrado) | P18 | RF-01 a RF-28 | todas las anteriores |

## Objetivo

Comprobar que los 28 RF cumplen sus criterios de aceptación y los RNF sus métodos de validación,
dejar evidencia y corregir lo que falle.

## Incluye

- `docs/pruebas-aceptacion.md`: una fila por RF con el caso probado, la cuenta usada, el
  resultado (pasa / falla) y la evidencia (captura o descripción). Los criterios salen de
  `docs/requerimientos.md` y los flujos alternos de `docs/casos-de-uso.md`.
- Pruebas de RNF (`docs/requerimientos.md`, sección 5), en especial:
  - RNF-01 y RNF-02: entrar sin sesión a `/app` y a la API; un rol intentando rutas de otro; un
    profesional pidiendo datos de un cliente que no es suyo (cada ruta de profesional).
  - RNF-03: buscar secretos en el repositorio (`git grep` de `sk_`, `whsec_`, contraseñas).
  - RNF-07: `/health`. RNF-08: cada pantalla a 360, 768, 1280 y 1920 px. RNF-09: Chrome,
    Edge y Firefox.
  - RNF-11: levantar el proyecto desde cero en otra carpeta o equipo con
    `docs/guia-instalacion.md` (pregunta abierta 17).
  - RNF-13: respaldo y restauración de la base (`pg_dump` / `pg_restore` del contenedor),
    documentado.
- Cada error encontrado: su propio PR `fix/...` (no se arregla dentro del PR de documentación).
- Revisar que `CLAUDE.md`, `docs/plan-desarrollo.md` y la bitácora estén al día y cerrar o
  dejar explicadas las preguntas abiertas.

## No incluye

- Funciones nuevas.

## Listo cuando

- Los 28 RF tienen su fila con resultado y evidencia, y ninguno queda en "falla" sin un PR de
  corrección asociado.
- La guía de instalación se probó en limpio y se corrigió lo que faltaba.
- Existe un procedimiento de respaldo probado.
