# Requerimientos: Culturismo Natural

> **Estado:** definidos en el *Documento de Requerimientos Funcionales y No Funcionales* (versión 1.0, octubre de 2026). El profesor revisó el documento y la idea y le gustaron. Este archivo copia los códigos y nombres exactos de ese documento. Si algo aquí contradice al documento, manda el documento.

Cada requerimiento funcional se identifica como `RF-##` y cada no funcional como `RNF-##`. Los casos de uso usan el mismo código que el RF que los describe (ver `@docs/casos-de-uso.md`).

Prioridad: **Alta** = indispensable para el funcionamiento del servicio. **Media** = importante, pero con alternativa temporal. **Baja** = deseable.

## 1. Alcance

- Plataforma web de asesoría personalizada en entrenamiento y nutrición, con captación de clientes, cobro de suscripciones, planificación, seguimiento semanal y comunicación.
- Solo web. Una aplicación móvil nativa **queda fuera del alcance** (la carpeta `apps/mobile` del repo se descartó).
- El módulo de nutrición (Módulo C) responde a una ampliación solicitada por el profesor del curso.
- La interfaz es en español.

## 2. Actores del sistema

| Actor | Tipo | Descripción |
| --- | --- | --- |
| Visitante | Persona | Cualquier persona que navega la página pública y puede enviar una solicitud de acceso. |
| Cliente | Persona | Persona aprobada que contrata el servicio, sigue sus planes y reporta su progreso. |
| Coach | Persona | Profesional que diseña los planes de entrenamiento y supervisa el progreso de sus clientes. |
| Nutricionista | Persona | Profesional que define las metas de macronutrientes y el plan alimenticio de sus clientes. |
| Administrador | Persona | Responsable del negocio: aprueba solicitudes, administra profesionales y asignaciones. |
| Clerk | Sistema externo | Servicio de identidad que gestiona el registro, el inicio de sesión y las sesiones. |
| Stripe | Sistema externo | Pasarela de pagos que procesa las suscripciones y notifica los eventos de pago. |

El documento también usa **Sistema** como actor de RF-06 (control de acceso por rol).

## 3. Roles y qué puede hacer cada uno

Según la Tabla 8 del documento (casos de uso por actor). Con excepción de los casos de uso del Visitante, todos requieren sesión iniciada (RF-05).

| Rol | Requerimientos (casos de uso) | En palabras |
| --- | --- | --- |
| Visitante | RF-01, RF-02 | Ve la página pública y envía la solicitud de acceso. |
| Cliente | RF-04, RF-05, RF-07, RF-08, RF-11, RF-14, RF-15, RF-16, RF-19, RF-20, RF-21, RF-22, RF-23, RF-24, RF-26, RF-28 | Se registra con su invitación, contrata y consulta su suscripción, completa su perfil, ve su plan de entrenamiento y alimenticio y sus metas, registra entrenamientos y comidas, envía check-ins, escribe mensajes, consulta y actualiza sus citas, descarga PDF. |
| Coach | RF-05, RF-12, RF-13, RF-16, RF-22, RF-24, RF-25, RF-26, RF-27, RF-28 | Ve sus clientes asignados, crea planes de entrenamiento, consulta historiales de entrenamiento y check-ins, comenta check-ins, escribe mensajes, agenda citas, descarga PDF. |
| Nutricionista | RF-05, RF-12, RF-17, RF-18, RF-21, RF-22, RF-24, RF-25, RF-26, RF-27, RF-28 | Ve sus clientes asignados, define metas de macronutrientes y plan alimenticio, consulta cumplimiento y check-ins, comenta check-ins, escribe mensajes, agenda citas, descarga PDF. |
| Administrador | RF-03, RF-05, RF-10 | Gestiona solicitudes de acceso, administra profesionales y asignaciones. |
| Clerk (externo) | RF-04, RF-05 | Crea cuentas y valida credenciales. |
| Stripe (externo) | RF-07, RF-09 | Procesa pagos y envía eventos firmados. |
| Sistema | RF-06 | Verifica sesión y rol antes de cada operación. |

