# Pruebas de aceptación: Culturismo Natural

Actividad P18-1 (diciembre de 2026). Resume cómo se comprobó cada requerimiento de `docs/requerimientos.md`. El detalle de cada prueba está en `docs/bitacora-instalacion.md` (la columna "Evidencia" indica la sección).

## 1. Cómo se probó

- **Entorno:** máquina de desarrollo con Windows 11, Node 24, PostgreSQL 16 en Docker, Clerk y Stripe en modo de prueba. Navegador: el integrado de la aplicación de escritorio de Claude (Chromium).
- **Cuentas** (`pnpm dev:reset --confirmar`, correos `+clerk_test`):
  - **Laura** (cliente): su coach es **Andrés** y su nutricionista **Natalia**.
  - **Mario** (cliente): su coach es **Beatriz** y su nutricionista también **Natalia**.
  - Así se prueba que Andrés ve a Laura pero no a Mario.
  - Administrador: la cuenta ADMIN de desarrollo (P3 a P6). En P18 se usó un ADMIN de prueba temporal, que se borró al terminar.
- **Tipos de prueba:**
  - **API:** scripts temporales con sesiones reales de Clerk (`clerkClient.sessions.createSession`) contra la API encendida. Cada uno borró sus datos al terminar.
  - **Navegador:** recorrido de las pantallas con cada cuenta, en computadora y a 360 px.
  - **Base de datos:** `pnpm db:test`, pruebas SQL de las restricciones de los módulos A a D, dentro de `BEGIN ... ROLLBACK`.
  - **Acceso:** `pnpm dev:check-access`, 246 comprobaciones sobre 41 rutas privadas (sección 2).
  - **CI:** cada PR pasa tipos, lint, migraciones en una base limpia y `db:test` en GitHub Actions.

Resultado: **los 28 RF pasan.** Ningún RF queda en "falla". El único error encontrado en P18 fue de pantalla (RNF-08) y se corrigió en su propio PR.

## 2. Requerimientos funcionales

