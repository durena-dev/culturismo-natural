# Borrador para revisión: Entrega 2

> **Para qué es este archivo.** Aquí está todo lo que se va a poner en el Word y en el PowerPoint de la entrega 2, para que lo revises **antes** de generarlos. No es el entregable: el Word y el PowerPoint se generan cuando des el visto bueno.
> Marca con un comentario lo que quieras cambiar (puedes escribir `CAMBIO:` debajo de cualquier punto).
>
> **Base:** el Word y el PowerPoint de la entrega 1 (carpeta `entregas/`). Se conservan su formato, estilos, tablas y figuras; se actualiza lo que cambió y se agregan los capítulos nuevos.
> **Comentarios del profesor sobre la entrega 1:** incluir el plan nutricional (ya estaba como Módulo C) y tener en cuenta el uso en celular. Ambos se reflejan abajo (secciones 2.4 y 4.4, y diapositivas 3 y 9).

---

## 1. Estructura

### 1.1 Documento (Word, APA 7)

Lo marcado **[NUEVO]** no existía en la entrega 1; lo marcado **[ACTUALIZADO]** cambia el texto existente; lo demás se conserva igual.

| # | Sección | Estado |
| --- | --- | --- |
| — | Portada (versión 2.0, "Segunda entrega", fecha) | ACTUALIZADO |
| — | Índice (automático, con números de página) | ACTUALIZADO |
| — | Índice de tablas e índice de figuras | NUEVO |
| 1 | Introducción | ACTUALIZADO (un párrafo sobre la segunda etapa) |
| 2 | Planteamiento del problema | Igual |
| 3 | Solución propuesta | ACTUALIZADO (web responsiva usable en celular) |
| 4 | Marco teórico | ACTUALIZADO (3 subsecciones nuevas: modelo relacional, diccionario de datos, diseño web responsivo) |
| 5 | Objetivos | Igual |
| 6 | Marco metodológico | ACTUALIZADO (Tabla 1 con el avance real; tabla nueva de sprints de la etapa 2) |
| 7 | Información general del proyecto | ACTUALIZADO (versión 2.0, fecha) |
| 8 | Requerimientos funcionales | ACTUALIZADO (columna Observaciones de RF-02 a RF-10) |
| 9 | Requerimientos no funcionales | ACTUALIZADO (RNF-08: uso en celular) |
| 10 | Casos de uso | ACTUALIZADO + NUEVO (diagramas de la entrega 1, tabla de cambios y especificación de los 28 casos de uso) |
| 11 | Diseño de la base de datos | NUEVO |
| 12 | Propuesta de diseño del aplicativo | NUEVO |
| 13 | Avance del desarrollo | NUEVO |
| 14 | Repositorio | ACTUALIZADO (el enlace apuntaba al repo del compañero) |
| — | Referencias | ACTUALIZADO (referencias nuevas en APA 7) |

### 1.2 Presentación (PowerPoint, mismo diseño que la entrega 1)

| # | Diapositiva |
| --- | --- |
| 1 | Portada: Segunda entrega |
| 2 | Recordatorio: problema y solución (una diapositiva, resumen de la entrega 1) |
| 3 | Qué cambió desde la entrega 1 (comentarios del profesor: nutrición y celular; decisiones tomadas) |
| 4 | Casos de uso modificados |
| 5 | Modelo de datos: diagrama entidad-relación |
| 6 | Diccionario de datos y reglas de integridad |
| 7 | Procesos identificados (qué proceso usa qué tablas) |
| 8 | Propuesta de diseño: guía de estilos y navegación |
| 9 | Pantallas en computadora y en celular |
| 10 | Avance del desarrollo (lo que ya funciona) + demostración en vivo |
| 11 | Arquitectura y tecnologías en uso |
| 12 | Próximos pasos (etapa 3) |
| 13 | Gracias y preguntas |

---

## 2. Cambios a secciones existentes

### 2.1 Portada

- Se mantiene igual, cambiando: **"Segunda entrega"** debajo del subtítulo y **Fecha:** la de la entrega (de hoy en 8 días: 11 de noviembre de 2026; confírmala).
- **Estudiantes:** queda como en la entrega 1 (lo completas tú).