Reglas de propiedad de datos (RF-06, RF-10, RF-12, RNF-02): el cliente ve solo sus propios datos; el profesional ve solo a sus clientes asignados; el administrador gestiona asignaciones.

## 4. Requerimientos funcionales

### Módulo A. Captación, acceso, suscripción y administración

#### RF-01: Consultar página pública de servicios
- **Actor:** Visitante · **Prioridad:** Alta
- **Descripción:** Mostrar a cualquier visitante la información comercial del servicio, sus planes y el llamado a aplicar.
- **Entrada:** Acceso a la dirección pública del sitio.
- **Proceso:** El sistema presenta las secciones públicas sin requerir sesión.
- **Salida:** Páginas de inicio y de servicios.
- **Criterio de aceptación:** Las páginas cargan sin iniciar sesión y muestran el botón para aplicar.
- **Observaciones:** Rutas públicas `/` y `/servicios`.

#### RF-02: Enviar solicitud de acceso
- **Actor:** Visitante · **Prioridad:** Alta
- **Descripción:** El visitante completa el formulario de aplicación para ser evaluado por el equipo.
- **Entrada:** Nombre, correo, WhatsApp, objetivo, experiencia, disponibilidad; opcionales: lesiones y mensaje.
- **Proceso:** Valida campos obligatorios y formato de correo; registra la solicitud con estado "nuevo".
- **Salida:** Mensaje de confirmación y solicitud registrada. Además, un correo de aviso a los administradores activos (agregado en P20).
- **Criterio de aceptación:** Con datos válidos se crea la solicitud y se avisa por correo a los administradores; con datos faltantes se indica el error por campo y no se envía correo.
- **Observaciones:** Ruta pública `/aplicar`. Propuestas de P4 (no estaban definidas): WhatsApp con 8 a 15 dígitos (se aceptan espacios, guiones, paréntesis y "+" inicial) y largos máximos de 120 (nombre), 254 (correo), 30 (WhatsApp), 500 (objetivo, experiencia y disponibilidad) y 1000 (lesiones y mensaje). **Correo (P20, 7/12/2026):** por indicación del profesor ("que algo tenga envío de correo", como aviso de control a los administradores), al crear la solicitud se envía un correo con sus datos y el enlace a `/app/admin/solicitudes`. Si el correo falla, la solicitud igual queda guardada.

#### RF-03: Gestionar solicitudes de acceso
- **Actor:** Administrador · **Prioridad:** Alta
- **Descripción:** El administrador consulta las solicitudes, las aprueba o rechaza y, al aprobar, genera un enlace de invitación único.
- **Entrada:** Identificador de la solicitud y decisión (aprobar o rechazar).
- **Proceso:** Actualiza el estado, registra la fecha de aprobación y genera un token aleatorio de invitación.
- **Salida:** Lista actualizada y enlace de invitación.
- **Criterio de aceptación:** Solo el administrador accede; cada aprobación genera un token único.
- **Observaciones:** Estados: nuevo, contactado, aprobado, rechazado.

#### RF-04: Canjear invitación y registrarse
- **Actor:** Cliente (solicitud aprobada); Clerk · **Prioridad:** Alta
- **Descripción:** La persona aprobada usa su enlace de invitación para crear su cuenta de cliente.
- **Entrada:** Token de invitación y datos de registro.
- **Proceso:** Valida que el token exista y no se haya usado; crea la cuenta en Clerk y vincula el perfil con la solicitud.
- **Salida:** Cuenta creada con rol de cliente.
- **Criterio de aceptación:** Un token válido permite registrarse una sola vez; uno inválido o reutilizado se rechaza con mensaje.
- **Observaciones:** Token de un solo uso. Acordado en P4: el correo verificado de la cuenta debe coincidir con el de la solicitud, para que un enlace reenviado no sirva a otra persona.

