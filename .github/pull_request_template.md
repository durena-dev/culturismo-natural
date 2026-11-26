## Qué se hizo

<!-- Paso del plan (P9, P11...) y RF que cubre. Resumen corto de los cambios. -->

- Paso: 
- RF: 

## Cómo se probó

<!-- Pasos exactos para probarlo en local, con qué cuenta (+clerk_test) y qué se debe ver. -->

1. 

## Capturas

<!-- Si hay pantallas nuevas o cambiadas: celular (360 px) y computadora. -->

## Revisión

- [ ] La rama sale de `main` actualizado y hace una sola tarea.
- [ ] `pnpm --filter @culturismo/api typecheck` pasa.
- [ ] `pnpm --filter @culturismo/web lint` y `pnpm --filter @culturismo/web exec tsc --noEmit` pasan.
- [ ] Rutas privadas con `requireRole`; rutas de profesional con `hasActiveAssignment`; el cliente sale de `req.profile`.
- [ ] Entradas validadas con Zod y mensajes claros en español.
- [ ] Si cambia la base: una sola migración, revisada, con su prueba SQL, y `pnpm db:test` pasa.
- [ ] Números con el estándar (punto de miles, coma decimal, 2 decimales).
- [ ] Sin `.env` ni claves en el código; variables nuevas en `.env.example`.
- [ ] Documentación actualizada (bitácora, plan, modelo de datos o casos de uso si aplica).
- [ ] Probado en el navegador, también en ancho de celular.

## Pendientes o dudas

<!-- Lo que quedó fuera de alcance o necesita decisión. -->