### 2.2 Introducción (párrafo nuevo al final)

> En esta segunda versión se incorporan los ajustes derivados de la revisión de la primera entrega, la especificación detallada y actualizada de los casos de uso, el diseño de la base de datos con su diccionario de datos y los procesos que la utilizan, y la propuesta de diseño del aplicativo, con atención especial a su uso desde el celular. También se describe el avance del desarrollo: el módulo de acceso, suscripción y administración (RF-01 a RF-10) ya funciona en el entorno local.

### 2.3 Solución propuesta (cambio en el último párrafo)

Se reemplaza "En esta etapa el alcance es exclusivamente web; una aplicación móvil nativa queda fuera del alcance del proyecto." por:

> El alcance es web: no se desarrolla una aplicación móvil nativa. Para que la plataforma pueda usarse cómodamente desde el celular, la interfaz se diseña de forma responsiva, partiendo de pantallas de 360 px de ancho y ampliándose hasta computadoras de escritorio, de modo que cliente y profesionales usan el mismo sistema desde cualquier dispositivo con navegador.

### 2.4 Marco teórico (tres subsecciones nuevas)

**Modelo relacional y normalización.** Codd (1970) propuso representar los datos como relaciones (tablas) con llaves que identifican cada fila y permiten vincular unas tablas con otras. Elmasri y Navathe (2016) explican que la normalización organiza esas tablas para reducir la redundancia y evitar inconsistencias al insertar, actualizar o eliminar datos. El modelo de este proyecto sigue la tercera forma normal salvo en un caso deliberado: el registro de comidas guarda las calorías y los macronutrientes estimados por el cliente, para que el historial no cambie si se modifica el catálogo de alimentos.

**Diccionario de datos.** Un diccionario de datos documenta, para cada tabla, sus columnas, tipos, obligatoriedad, llaves y restricciones, y sirve como referencia común entre quienes diseñan, programan y prueban el sistema (Elmasri & Navathe, 2016). En este proyecto, además, las restricciones se aplican en la propia base de datos (llaves foráneas, valores únicos, índices filtrados y restricciones CHECK), de modo que los datos inválidos se rechazan aunque una validación de la aplicación falle.

**Diseño web responsivo.** Marcotte (2010) definió el diseño web responsivo como la técnica de adaptar una misma página a distintos tamaños de pantalla mediante cuadrículas flexibles e consultas de medios (media queries). El enfoque "primero móvil" diseña primero para la pantalla pequeña y agrega columnas y espacio a medida que crece. Para la accesibilidad se toman como referencia las pautas WCAG 2.1 (World Wide Web Consortium [W3C], 2018), en particular el contraste mínimo de 4,5:1 para el texto y no usar el color como único medio para comunicar información.

### 2.5 Marco metodológico

**Tabla 1 actualizada** (se agrega la columna "Estado"):

| Etapa | Semana | Entregables | Estado |
| --- | --- | --- | --- |
| 1 | 5 | Documento de requerimientos, diagramas de casos de uso, modelo de datos inicial y entorno de desarrollo operativo. | Entregada |
| 2 | 10 | Casos de uso actualizados, diseño de la base de datos y diccionario de datos, propuesta de diseño y avance del desarrollo: módulo de acceso, suscripción y administración (RF-01 a RF-10). | Esta entrega |
| 3 | 15 | Perfil y entrenamiento (RF-11 a RF-16), nutrición y documentos (RF-17 a RF-22), seguimiento y comunicación (RF-23 a RF-28), pruebas y presentación final. | Pendiente |

*Nota.* Se ajustó el alcance de la etapa 2: el perfil del cliente y el entrenamiento (RF-11 a RF-16), previstos para esta etapa, pasan a la etapa 3 para completar primero el módulo de acceso con sus integraciones externas (Clerk y Stripe), del que dependen todos los demás.

**Tabla nueva: Pasos de desarrollo de la etapa 2**