#### RF-05: Iniciar y cerrar sesión
- **Actor:** Cliente, Coach, Nutricionista, Administrador; Clerk · **Prioridad:** Alta
- **Descripción:** Los usuarios registrados se autentican y cierran sesión de forma segura mediante el servicio de identidad.
- **Entrada:** Correo y contraseña (o método de acceso de Clerk).
- **Proceso:** Clerk valida las credenciales y emite la sesión; el sistema redirige según el rol.
- **Salida:** Sesión iniciada o cerrada.
- **Criterio de aceptación:** Credenciales válidas abren sesión y llevan al panel del rol; al cerrar sesión se bloquea el acceso.
- **Observaciones:** Páginas `/sign-in` y `/sign-up`.

#### RF-06: Controlar acceso por rol
- **Actor:** Sistema · **Prioridad:** Alta
- **Descripción:** Restringir cada ruta y operación al rol autorizado y a los datos que le corresponden.
- **Entrada:** Sesión del usuario y recurso solicitado.
- **Proceso:** Verifica la sesión y el rol antes de ejecutar la operación.
- **Salida:** Acceso concedido o respuesta de acceso denegado.
- **Criterio de aceptación:** Un usuario sin sesión o sin permiso no accede a las rutas `/app` ni a los servicios protegidos.
- **Observaciones:** Middleware de Clerk y validaciones en la API.

#### RF-07: Contratar suscripción
- **Actor:** Cliente; Stripe · **Prioridad:** Alta
- **Descripción:** El cliente aprobado paga su plan mensual mediante una pasarela segura.
- **Entrada:** Plan seleccionado.
- **Proceso:** Crea una sesión de pago en modo suscripción y redirige al cliente a Stripe.
- **Salida:** Redirección al pago y regreso con resultado de éxito o cancelación.
- **Criterio de aceptación:** El pago se realiza en Stripe y el cliente regresa a una página de éxito o cancelación.
- **Observaciones:** Modo de pruebas durante el desarrollo. Se usa Stripe Checkout: la tarjeta se escribe en la página de Stripe (RNF-04). Plan provisional: "Plan mensual", 25 USD al mes; precio y moneda definitivos por confirmar.

#### RF-08: Consultar estado de suscripción
- **Actor:** Cliente · **Prioridad:** Media
- **Descripción:** El cliente consulta si su suscripción está activa y hasta qué fecha.
- **Entrada:** Sesión del cliente.
- **Proceso:** Consulta la suscripción asociada al usuario.
- **Salida:** Estado y fecha de fin del periodo actual.
- **Criterio de aceptación:** Se muestra "activa" o "inactiva" con la fecha de renovación correcta.
- **Observaciones:** Página `/app/client/billing` (todas las rutas privadas cuelgan de `/app`, ver RF-06; ajuste de P3).

#### RF-09: Procesar confirmación de pago
- **Actor:** Stripe (sistema) · **Prioridad:** Alta
- **Descripción:** Recibir los eventos de Stripe y actualizar la suscripción del cliente.
- **Entrada:** Evento de pago completado, firmado por Stripe.
- **Proceso:** Verifica la firma del evento, consulta la suscripción y la crea o actualiza.
- **Salida:** Suscripción actualizada en la base de datos.
- **Criterio de aceptación:** Un evento con firma válida actualiza el estado; uno con firma inválida se rechaza.
- **Observaciones:** Requiere el secreto del webhook. Implementado en P6 en `POST /stripe/webhook`: cada evento se procesa una sola vez (tabla `StripeEvent`).

#### RF-10: Administrar profesionales y asignaciones
- **Actor:** Administrador · **Prioridad:** Media
- **Descripción:** El administrador registra coaches y nutricionistas y asigna a cada cliente sus profesionales.
- **Entrada:** Datos del profesional; cliente y profesional a asignar.
- **Proceso:** Crea o actualiza el perfil del profesional y la relación cliente–profesional.
- **Salida:** Lista de profesionales y asignaciones.
- **Criterio de aceptación:** Cada cliente queda asignado a un coach y a un nutricionista, y cada profesional ve solo a sus clientes.
- **Observaciones:** Habilita el control de acceso del RF-06. Acordado en P5: el alta crea la cuenta en Clerk y el profesional define su contraseña con "¿Olvidaste tu contraseña?"; no se puede desactivar a un profesional con clientes asignados.

### Módulo B. Perfil del cliente y entrenamiento