| RF | Caso probado | Cuenta | Resultado | Evidencia |
| --- | --- | --- | --- | --- |
| RF-01 Página pública | `/` y `/servicios` sin sesión; sin desborde de 360 a 1920 px | Visitante | Pasa | Bitácora 13.3; sección 4 de este documento |
| RF-02 Solicitud de acceso | `/aplicar` vacío, correo inválido, WhatsApp corto: error por campo sin perder lo escrito. Mismo correo dos veces: "Ya tienes una solicitud en revisión". Desde P20, cada solicitud válida avisa por correo a los administradores | Visitante | Pasa | Bitácora 13.6 y 31 |
| RF-03 Gestionar solicitudes | Filtros; pasar a contactado, rechazado y aprobado; al aprobar aparece el enlace de invitación. Un cliente recibe "Acceso denegado" | Admin | Pasa | Bitácora 13.6 |
| RF-04 Registro por invitación | Token inventado o ya usado: "Invitación no válida". Enlace válido con el correo de la solicitud: "¡Registro completo!". `/sign-up` cerrado | Visitante → Cliente | Pasa | Bitácora 13.6 |
| RF-05 Iniciar y cerrar sesión | Entrar, cerrar sesión y volver a `/app`: lleva a `/sign-in`. Profesional inactivo: "Acceso denegado" | Todos | Pasa | Bitácora 12.6 y 14.5 |
| RF-06 Acceso por rol | `/app` sin sesión redirige; un rol en el panel de otro ve "Acceso denegado"; la API responde 401 sin token. `pnpm dev:check-access`: 246 comprobaciones correctas | Todos | Pasa | Bitácora 12.6 y 29.1 |
| RF-07 Contratar suscripción | Pagar con `4242 4242 4242 4242` en Stripe Checkout: "¡Gracias por tu pago!". Volver sin pagar: "Pago no completado" | Cliente | Pasa | Bitácora 15.7 |
| RF-08 Estado de suscripción | `/app/client/billing`: "activa" con fecha de renovación, "inactiva" y "Se cancela el ..." | Cliente | Pasa | Bitácora 15.7 |
| RF-09 Confirmación de pago | El webhook firmado activa la suscripción; con firma falsa responde `400 Firma inválida`; las cancelaciones del panel de Stripe se reflejan | Stripe | Pasa | Bitácora 15.7 |
| RF-10 Profesionales y asignaciones | Alta de coach y nutricionista (correo repetido rechazado); asignar y cambiar de coach; no se desactiva a quien tiene clientes; el inactivo no aparece en el selector | Admin | Pasa | Bitácora 14.5 |
| RF-11 Perfil del cliente | Primer ingreso a `/app/client/onboarding`; errores por campo (altura en metros, rangos, textos sin letras); edición en `/app/client/perfil` | Cliente | Pasa | Bitácora 18 |
| RF-12 Clientes asignados | "Mis clientes" muestra solo los asignados; al quitar la asignación, el detalle da "Acceso denegado" | Coach, nutricionista | Pasa | Bitácora 14.5 y 18 |
| RF-13 Plan de entrenamiento | API: 17 casos (crear, reemplazar con un solo plan activo, `reps` inválido, ejercicio inexistente, 403 a otro coach). Constructor en el navegador | Coach | Pasa | Bitácora 19.3 y 19.5 |
| RF-14 Ver plan de entrenamiento | "Mi entrenamiento" con días y ejercicios en orden; mensaje cuando no hay plan | Cliente | Pasa | Bitácora 19.6 |
| RF-15 Registrar entrenamientos | API: 25 casos (sin suscripción 403, fechas fuera de rango, 1.000 kg, `8,5` repeticiones). Navegador: "Hay 4 campos por corregir" y guardado correcto | Cliente | Pasa | Bitácora 20.1 y 20.2 |
| RF-16 Historial de entrenamientos | Historial por rango (28 días por defecto); Mario no ve lo de Laura; Andrés ve el de Laura y Beatriz recibe 403 | Cliente, coach | Pasa | Bitácora 20.1 y 20.2 |
| RF-17 Metas de macros | Aviso de coherencia (2.200 kcal contra 1.945 de macros); "2.000,5" rechazado; meta guardada y visible en el inicio del cliente | Nutricionista | Pasa | Bitácora 21 |
| RF-18 Plan alimenticio | API: 21 casos (totales por comida y por día, un solo plan vigente al reemplazar, día repetido o 8, 0 porciones, alimento inexistente; el coach lo ve pero no lo crea; Beatriz recibe 403) | Nutricionista | Pasa | Bitácora 23 |
| RF-19 Ver plan y metas | "Mi nutrición" muestra la meta y el plan por comidas, a 360 px | Cliente | Pasa | Bitácora 23.1 |
| RF-20 Registrar comidas | API: 24 casos (sin suscripción 403, macros inválidos, fechas). Navegador: registro y error por campo | Cliente | Pasa | Bitácora 24.1 y 24.2 |
| RF-21 Comidas y cumplimiento | Totales del día contra la meta, con las reglas de cumplimiento aprobadas; la nutricionista ve las comidas de su cliente | Cliente, nutricionista | Pasa | Bitácora 24 |
| RF-22 PDF de los planes | API: 11 casos (cada rol descarga lo suyo; 403 al ajeno; 404 sin plan). Texto, tildes y números revisados en los dos PDF | Cliente, coach, nutricionista | Pasa | Bitácora 28 |
| RF-23 Check-in semanal | API: 31 casos del módulo (sin suscripción 403; un segundo envío de la misma semana da 409; rangos de peso, sueño, pasos, adherencia y ánimo). Fotos: 21 casos (PNG, JPG y WEBP; más de 5 MB rechazado; la cuarta da 409; solo el dueño y sus profesionales la ven) | Cliente | Pasa | Bitácora 25.1 y 25.3 |
| RF-24 Historial de check-ins | El cliente ve sus check-ins con comentarios y fotos; los profesionales, solo los de sus clientes | Cliente, coach, nutricionista | Pasa | Bitácora 25.2 |
| RF-25 Revisar y comentar | El coach y la nutricionista comentan; el cliente ve el comentario a 360 px; otro coach recibe 403 | Coach, nutricionista | Pasa | Bitácora 25.1 y 25.2 |
| RF-26 Mensajes | API: 25 casos (una conversación por pareja; no leídos y "Visto"; 403 a Beatriz y entre dos clientes o dos profesionales; sin suscripción lee pero no envía; con la asignación terminada no se escribe). Conversación con actualización cada 5 s | Cliente, coach, nutricionista | Pasa | Bitácora 26 |
| RF-27 Agendar citas | API: 29 casos del módulo (hora guardada en Costa Rica; fecha pasada, duración 0 o 241 y tipo inválido rechazados; 403 a Beatriz y al cliente al agendar) | Coach, nutricionista | Pasa | Bitácora 27.1 |
| RF-28 Estado de las citas | Transiciones aprobadas: el cliente confirma; cualquiera cancela; el profesional completa después de la hora; Cancelada y Completada son finales | Todos | Pasa | Bitácora 27 |

## 3. Requerimientos no funcionales