| Paso | Qué se construyó | Requerimientos |
| --- | --- | --- |
| P0–P1 | Entorno (Git, Node, pnpm, Docker), monorepo y estructura base | RNF-10, RNF-11 |
| P2 | Base de datos del Módulo A con Prisma (migración 1) y prueba de restricciones | RNF-12 |
| P3 | Inicio de sesión con Clerk y control de acceso por rol | RF-05, RF-06 |
| P4 | Páginas públicas, solicitud de acceso, gestión de solicitudes y registro por invitación | RF-01 a RF-04 |
| P5 | Profesionales y asignaciones; cada profesional ve solo a sus clientes | RF-10, RNF-02 |
| P6 | Suscripción con Stripe y confirmación de pago por webhook | RF-07 a RF-09, RNF-04 |
| — | Menú por rol y navegación para celular | RNF-08 |

### 2.6 Información general (Tabla 4)

- Versión del documento: **2.0**. Fecha de levantamiento: **octubre de 2026 (v1.0); noviembre de 2026 (v2.0)**.

### 2.7 Requerimientos funcionales (Tabla 6): columna Observaciones

| RF | Observación nueva |
| --- | --- |
| RF-01 | Rutas públicas `/` y `/servicios`. |
| RF-02 | Ruta pública `/aplicar`. WhatsApp con 8 a 15 dígitos; largos máximos por campo. No puede haber dos solicitudes abiertas con el mismo correo. |
| RF-03 | Transiciones permitidas: nuevo → contactado, aprobado o rechazado; contactado → aprobado o rechazado. Aprobado y rechazado son finales. |
| RF-04 | Ruta `/registro?token=...`. El correo de la cuenta debe coincidir con el de la solicitud. El registro abierto no existe. |
| RF-05 | Páginas `/sign-in`; cada rol llega a su panel bajo `/app`. |
| RF-06 | La API verifica sesión, rol y, para profesionales, la asignación vigente. |
| RF-07 | Stripe Checkout en modo de prueba. Plan provisional de 25 USD al mes. |
| RF-08 | Página `/app/client/billing` (antes `/client/billing`). |
| RF-09 | Cada evento se procesa una sola vez (tabla StripeEvent). |
| RF-10 | El alta del profesional crea su cuenta en Clerk; no se desactiva a un profesional con clientes asignados. |

### 2.8 Requerimientos no funcionales (Tabla 7): RNF-08

- **Descripción:** "Interfaz en español, clara y responsiva, **diseñada primero para celular** y usable en tableta y computadora."
- **Observaciones:** "Atiende la observación de la primera entrega sobre el uso en celular. Menú por rol que se acomoda en pantallas pequeñas y botón 'Volver' en las páginas internas."

---

## 3. Casos de uso (sección 10)

### 3.1 Lo que se conserva

Tabla 8 (casos de uso por actor) y Figuras 1 a 5 (diagramas). **No cambian**: los ajustes de esta etapa modifican los flujos de algunos casos de uso, pero no agregan casos nuevos ni cambian los actores.

### 3.2 Tabla nueva: Cambios en los casos de uso respecto a la primera entrega

| Caso de uso | Cambio | Motivo |
| --- | --- | --- |
| Todos los autenticados | Las páginas privadas se agrupan bajo `/app` y cada rol tiene su panel y su menú. | Control de acceso uniforme (RF-06) y navegación en celular (observación del profesor). |
| RF-02 Enviar solicitud | Flujo alterno nuevo: no se registra una segunda solicitud abierta con el mismo correo. Validación del WhatsApp y de los largos. | Evitar duplicados en la lista del administrador y datos inválidos (RNF-12). |
| RF-03 Gestionar solicitudes | Se definen las transiciones de estado permitidas; aprobar y rechazar piden confirmación. | El documento no definía qué cambios de estado eran válidos. |
| RF-04 Canjear invitación | Se agrega que el correo verificado de la cuenta debe coincidir con el de la solicitud, y que el canje es de un solo uso aun con dos intentos simultáneos. | Que un enlace reenviado no le sirva a otra persona. |
| RF-05 Iniciar sesión | Tras iniciar sesión, cada rol llega a su panel. El registro libre se cerró. | El registro es solo por invitación (RF-04). |
| RF-07 Contratar suscripción | El pago se hace en la página de Stripe; no se puede pagar si ya hay una suscripción activa. | Seguridad de los datos de tarjeta (RNF-04) y evitar cobros dobles. |
| RF-08 Consultar suscripción | Se muestra el estado detallado (activa, pago vencido, cancelada) y "se renueva" o "se cancela el ...". | Información más clara para el cliente. |
| RF-09 Confirmación de pago | Se procesa cada evento una sola vez y se lee siempre el estado más reciente desde Stripe. | Stripe puede repetir o desordenar sus avisos. |
| RF-10 Profesionales y asignaciones | El alta crea la cuenta del profesional; al cambiar de profesional queda el historial; no se desactiva a quien tiene clientes. | Mantener la trazabilidad y que ningún cliente quede sin atención. |
| RF-11 a RF-28 | Sin cambios en su flujo. Se agrega una regla de negocio: sin suscripción activa, el cliente puede ver su panel y completar su perfil, pero no registrar entrenamientos, comidas, check-ins, mensajes ni citas. | Decisión de negocio de la etapa 2. |