#### RF-11: Completar y editar perfil del cliente
- **Actor:** Cliente · **Prioridad:** Alta
- **Descripción:** Registrar y actualizar los datos base del cliente: altura, peso, meta, experiencia, lesiones y disponibilidad.
- **Entrada:** Altura (cm), peso (kg), meta, experiencia, lesiones y disponibilidad.
- **Proceso:** Valida tipos y rangos; guarda o actualiza el perfil.
- **Salida:** Perfil guardado.
- **Criterio de aceptación:** Los datos se guardan, se muestran al reingresar y los valores fuera de rango se rechazan.
- **Observaciones:** Flujo de incorporación (`/onboarding`).

#### RF-12: Consultar clientes asignados
- **Actor:** Coach, Nutricionista · **Prioridad:** Alta
- **Descripción:** El profesional consulta la lista de sus clientes con su perfil y estado.
- **Entrada:** Sesión del profesional.
- **Proceso:** Filtra los clientes por el profesional asignado.
- **Salida:** Lista de clientes con su perfil.
- **Criterio de aceptación:** Solo aparecen los clientes asignados al profesional autenticado.
- **Observaciones:** Depende de RF-10.

#### RF-13: Crear plan de entrenamiento
- **Actor:** Coach · **Prioridad:** Alta
- **Descripción:** El coach diseña un plan para un cliente con días, ejercicios, series, repeticiones, RIR, descanso y tempo.
- **Entrada:** Cliente, título, días y ejercicios con series, repeticiones, RIR, descanso, tempo y notas.
- **Proceso:** Valida la estructura; desactiva el plan activo anterior y guarda plan, días y ejercicios.
- **Salida:** Plan de entrenamiento activo.
- **Criterio de aceptación:** Queda un único plan activo por cliente con todos sus días y ejercicios ordenados.
- **Observaciones:** RIR: repeticiones en reserva.

#### RF-14: Consultar plan de entrenamiento activo
- **Actor:** Cliente · **Prioridad:** Alta
- **Descripción:** El cliente visualiza su rutina vigente organizada por día.
- **Entrada:** Sesión del cliente.
- **Proceso:** Consulta el plan activo con sus días y ejercicios.
- **Salida:** Plan activo en pantalla.
- **Criterio de aceptación:** Se muestra el plan con sus ejercicios ordenados; si no existe, se informa que no tiene plan.
- **Observaciones:** —

#### RF-15: Registrar entrenamientos realizados
- **Actor:** Cliente · **Prioridad:** Alta
- **Descripción:** El cliente registra lo ejecutado en cada sesión: ejercicio, series, repeticiones y carga.
- **Entrada:** Fecha, ejercicio, series, repeticiones, peso y notas.
- **Proceso:** Valida los datos y guarda el registro asociado al cliente.
- **Salida:** Registro confirmado.
- **Criterio de aceptación:** El registro queda guardado con su fecha y aparece en el historial.
- **Observaciones:** —

#### RF-16: Consultar historial de entrenamientos
- **Actor:** Cliente, Coach · **Prioridad:** Media
- **Descripción:** Revisar los registros de entrenamientos anteriores.
- **Entrada:** Cliente y rango de fechas.
- **Proceso:** Consulta los registros ordenados por fecha.
- **Salida:** Listado de entrenamientos.
- **Criterio de aceptación:** El cliente ve solo los propios; el coach, únicamente los de sus clientes.
- **Observaciones:** —

### Módulo C. Nutrición y documentos (ampliación solicitada por el profesor)

#### RF-17: Definir metas de macronutrientes
- **Actor:** Nutricionista · **Prioridad:** Alta
- **Descripción:** El nutricionista establece calorías, proteína, carbohidratos y grasas objetivo para un cliente.
- **Entrada:** Cliente, calorías y gramos de proteína, carbohidratos y grasas.
- **Proceso:** Valida valores positivos; desactiva la meta anterior y guarda la nueva.
- **Salida:** Meta vigente del cliente.
- **Criterio de aceptación:** Existe una sola meta vigente por cliente y este la ve actualizada.
- **Observaciones:** —