| RNF | Método de validación | Resultado | Evidencia |
| --- | --- | --- | --- |
| RNF-01 Autenticación | `pnpm dev:check-access`: las 41 rutas privadas responden 401 sin sesión; `/app` sin sesión redirige a `/sign-in` | Cumple | Bitácora 12.6 y 29.1 |
| RNF-02 Autorización | `pnpm dev:check-access` con 5 cuentas: 246 comprobaciones correctas (rol equivocado y profesional sin asignación reciben 403) | Cumple | Bitácora 29.1 |
| RNF-03 Secretos | Búsqueda de `sk_`, `pk_`, `whsec_` y `ghp_` en el código y en todo el historial de Git: sin hallazgos. `.env` ignorado | Cumple en desarrollo. HTTPS queda para el despliegue | Bitácora 29.2 |
| RNF-04 Pagos | El modelo no tiene campos de tarjeta; la tarjeta se escribe en Stripe Checkout; el webhook verifica la firma | Cumple | Bitácora 15.7; `modelo-datos.md` |
| RNF-05 Privacidad | Aviso de la Ley 8968 en `/aplicar` y en el perfil; las fotos solo las ven el cliente y sus profesionales y no se suben a Git | Cumple. El texto del aviso es provisional | Bitácora 13, 18 y 25.3 |
| RNF-06 Rendimiento | No se hizo prueba de carga con 50 usuarios | Pendiente (requiere entorno de demostración) | — |
| RNF-07 Disponibilidad | `GET /health` responde `{"status":"ok"}` | Cumple en local. La disponibilidad mensual depende del hospedaje | Bitácora 5 |
| RNF-08 Responsivo | `scrollWidth` de 34 pantallas de los cuatro roles y la parte pública a 360, 768, 1280 y 1920 px (136 mediciones) | Cumple después de la corrección del PR #23 | Sección 4 de este documento |
| RNF-09 Navegadores | Pruebas manuales en Chrome, Edge y Firefox | Pendiente: QA manual de quien lidera | — |
| RNF-10 Mantenibilidad | Todo en TypeScript; 5 migraciones versionadas; CI en cada PR | Cumple | `.github/workflows/ci.yml` |
| RNF-11 Instalación | Clon limpio desde GitHub: `pnpm install --frozen-lockfile`, `prisma generate`, tipos, lint y compilación en 39 s, sin errores. La base desde cero la prueba el CI con `migrate deploy` | Cumple | Bitácora 29.4; `guia-instalacion.md` |
| RNF-12 Integridad | `pnpm db:test` (A a D) sin fallas; Zod en cada ruta | Cumple | Bitácora 11.4, 17.3 y 19 a 28 |
| RNF-13 Respaldo | `pnpm db:backup` y `pnpm db:restore`; restauración de prueba en una base temporal con la misma cantidad de filas en las 28 tablas | Cumple el procedimiento. La programación diaria queda para el despliegue | Bitácora 29.3; `guia-instalacion.md`, sección 8 |
| RNF-14 Escalabilidad | Análisis de la arquitectura: web, API y base separadas; la API no guarda estado de sesión | Cumple como meta de diseño | `plan-desarrollo.md` |
| RNF-15 Trazabilidad | Revisión del esquema: los registros principales guardan su fecha de creación o de envío (`created_at`, `submitted_at`, `sent_at`) y `Subscription` y `ClientProfile` su `updated_at`. Los planes no se editan: se reemplazan por uno nuevo | Cumple en parte: `Lead` y `Appointment` cambian de estado sin `updated_at` (mejora posible, con migración) | `modelo-datos.md`; `schema.prisma` |

## 4. Pantallas de 360 a 1920 px (RNF-08)

El 3/12/2026 se midió el ancho del documento (`scrollWidth`) de cada pantalla, cargada en un marco de 360, 768, 1280 y 1920 px de ancho, con la sesión de cada rol. "Desborda" significa que la página entera se desplaza de lado.

| Rol | Pantallas | Mediciones | Resultado |
| --- | --- | --- | --- |
| Visitante | `/`, `/servicios`, `/aplicar` | 12 | Sin desborde |
| Cliente (Laura) | inicio, perfil, entrenamiento, registrar, historial, nutrición, comidas, check-ins, nuevo check-in, suscripción, mensajes, citas | 48 | Sin desborde |
| Coach (Andrés) | mis clientes, detalle, plan, entrenamientos, check-ins, detalle del check-in, conversación, citas | 32 | Desbordaba a 768 px en "Mis clientes" |
| Nutricionista (Natalia) | mis clientes, detalle, meta, plan, comidas, check-ins, detalle del check-in | 28 | Desbordaba a 768 px en "Mis clientes" |
| Admin (de prueba) | inicio, solicitudes, profesionales, clientes | 16 | Sin desborde |

**Error encontrado y corregido:** a 768 px, la tabla de "Mis clientes" estiraba la página a 940 px. El texto oculto `sr-only` de la última columna (posición absoluta) se salía del recuadro con desplazamiento porque este no era `relative`. Se corrigió en el PR #23 y se volvió a medir: 768 px exactos a 768, 1024 y 1280.

## 5. Pendientes de prueba manual

Los hace quien lidera el proyecto:

- RNF-09: abrir la aplicación en Chrome, Edge y Firefox, y en un celular real.
- RF-23: subir una foto real al check-in con el botón (la herramienta del navegador no puede elegir archivos; la subida se probó por la misma ruta).
- RNF-06: prueba de carga cuando exista un entorno de demostración.