### 3.3 Especificación de los casos de uso (nueva, para los 28)

Para cada caso de uso, una tabla con: **Código y nombre, Actor, Precondiciones, Flujo principal (pasos numerados), Flujos alternos, Postcondiciones y Requerimientos relacionados**. El contenido sale de `docs/casos-de-uso.md`, que ya está actualizado con todos los cambios de la Tabla anterior.

Ejemplo de cómo se verá uno (RF-04):

| Campo | Contenido |
| --- | --- |
| Caso de uso | RF-04 Canjear invitación y registrarse |
| Actor | Cliente (solicitud aprobada); Clerk |
| Precondiciones | La solicitud fue aprobada y la persona tiene su enlace de invitación. |
| Flujo principal | 1. Abre el enlace (`/registro?token=...`). 2. El sistema valida que el token exista y no se haya usado. 3. Crea su cuenta en Clerk; su correo aparece ya escrito y Clerk lo verifica con un código. 4. El sistema comprueba que el correo verificado sea el de la solicitud. 5. En una transacción, crea el perfil de cliente, lo vincula con la solicitud y marca el token como usado. |
| Flujos alternos | 2a. Token inexistente, inválido o usado: se rechaza con un mensaje. 4a. Correo distinto: se indica el correo esperado (enmascarado) y no se crea el perfil. 5a. La cuenta ya tiene perfil: si es de esta invitación, se informa que el registro está completo; si no, se rechaza. |
| Postcondiciones | Existe una cuenta de cliente vinculada a la solicitud; el token no se puede reutilizar. |
| Relacionados | RF-03, RF-05; RNF-01, RNF-12 |

---

## 4. Capítulos nuevos

### 4.1 Diseño de la base de datos (sección 11)

**Texto de introducción.**

> La base de datos es relacional (PostgreSQL 16) y se gestiona con Prisma, que genera migraciones versionadas a partir del esquema. El modelo tiene 27 tablas organizadas en los mismos cuatro módulos de los requerimientos, alrededor de una tabla central de personas (Profile). Las 7 tablas del Módulo A ya están creadas y probadas (migración 1); las de los módulos B, C y D se crean en la etapa 3, cada módulo con su propia migración.

**11.1 Convenciones** (tabla): nombres de tablas en inglés, singular; columnas en snake_case; llaves uuid; fechas timestamptz; dinero en centavos; borrado lógico de planes y metas (`is_active`); auditoría con `created_at` y `updated_at` (RNF-15).

**11.2 Tipos enumerados** (tabla): Role, LeadStatus, SubscriptionStatus, MealType, CheckInStatus, AppointmentType, AppointmentStatus, con sus valores y su significado en español.

**11.3 Diagrama entidad-relación** (figuras nuevas):
- **Figura 6.** Vista general: las 27 tablas y sus relaciones, agrupadas por módulo, solo con el nombre de la tabla.
- **Figuras 7 a 10.** Una por módulo (A, B, C y D), con todas las columnas, llaves primarias (PK), foráneas (FK) y únicas (UQ).

Se dibujan como imágenes propias (te las muestro en el siguiente paso para que las apruebes).

**11.4 Diccionario de datos.** Una tabla por cada una de las 27 tablas, con este formato (ejemplo con Lead):