#### RF-18: Crear plan alimenticio
- **Actor:** Nutricionista · **Prioridad:** Alta
- **Descripción:** El nutricionista arma un plan por días y comidas (desayuno, almuerzo, cena y meriendas) con alimentos y porciones.
- **Entrada:** Cliente, días, comidas, alimentos, porciones y notas.
- **Proceso:** Valida la estructura; guarda el plan y lo deja como vigente.
- **Salida:** Plan alimenticio vigente.
- **Criterio de aceptación:** El plan se guarda con todos sus días y comidas y reemplaza al anterior.
- **Observaciones:** Módulo nuevo.

#### RF-19: Consultar plan alimenticio y metas
- **Actor:** Cliente · **Prioridad:** Alta
- **Descripción:** El cliente visualiza su plan alimenticio y sus metas de macronutrientes.
- **Entrada:** Sesión del cliente.
- **Proceso:** Consulta el plan vigente y la meta vigente.
- **Salida:** Plan y metas en pantalla.
- **Criterio de aceptación:** Se muestran el plan y las metas más recientes; si no existen, se informa al cliente.
- **Observaciones:** —

#### RF-20: Registrar comidas consumidas
- **Actor:** Cliente · **Prioridad:** Alta
- **Descripción:** El cliente registra lo que comió, con sus calorías y macronutrientes estimados.
- **Entrada:** Fecha, tipo de comida, descripción, calorías y macronutrientes.
- **Proceso:** Valida los datos y guarda el registro del cliente.
- **Salida:** Registro confirmado y totales del día.
- **Criterio de aceptación:** El registro se guarda y los totales diarios se actualizan.
- **Observaciones:** —

#### RF-21: Consultar historial de comidas y cumplimiento
- **Actor:** Cliente, Nutricionista · **Prioridad:** Media
- **Descripción:** Comparar lo consumido con las metas de macronutrientes.
- **Entrada:** Cliente y rango de fechas.
- **Proceso:** Suma los macronutrientes por día y calcula el porcentaje de cumplimiento frente a la meta.
- **Salida:** Historial y porcentaje de cumplimiento.
- **Criterio de aceptación:** Los totales coinciden con la suma de los registros del día.
- **Observaciones:** —

#### RF-22: Generar PDF de planes
- **Actor:** Cliente, Coach, Nutricionista · **Prioridad:** Media
- **Descripción:** Descargar el plan de entrenamiento o el plan alimenticio en un archivo PDF.
- **Entrada:** Plan seleccionado.
- **Proceso:** Construye el documento con los datos del plan y lo entrega como archivo.
- **Salida:** Archivo PDF descargable.
- **Criterio de aceptación:** El PDF contiene el plan completo y se abre correctamente.
- **Observaciones:** `pdfmake` o `@react-pdf/renderer` (la librería no está decidida; ver "Preguntas abiertas" en `CLAUDE.md`).

### Módulo D. Seguimiento y comunicación

#### RF-23: Enviar check-in semanal
- **Actor:** Cliente · **Prioridad:** Alta
- **Descripción:** El cliente reporta peso, cintura, sueño, pasos, adherencia, ánimo, notas y fotos de la semana.
- **Entrada:** Semana, peso, cintura, horas de sueño, pasos, adherencia (0–100), ánimo (1–5), notas y fotos.
- **Proceso:** Valida rangos; guarda el check-in como "enviado" e impide duplicados en la misma semana.
- **Salida:** Check-in registrado.
- **Criterio de aceptación:** Se permite un solo check-in por cliente y semana; los valores fuera de rango se rechazan.
- **Observaciones:** —

#### RF-24: Consultar historial de check-ins
- **Actor:** Cliente, Coach, Nutricionista · **Prioridad:** Media
- **Descripción:** Ver la evolución semanal del cliente.
- **Entrada:** Cliente.
- **Proceso:** Consulta los check-ins ordenados por semana.
- **Salida:** Lista cronológica de check-ins.
- **Criterio de aceptación:** El acceso se restringe al cliente y a sus profesionales asignados.
- **Observaciones:** —

