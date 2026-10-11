# Culturismo Natural

Plataforma web de asesoría personalizada en entrenamiento y nutrición. Proyecto del curso **Programación de Aplicaciones y Servicios Web** (ULACIT), grupo 1, profesor Ing. Mauricio Rivera Villalobos, Lic. Responsable de esta sesión: Julissa (estudiante; trabaja con .NET Core y SQL Server, está aprendiendo este stack). Ella lidera el **desarrollo**; el resto del equipo se encarga de los trabajos escritos, la investigación y los laboratorios.

**Objetivo:** centralizar captación, suscripción, planificación de entrenamiento y nutrición, seguimiento semanal y comunicación entre coaches, nutricionistas y clientes. **Solo web**; la app móvil está descartada.

**Estado:** el análisis terminó (documento de requerimientos v1.0 y presentación; al profesor le gustaron la idea y el documento). Ahora se pasa a desarrollo. **Decidido por Julissa:** se programa en un **repositorio nuevo desde cero** en `C:\Proyectos`. El profesor aceptó la *idea* del proyecto de un compañero, no su código; el repo `VladFenn22/fitness-naturalCR` queda solo como **referencia de contexto**. El modelo de datos es una **propuesta aún sin aprobar**.

## Documentación (leer antes de programar)

- @docs/requerimientos.md: RF-01 a RF-28, RNF-01 a RNF-15, reglas de negocio y roles. **Aprobado.**
- @docs/casos-de-uso.md: un caso de uso por RF (mismo código), con flujos.
- @docs/modelo-datos.md: 27 tablas, relaciones y diagrama Mermaid. **Propuesta, no decidido.**
- @docs/plan-desarrollo.md: pasos P0 a P18 y entregas del curso.

Usa siempre los nombres exactos de esos archivos para tablas, campos, actores y casos de uso.

## Tecnología

El stack lo define el documento de requerimientos (Tabla 3). Las **versiones** se toman del repo de referencia (`VladFenn22/fitness-naturalCR`) y son propuesta, no decidido; en el repo nuevo se pueden revisar:

- Monorepo con **pnpm** workspaces. Usar pnpm, no npm, para no chocar con el lockfile.
- Web: **Next.js 16.1.6**, React 19.2.3, Tailwind CSS 4.
- API: **Express 5.2.1** con **TypeScript 5.9**.
- Base de datos: **PostgreSQL 16** en Docker (contenedor `culturismo_db`, base `culturismo`, volumen `db_data`) con **Prisma 6** (`schema.prisma` clásico, `prisma migrate dev`).
- Autenticación: **Clerk**. Pagos: **Stripe 20** (modo pruebas). Validación: **Zod 4**.
- PDF: `pdfmake` o `@react-pdf/renderer` (sin decidir).
- Editor: Visual Studio Code. Git y GitHub.

## Estructura de carpetas

Propuesta para el repo nuevo `C:\Proyectos\culturismo-natural`, basada en la del repo de referencia (no decidido):

```
apps/api/        Express + TypeScript + Prisma (src/index.ts, prisma/schema.prisma, prisma/migrations)
apps/web/        Next.js (páginas públicas, /app por rol)
packages/shared/ Esquemas Zod compartidos entre web y api
docs/            Los 4 documentos de arriba
```

No hay `apps/mobile`: la app móvil está descartada. Errores del repo de referencia que **no hay que repetir**: un paquete suelto en `packages/src/` fuera de `packages/shared/src`, una carpeta con nombre raro (`prisma apps/api/prisma/schema.prisma`) y la falta de `.env.example`. Ver P1 en el plan.

## Estándar de código (derivado de los RNF)

- Todo el código en **TypeScript** (RNF-10).
- Cambios de esquema **siempre con migración** de Prisma, versionada (RNF-10). Los índices únicos filtrados y los CHECK se escriben a mano en el SQL de la migración.
- Validar entradas con **Zod** en la API y dejar restricciones en la base (RNF-12).
- Secretos solo en variables de entorno; `.env` nunca se sube al repo (RNF-03). No guardar datos de tarjeta (RNF-04).
- Toda ruta privada exige sesión y rol; el cliente ve solo lo suyo y el profesional solo a sus clientes (RF-06, RNF-01, RNF-02).
- Interfaz en **español** y responsiva de 360 a 1920 px (RNF-08). **Indicación del profesor: la app debe poder usarse en móvil.** Se resuelve con web responsiva (sin app nativa). Propuesta, no decidido: diseñar *mobile-first* con Tailwind (partir de 360 px y ampliar) y probar cada pantalla en celular.
- Tablas en inglés PascalCase singular, columnas en snake_case, llaves `uuid`, fechas `timestamptz` (propuesta, ver `modelo-datos.md`).
- Si cambia un RF, un caso de uso o una tabla, actualizar el documento correspondiente en el mismo cambio.