*Tabla N. Diccionario de datos: Lead (solicitud de acceso; RF-02, RF-03, RF-04). Estado: implementada (migración 1).*

| Campo | Tipo | Nulo | Llave | Por defecto | Descripción y restricciones |
| --- | --- | --- | --- | --- | --- |
| id | uuid | No | PK | gen_random_uuid() | Identificador. |
| full_name | text | No | | | Nombre completo. Máximo 120 caracteres (validado en la API). |
| email | text | No | | | En minúsculas. Único entre las solicitudes abiertas (NEW o CONTACTED). |
| whatsapp | text | No | | | 8 a 15 dígitos. |
| goal, experience, availability | text | No | | | Máximo 500 caracteres cada uno. |
| injuries, message | text | Sí | | | Opcionales. Máximo 1000. |
| status | LeadStatus | No | | NEW | Estado de la solicitud. |
| invite_token | text | Sí | UQ | | Token aleatorio de un solo uso; se genera al aprobar. |
| approved_at | timestamptz | Sí | | | Fecha de aprobación. |
| redeemed_at | timestamptz | Sí | | | Fecha de canje; impide reutilizar el token. |
| created_at | timestamptz | No | | now() | Fecha de creación. |

Las 27 tablas siguen este formato con el contenido de `docs/modelo-datos.md` (sección 3) y, en las del Módulo A, con lo que realmente quedó en la migración (tipos y valores por defecto).

**11.5 Reglas de integridad** (tabla): las 14 reglas de `modelo-datos.md`, sección 6 (qué regla, qué RF y dónde se garantiza: base de datos o API), con la columna "Probada" para las del Módulo A (prueba SQL de 27 casos).

**11.6 Procesos identificados.** Tabla nueva que muestra **qué proceso del sistema usa qué tablas y qué hace con ellas** (C = crea, L = lee, A = actualiza). Ninguna tabla de negocio se borra físicamente: los planes y metas se desactivan, y las asignaciones se cierran con fecha de fin.

| # | Proceso | RF | Actor | Tablas y operación |
| --- | --- | --- | --- | --- |
| 1 | Captación de solicitudes | RF-01, RF-02 | Visitante | Lead (C) |
| 2 | Gestión de solicitudes e invitación | RF-03 | Administrador | Lead (L, A) |
| 3 | Registro por invitación | RF-04 | Cliente, Clerk | Lead (L, A), Profile (C) |
| 4 | Inicio de sesión y control de acceso | RF-05, RF-06 | Todos | Profile (L), ProfessionalAssignment (L) |
| 5 | Suscripción y confirmación de pago | RF-07 a RF-09 | Cliente, Stripe | Plan (L), Subscription (C, L, A), StripeEvent (C, L) |
| 6 | Profesionales y asignaciones | RF-10 | Administrador | Profile (C, L, A), ProfessionalProfile (C, A), ProfessionalAssignment (C, L, A) |
| 7 | Perfil del cliente y clientes asignados | RF-11, RF-12 | Cliente, Coach, Nutricionista | ClientProfile (C, L, A), Profile (L), ProfessionalAssignment (L) |
| 8 | Planificación del entrenamiento | RF-13, RF-14 | Coach, Cliente | TrainingPlan (C, L, A), TrainingDay (C, L), TrainingExercise (C, L), Exercise (L) |
| 9 | Registro de entrenamientos | RF-15, RF-16 | Cliente, Coach | WorkoutLog (C, L), WorkoutLogSet (C, L), TrainingDay (L), Exercise (L) |
| 10 | Metas y plan alimenticio | RF-17 a RF-19 | Nutricionista, Cliente | MacroTarget (C, L, A), MealPlan (C, L, A), MealPlanDay, MealPlanMeal y MealPlanItem (C, L), Food (L) |
| 11 | Registro de comidas y cumplimiento | RF-20, RF-21 | Cliente, Nutricionista | MealLog (C, L), MacroTarget (L) |
| 12 | Planes en PDF | RF-22 | Cliente, Coach, Nutricionista | TrainingPlan y MealPlan con sus detalles (L) |
| 13 | Check-ins semanales | RF-23 a RF-25 | Cliente, Coach, Nutricionista | WeeklyCheckIn (C, L, A), CheckInPhoto (C, L), CheckInComment (C, L) |
| 14 | Mensajería | RF-26 | Cliente, Coach, Nutricionista | Conversation (C, L), Message (C, L, A) |
| 15 | Citas | RF-27, RF-28 | Coach, Nutricionista, Cliente | Appointment (C, L, A) |