#### RF-25: Revisar y comentar check-ins
- **Actor:** Coach, Nutricionista · **Prioridad:** Alta
- **Descripción:** El profesional revisa los check-ins pendientes, agrega comentarios y los marca como revisados.
- **Entrada:** Check-in y comentario.
- **Proceso:** Guarda el comentario y cambia el estado a "revisado".
- **Salida:** Check-in revisado, con comentario visible al cliente.
- **Criterio de aceptación:** Los pendientes aparecen en una lista; al revisarlos cambian de estado y el cliente ve el comentario.
- **Observaciones:** —

#### RF-26: Intercambiar mensajes
- **Actor:** Cliente, Coach, Nutricionista · **Prioridad:** Media
- **Descripción:** Conversación entre el cliente y sus profesionales dentro de la plataforma, con indicador de mensaje visto.
- **Entrada:** Texto del mensaje.
- **Proceso:** Crea o reutiliza la conversación, guarda el mensaje y marca los vistos.
- **Salida:** Mensaje en la conversación.
- **Criterio de aceptación:** El mensaje aparece al destinatario y se marca como visto al abrirlo.
- **Observaciones:** —

#### RF-27: Agendar citas
- **Actor:** Coach, Nutricionista · **Prioridad:** Media
- **Descripción:** El profesional programa una cita con un cliente indicando fecha, hora y tipo.
- **Entrada:** Cliente, fecha y hora, tipo y notas.
- **Proceso:** Valida que la fecha sea futura y guarda la cita como "programada".
- **Salida:** Cita creada.
- **Criterio de aceptación:** La cita aparece en la agenda del cliente y del profesional.
- **Observaciones:** —

#### RF-28: Consultar y actualizar estado de citas
- **Actor:** Cliente, Coach, Nutricionista · **Prioridad:** Media
- **Descripción:** Ver las citas y confirmarlas, cancelarlas o marcarlas como completadas.
- **Entrada:** Cita y nuevo estado.
- **Proceso:** Valida que la transición de estado sea permitida y la guarda.
- **Salida:** Cita actualizada.
- **Criterio de aceptación:** Solo los participantes de la cita pueden cambiar su estado, y solo con transiciones válidas.
- **Observaciones:** —

## 5. Requerimientos no funcionales

Establecen condiciones de calidad, seguridad, rendimiento, disponibilidad, compatibilidad, mantenibilidad y usabilidad. Los niveles esperados son metas de diseño para el **entorno de demostración del curso**. Las categorías se basan en ISO/IEC 25010.