## Forma de trabajar

<!-- PENDIENTE: pegar aquí el bloque "MI FORMA DE TRABAJAR" del archivo de prompts. No venía pegado en el pedido y no se inventó. Si contradice lo de abajo, manda ese bloque. -->

Acuerdos de las conversaciones de análisis (válidos mientras el bloque de arriba no diga otra cosa):

- **Julissa está aprendiendo.** No construir el proyecto completo de una vez. Ir **paso a paso** (un paso del plan a la vez), explicando el porqué.
- Explicar con **analogías de .NET Core y SQL Server** (por ejemplo, Prisma como Entity Framework, `uuid` como `uniqueidentifier`).
- Dar **comandos exactos** y esperar el resultado que ella pegue antes de seguir.
- El repo del compañero es solo **referencia**: no copiar su código sin revisarlo antes con ella.
- No inventar requisitos: lo no definido va a "Preguntas abiertas".

## Preguntas abiertas

1. **Bloque "MI FORMA DE TRABAJAR":** no se pegó en el pedido; falta incluirlo arriba.
2. **Modelo de datos sin aprobar:** hay 9 decisiones abiertas (tabla única `Profile` con rol, catálogos `Exercise` y `Food`, mensajería por pareja, etc.). Ver `modelo-datos.md`, sección 9.
3. **Correo de `Lead`:** ¿puede la misma persona enviar dos solicitudes con el mismo correo? Hoy no es único.
4. **Modelo `Coach`:** el repo de referencia lo tiene; el diseño nuevo lo reemplaza por `Profile` + `ProfessionalProfile` + `ProfessionalAssignment`. Como el repo es nuevo, ya no choca con nadie; queda pendiente solo la aprobación del modelo.
5. **Repo de referencia incompleto:** su API (`src/index.ts`, 29 rutas) llama `macroTarget`, `mealLog`, `conversation`, `message` y `appointment`, que no existen en su esquema ni en sus migraciones. No copiar su esquema tal cual.
6. **Fechas del curso:** semanas 5, 10 y 15 las propuso el equipo; el profesor no las ha confirmado. Tampoco se confirmó si se entregan juntos el Word y el PowerPoint.
7. **Equipo:** nombres de los integrantes y quién es Product Owner y Scrum Master están "por asignar".
8. **Librería de PDF:** `pdfmake` o `@react-pdf/renderer`.
9. **Versiones:** la máquina del laboratorio usó el CLI de Prisma 8.0.0-rc (flujo distinto: `contract.prisma`), pero el proyecto usa **Prisma 6**. No definida la versión de Node. Confirmar.
10. **Comandos de arranque** (`pnpm dev`, scripts de `package.json`, puertos): no se documentaron; revisar el repo.
11. **Plan de suscripción:** precio, moneda y `stripe_price_id` sin definir. Tampoco cómo se crea el primer usuario `ADMIN`.
12. **Citas (RF-28):** qué transiciones de estado son válidas (por ejemplo, desde CANCELED).
13. **Check-in:** `steps` es total semanal o promedio diario; rangos de peso, cintura y altura son propuestos, no definidos.
14. **Fotos del check-in:** dónde se almacenan los archivos (la base solo guarda la referencia).
15. **Respaldo (RNF-13):** se exige respaldo diario pero no se definió el mecanismo.
16. **Datos de catálogo iniciales:** no se definieron (`Plan`, `Exercise`, `Food`).
17. **Repo nuevo (decidido) con detalles pendientes:** nombre definitivo (`culturismo-natural` es propuesta), dónde se aloja en GitHub y cómo se da acceso a los demás integrantes, que aportan trabajo escrito, investigación y laboratorios. Conviene que el repo sea visible para todo el grupo.
18. **Estilos:** se ajustarán después; no hay guía visual definida.