Además, **una figura de flujo** del recorrido completo del cliente (aplica → aprobación → registro → pago → planes → registros → check-in), indicando en cada paso la tabla que se escribe. **Figura 11.**

### 4.2 Propuesta de diseño del aplicativo (sección 12)

**12.1 Arquitectura.** Figura 12: navegador (web y celular) → aplicación web Next.js → API REST Express → PostgreSQL; con Clerk y Stripe como servicios externos y el webhook de Stripe hacia la API.

**12.2 Guía de estilos.** Texto y Figura 13:
- Paleta: azul petróleo (principal), naranja (acento, solo para el llamado a la acción) y grises; colores de estado reservados (verde, amarillo, rojo, azul, gris).
- Principios: el color nunca es el único indicador (siempre con texto), esquinas de 8 px, contraste AA medido.
- Tabla de estados del sistema con su color y texto (Nuevo, Contactado, Aprobado, Rechazado; Activa, Pago vencido, Cancelada…).

**12.3 Mapa de navegación por rol.** Figura 14: páginas públicas y paneles de cliente, coach, nutricionista y administrador, con sus secciones.

**12.4 Diseño para celular** (atiende la observación del profesor): primero móvil desde 360 px, menú que baja a su propia fila y se desliza, "← Volver" en lugar de la ruta completa, tarjetas en una columna, campos de al menos 40 px de alto y texto de 16 px para evitar el zoom automático.

**12.5 Pantallas implementadas** (capturas reales de la aplicación, computadora y celular):
- Página de inicio y servicios; formulario de solicitud con errores por campo.
- Inicio de sesión; registro por invitación.
- Administrador: solicitudes (con estados), profesionales, clientes y asignaciones.
- Cliente: panel con el aviso de suscripción y la página de suscripción.
- Coach: mis clientes y el detalle de un cliente.

**12.6 Bocetos de las pantallas de la etapa 3** (diseñados con la misma guía de estilos, marcados como "propuesta"):
- Cliente: plan de entrenamiento por día y registro de un entrenamiento.
- Cliente: plan alimenticio, metas de macronutrientes y registro de comidas con el porcentaje de cumplimiento (**plan nutricional, observación del profesor**).
- Cliente: check-in semanal.
- Profesional: revisión de check-ins y mensajes.

### 4.3 Avance del desarrollo (sección 13)

Tabla de lo que funciona hoy, por requerimiento, y cómo se probó:

| RF | Estado | Cómo se comprobó |
| --- | --- | --- |
| RF-01 | Implementado | Páginas públicas sin sesión. |
| RF-02 | Implementado | Errores por campo; correo duplicado rechazado. |
| RF-03 | Implementado | Transiciones válidas; token generado al aprobar. |
| RF-04 | Implementado | Registro con token; token inválido o usado rechazado. |
| RF-05, RF-06 | Implementados | Sin sesión, sin perfil y rol equivocado: acceso denegado. |
| RF-07 a RF-09 | Implementados (modo de prueba) | Pago con tarjeta de prueba; firma falsa rechazada; cancelación reflejada. |
| RF-10 | Implementado | Asignaciones con historial; un coach sin la asignación no ve al cliente. |
| RF-11 a RF-28 | Pendientes (etapa 3) | Tablas diseñadas; pantallas en boceto. |

Más un párrafo sobre las pruebas de la base de datos (27 casos de restricciones) y la guía de instalación (RNF-11).

### 4.4 Repositorio (sección 14)

Se reemplaza el enlace del repositorio del compañero por el del proyecto: **https://github.com/durena-dev/culturismo-natural** (privado). Con una nota: el repositorio de referencia aportó la idea; el código del proyecto es nuevo.

### 4.5 Referencias nuevas (APA 7)