| ID | Categoría | Descripción | Métrica | Nivel esperado | Prioridad | Restricción asociada | Método de validación | Observaciones |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| RNF-01 | Seguridad: autenticación | Toda operación sobre datos personales requiere una sesión autenticada gestionada por Clerk. | Porcentaje de servicios privados que exigen sesión. | 100 % | Alta | Dependencia de Clerk. | Pruebas de acceso sin sesión (deben ser rechazadas). | Ver RF-05. |
| RNF-02 | Seguridad: autorización | El acceso se controla por rol y por propiedad: el cliente ve solo sus datos y el profesional solo a sus clientes asignados. | Intentos de acceso indebido bloqueados. | 100 % bloqueados | Alta | Asignación cliente–profesional (RF-10). | Pruebas con usuarios de distinto rol. | Ver RF-06. |
| RNF-03 | Seguridad: comunicación y secretos | El tráfico viaja cifrado (HTTPS) y las claves y secretos se guardan solo en variables de entorno, nunca en el repositorio. | Secretos expuestos en el repositorio. | 0 | Alta | Archivos `.env` excluidos del control de versiones. | Revisión del repositorio y de la configuración de despliegue. | — |
| RNF-04 | Seguridad: pagos | Los datos de tarjeta no se almacenan ni procesan en el sistema; los gestiona Stripe. | Datos de tarjeta almacenados. | 0 | Alta | Cumplimiento delegado a Stripe. | Revisión del modelo de datos; verificación de la firma del webhook. | Ver RF-07 y RF-09. |
| RNF-05 | Privacidad | Los datos personales y de salud (peso, lesiones, fotos) se tratan conforme a la Ley N.º 8968 y se usan solo para el servicio. | Datos recolectados que no son necesarios para el servicio. | 0 (principio de minimización) | Alta | Ley N.º 8968. | Revisión de formularios y del aviso de privacidad. | Se informa el uso de los datos en el formulario de aplicación. |
| RNF-06 | Rendimiento | Las operaciones habituales responden con rapidez para una experiencia fluida. | Tiempo de respuesta de la API (percentil 95). | ≤ 2 s con 50 usuarios concurrentes | Media | Recursos del entorno de demostración. | Pruebas de carga básicas. | — |
| RNF-07 | Disponibilidad | El servicio permanece accesible durante el horario de uso. | Disponibilidad mensual. | ≥ 99 % en el entorno de demostración | Media | Proveedor de hospedaje. | Monitoreo del servicio de verificación de estado (`/health`). | — |
| RNF-08 | Usabilidad | Interfaz en español, clara y adaptable (responsiva) a celular, tableta y computadora. | Pantallas sin desbordes entre 360 y 1920 px; tareas clave en 3 clics o menos. | 100 % de las pantallas | Alta | Uso de Tailwind CSS. | Revisión en distintos tamaños y pruebas con 3 a 5 usuarios. | — |
| RNF-09 | Compatibilidad | Funciona en las versiones recientes de los navegadores más usados. | Navegadores compatibles. | Chrome, Edge, Firefox y Safari (últimas 2 versiones) | Media | — | Pruebas manuales por navegador. | — |
| RNF-10 | Mantenibilidad | Código en TypeScript, organizado en un monorepo con paquetes compartidos, versionado con Git y con migraciones de base de datos versionadas. | Código en TypeScript; cambios de esquema con migración. | 100 % del código; 100 % de los cambios de esquema | Media | pnpm workspaces y Prisma Migrate. | Revisión de código y de solicitudes de cambio (pull requests). | — |
| RNF-11 | Portabilidad e instalación | El entorno de desarrollo se reproduce fácilmente: base de datos en Docker y dependencias con pnpm. | Pasos documentados para levantar el entorno. | 5 comandos o menos | Media | Docker Desktop instalado. | Instalación en un equipo limpio siguiendo la guía. | — |
| RNF-12 | Integridad de datos | Las entradas se validan y la base de datos aplica restricciones (valores únicos y llaves foráneas). | Registros inconsistentes o duplicados. | 0 | Alta | Prisma y Zod. | Pruebas con datos inválidos y duplicados. | — |
| RNF-13 | Respaldo y recuperación | Los datos se respaldan periódicamente y pueden restaurarse. | Frecuencia de respaldo. | Diario | Media | Volumen persistente de la base de datos. | Restauración de prueba. | — |
| RNF-14 | Escalabilidad | La arquitectura por capas (web, API y datos) permite atender más clientes sin rediseño. | Clientes soportados sin cambios de arquitectura. | ≥ 500 (meta de diseño) | Baja | Costos de hospedaje. | Análisis de la arquitectura. | — |
| RNF-15 | Trazabilidad | Los registros importantes conservan su fecha de creación y de última modificación. | Registros con marca de tiempo. | 100 % | Baja | Campos de auditoría en el modelo de datos. | Revisión del modelo de datos. | — |

## 6. Reglas de negocio y validaciones

Todas salen de las columnas "Proceso" y "Criterio de aceptación" de los RF, salvo las marcadas como *propuesta*.

### Solicitudes e invitaciones
- La solicitud exige nombre, correo, WhatsApp, objetivo, experiencia y disponibilidad. Lesiones y mensaje son opcionales (RF-02).
- El correo debe tener formato válido. Si faltan datos, el error se indica por campo (RF-02).
- Toda solicitud nueva queda con estado **nuevo**. Los estados posibles son: nuevo, contactado, aprobado, rechazado (RF-02, RF-03).
- Solo el Administrador gestiona solicitudes. Al aprobar, se registra la fecha de aprobación y se genera un token aleatorio único (RF-03).
- El token de invitación es de **un solo uso**: uno inexistente, inválido o ya usado se rechaza con mensaje. Al canjearlo se crea la cuenta en Clerk con rol de cliente y se vincula el perfil con la solicitud (RF-04).

### Acceso y seguridad
- Todo lo que no sea público (RF-01, RF-02) exige sesión (RF-05, RNF-01).
- Cada ruta y operación se restringe por rol **y** por propiedad de los datos; sin sesión o sin permiso se responde "acceso denegado" (RF-06, RNF-02).
- Las rutas `/app` y los servicios protegidos no son accesibles sin sesión (RF-06).
- Los secretos viven solo en variables de entorno y los archivos `.env` no se versionan (RNF-03).
- No se guardan datos de tarjeta (RNF-04). El webhook de Stripe verifica la firma: con firma inválida se rechaza (RF-09).
- Solo se recolectan datos necesarios para el servicio, conforme a la Ley N.º 8968 (RNF-05).

### Suscripción
- El pago se hace en Stripe en modo suscripción; durante el desarrollo se usa modo de pruebas (RF-07).
- El cliente ve su suscripción como "activa" o "inactiva" con la fecha de renovación (RF-08).
- **Decidido en P6:** la suscripción se activa solo con el evento firmado de Stripe (RF-09), nunca por volver a la página de éxito.
- **Decidido en P6:** sin suscripción activa, el cliente puede ver su panel, pagar y completar su perfil, pero no registrar entrenamientos, comidas, check-ins, mensajes ni citas (lo bloquea la API). "Pago vencido" conserva el acceso mientras Stripe reintenta el cobro; una suscripción marcada para cancelarse sigue activa hasta el fin del periodo pagado.
- **Decidido en P6:** el cliente no cancela desde la aplicación; la cancelación se hace en el panel de Stripe y el webhook la refleja.

### Profesionales y asignaciones
- Cada cliente queda asignado a **un coach y un nutricionista**. Cada profesional ve solo a sus clientes (RF-10, RF-12).

### Perfil y entrenamiento
- Altura (cm) y peso (kg) se validan en tipo y rango; los valores fuera de rango se rechazan (RF-11). *Propuesta, no decidido:* altura entre 100 y 250 cm, peso entre 30 y 300 kg.
- Un cliente tiene **un único plan de entrenamiento activo**. Al crear uno nuevo se desactiva el anterior. Los días y ejercicios se guardan ordenados (RF-13).
- Si el cliente no tiene plan activo, se le informa (RF-14).
- El cliente ve solo sus propios entrenamientos; el coach, solo los de sus clientes (RF-16).

### Nutrición
- Las metas de macronutrientes (calorías, proteína, carbohidratos, grasas) deben ser valores positivos. Existe **una sola meta vigente** por cliente; la nueva desactiva la anterior (RF-17).
- Un cliente tiene **un plan alimenticio vigente**; el nuevo reemplaza al anterior. Las comidas son desayuno, almuerzo, cena y meriendas (RF-18).
- Los totales diarios son la suma de los registros del día; el cumplimiento es el porcentaje frente a la meta (RF-20, RF-21).

### Seguimiento y comunicación
- El check-in es **uno por cliente y por semana**. Adherencia entre 0 y 100; ánimo entre 1 y 5. Los valores fuera de rango se rechazan (RF-23).
- El check-in nace con estado **enviado** y pasa a **revisado** cuando un profesional lo comenta (RF-23, RF-25).
- El acceso a check-ins se restringe al cliente y a sus profesionales asignados (RF-24).
- La conversación se crea o se reutiliza al enviar un mensaje, y el mensaje se marca como visto al abrirlo (RF-26).
- La cita solo puede crearse con fecha **futura** y nace con estado **programada** (RF-27).
- Las citas se pueden confirmar, cancelar o marcar como completadas, solo con transiciones permitidas y solo por sus participantes (RF-28). *Qué transiciones son válidas no está definido; ver "Preguntas abiertas".*

### Calidad de datos
- Se validan las entradas (Zod) y la base aplica restricciones de unicidad y llaves foráneas (RNF-12).
- Los registros importantes guardan fecha de creación y de última modificación (RNF-15).