- Codd, E. F. (1970). A relational model of data for large shared data banks. *Communications of the ACM, 13*(6), 377–387. https://doi.org/10.1145/362384.362685
- Elmasri, R., & Navathe, S. B. (2016). *Fundamentals of database systems* (7.ª ed.). Pearson.
- Marcotte, E. (2010, 25 de mayo). Responsive web design. *A List Apart*. https://alistapart.com/article/responsive-web-design/
- Tailwind Labs. (s. f.). *Tailwind CSS documentation*. https://tailwindcss.com/docs
- World Wide Web Consortium. (2018). *Web Content Accessibility Guidelines (WCAG) 2.1*. https://www.w3.org/TR/WCAG21/
- Zod. (s. f.). *Zod documentation*. https://zod.dev

---

## 5. Contenido de la presentación (diapositiva por diapositiva)

1. **Portada.** Igual a la de la entrega 1, con "Segunda entrega" y la fecha.
2. **Recordatorio.** Problema en una línea; solución en una línea; los 5 actores en íconos.
3. **Qué cambió desde la entrega 1.** Columna "Lo que nos pidieron": plan nutricional (Módulo C, con sus pantallas en boceto) y uso en celular (diseño primero móvil). Columna "Lo que decidimos": registro solo por invitación con correo verificado, transiciones de solicitudes, regla de acceso sin suscripción, alcance de la etapa 2 ajustado.
4. **Casos de uso modificados.** Los 8 casos de uso con cambios (RF-02 a RF-10), uno por línea, con su cambio en pocas palabras.
5. **Modelo de datos.** La Figura 6 (vista general) con los 4 módulos coloreados. Datos clave: 27 tablas, 7 tipos enumerados, 4 migraciones (una por módulo).
6. **Diccionario y reglas de integridad.** Un extracto del diccionario (Lead) y 4 reglas destacadas: un solo plan activo, un coach y un nutricionista vigentes, invitación de un solo uso, evento de pago procesado una sola vez.
7. **Procesos.** La tabla de procesos resumida a los 6 principales, o la Figura 11 del recorrido del cliente.
8. **Diseño: guía de estilos y navegación.** Paleta, píldoras de estado y el mapa de navegación por rol.
9. **Pantallas.** Capturas lado a lado: computadora y celular (inicio, solicitudes del admin, suscripción del cliente).
10. **Avance del desarrollo.** "RF-01 a RF-10 funcionando" con marcas de verificación. Nota para el expositor: **demostración en vivo** (guion aparte).
11. **Arquitectura y tecnologías.** Igual a la diapositiva 9 de la entrega 1, con lo que ya está en uso (Clerk, Stripe en modo de prueba, Prisma, Zod).
12. **Próximos pasos.** Etapa 3: perfil y entrenamiento, nutrición y PDF, seguimiento y mensajes, pruebas.
13. **Gracias y preguntas.**

---

## 6. Material de apoyo (no se entrega, es para ti)

- **Guion de la demostración en vivo** (5 minutos): aplicar → aprobar → registrarse → pagar con tarjeta de prueba → ver suscripción activa → asignar profesionales → coach ve solo a su cliente. Con la lista de qué tener abierto antes de empezar.
- **Preguntas probables y sus respuestas** (para el criterio "contestan claramente"): por qué Clerk y no un login propio, cómo se evita pagar dos veces, qué pasa si Stripe envía el mismo aviso dos veces, cómo se asegura que un coach no vea clientes ajenos, por qué el registro es solo por invitación, cómo funciona en celular, por qué se movió RF-11 a RF-16 a la etapa 3, etc.

---

## 7. Lo que necesito que confirmes

1. **Fecha de la portada:** ¿11 de noviembre de 2026?
2. **Ajuste del alcance** (2.5): ¿estás de acuerdo con declarar que RF-11 a RF-16 pasan a la etapa 3? Es lo honesto según el avance real; la alternativa sería avanzarlos antes de la entrega.
3. **Especificación de los 28 casos de uso** (3.3): ¿los 28 completos, o solo los 10 del Módulo A con cambios y los demás resumidos? Los 28 son unas 15 páginas más.
4. **Lo demás** de este borrador: ¿algo que quitar, agregar o cambiar?
