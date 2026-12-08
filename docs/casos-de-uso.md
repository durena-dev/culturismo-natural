# Casos de uso: Culturismo Natural

> **Cómo se derivó este archivo.** El documento de requerimientos define los casos de uso con **diagramas** (Figuras 1 a 5) y los identifica con el **código del RF** que los describe: no existe un código `CU-##` aparte. Por eso aquí cada caso de uso lleva el código `RF-##`.
> El documento **no detalló paso a paso** los flujos. Los flujos principales salen de las columnas *Entrada / Proceso / Salida* del RF; los flujos alternos salen de su *Criterio de aceptación* y de las reglas de `@docs/requerimientos.md`. Lo que no estaba definido se marca como *propuesta, no decidido* o se deja como pregunta abierta.

## Convenciones comunes

- **Precondición general:** salvo RF-01, RF-02 y RF-09, el actor debe haber iniciado sesión (RF-05). RF-05 es el que inicia la sesión; RF-04 crea la cuenta.
- **Flujo alterno general (acceso denegado):** si el usuario no tiene sesión, o no tiene el rol o la propiedad sobre el dato, la API responde "acceso denegado" y no ejecuta la operación (RF-06, RNF-01, RNF-02).
- **Flujo alterno general (datos inválidos):** si la validación de entradas falla, no se guarda nada y se indica el error (RNF-12).
- **Transversales:** RF-05 y RF-06 aplican a todos los casos autenticados. RNF-05 (Ley N.º 8968) aplica a todo caso que recolecte datos personales o de salud (RF-02, RF-11, RF-15, RF-20, RF-23).
- Diagramas: ver las Figuras 1 a 5 del documento de requerimientos (general, acceso, entrenamiento, nutrición, seguimiento).

## Casos de uso por actor (Tabla 8 del documento)

| Actor | Casos de uso |
| --- | --- |
| Visitante | RF-01, RF-02 |
| Cliente | RF-04, RF-05, RF-07, RF-08, RF-11, RF-14, RF-15, RF-16, RF-19, RF-20, RF-21, RF-22, RF-23, RF-24, RF-26, RF-28 |
| Coach | RF-05, RF-12, RF-13, RF-16, RF-22, RF-24, RF-25, RF-26, RF-27, RF-28 |
| Nutricionista | RF-05, RF-12, RF-17, RF-18, RF-21, RF-22, RF-24, RF-25, RF-26, RF-27, RF-28 |
| Administrador | RF-03, RF-05, RF-10 |
| Clerk (externo) | RF-04, RF-05 |
| Stripe (externo) | RF-07, RF-09 |
| Sistema | RF-06 |

Relaciones entre casos de uso mencionadas en el documento: RF-12 depende de RF-10; RF-10 habilita el control de acceso de RF-06; todos los casos autenticados dependen de RF-05.

---

## Módulo A. Captación, acceso, suscripción y administración

### RF-01: Consultar página pública de servicios
- **Actor:** Visitante
- **Precondiciones:** Ninguna (no requiere sesión).
- **Flujo principal:**
  1. El visitante entra a la dirección pública (`/` o `/servicios`).
  2. El sistema presenta la información comercial, los planes y el llamado a aplicar.
  3. El visitante ve el botón para aplicar.
- **Flujos alternos:** Ninguno definido.
- **Postcondiciones:** El visitante vio las secciones públicas sin iniciar sesión.
- **Cubre:** RF-01.

### RF-02: Enviar solicitud de acceso
- **Actor:** Visitante
- **Precondiciones:** Ninguna (ruta pública `/aplicar`).
- **Flujo principal:**
  1. El visitante abre el formulario de aplicación.
  2. Ingresa nombre, correo, WhatsApp, objetivo, experiencia y disponibilidad (opcionales: lesiones y mensaje).
  3. El sistema valida campos obligatorios y formato de correo.
  4. El sistema registra la solicitud con estado "nuevo".
  5. El sistema muestra un mensaje de confirmación.
  6. El sistema envía un correo de aviso a los administradores activos con los datos de la solicitud (P20).
- **Flujos alternos:**
  - 3a. Faltan datos obligatorios, el correo o el WhatsApp son inválidos, o un texto supera su máximo: el sistema indica el error por campo y no registra la solicitud.
  - 4a. Ya existe una solicitud abierta (nuevo o contactado) con el mismo correo: el sistema lo indica y no registra la solicitud (decisión 9 del modelo de datos). Quien fue rechazado puede volver a aplicar.
- **Postcondiciones:** Existe una solicitud en estado "nuevo".
- **Cubre:** RF-02. **Relacionado:** RNF-05 (se informa el uso de los datos en el formulario).

### RF-03: Gestionar solicitudes de acceso
- **Actor:** Administrador
- **Precondiciones:** Sesión iniciada con rol Administrador. Existen solicitudes registradas.
- **Flujo principal:**
  1. El administrador abre la lista de solicitudes.
  2. Elige una solicitud y decide aprobar o rechazar.
  3. El sistema actualiza el estado (nuevo, contactado, aprobado, rechazado).
  4. Si aprueba: el sistema registra la fecha de aprobación y genera un token aleatorio de invitación.
  5. El sistema muestra la lista actualizada y el enlace de invitación.
- **Flujos alternos:**
  - 2a. El administrador marca la solicitud como "contactado" sin aprobar (estado definido en las observaciones del RF).
  - 4a. Si rechaza: no se genera token.
  - 3a. Cambio de estado no permitido: el sistema lo rechaza. Transiciones permitidas (acordadas en P4): nuevo → contactado, aprobado o rechazado; contactado → aprobado o rechazado. Aprobado y rechazado son finales.
  - Acceso denegado si el usuario no es Administrador.
- **Postcondiciones:** La solicitud tiene su nuevo estado. Si fue aprobada, tiene un token único y una fecha de aprobación.
- **Cubre:** RF-03. **Relacionado:** RF-06.

### RF-04: Canjear invitación y registrarse
- **Actor:** Cliente (solicitud aprobada); Clerk
- **Precondiciones:** La solicitud fue aprobada y la persona tiene su enlace de invitación con token.
- **Flujo principal:**
  1. La persona abre el enlace (`/registro?token=...`).
  2. El sistema valida que el token exista y no se haya usado.
  3. La persona crea su cuenta en Clerk; el correo de la solicitud aparece ya escrito y Clerk lo verifica con un código.
  4. El sistema comprueba que el correo verificado de la cuenta sea el de la solicitud (acordado en P4).
  5. El sistema crea el perfil con rol de cliente, lo vincula con la solicitud y marca el token como usado, en una sola transacción.
- **Flujos alternos:**
  - 2a. Token inexistente, inválido o ya usado: el sistema rechaza el registro con un mensaje.
  - 4a. El correo de la cuenta no coincide con el de la solicitud: el sistema lo indica (con el correo enmascarado) y no crea el perfil.
  - 5a. La cuenta ya tiene perfil: si es el de esta misma invitación, se informa que el registro está completo; si no, se rechaza.
  - El registro abierto (`/sign-up`) no existe: indica que es solo por invitación.
- **Postcondiciones:** Existe una cuenta de cliente (en Clerk y en la base de datos) vinculada a la solicitud. El token no se puede reutilizar.
- **Cubre:** RF-04. **Relacionado:** RF-05 (el cliente luego inicia sesión), RF-03 (origen del token).

### RF-05: Iniciar y cerrar sesión
- **Actor:** Cliente, Coach, Nutricionista, Administrador; Clerk
- **Precondiciones:** El usuario ya tiene cuenta.
- **Flujo principal:**
  1. El usuario abre `/sign-in` e ingresa sus credenciales (o el método de acceso de Clerk).
  2. Clerk valida las credenciales y emite la sesión.
  3. El sistema redirige al panel según el rol.
  4. Para salir, el usuario cierra sesión y el sistema bloquea el acceso.
- **Flujos alternos:**
  - 2a. Credenciales inválidas: Clerk rechaza el inicio de sesión (el mensaje exacto no está definido).
- **Postcondiciones:** Sesión iniciada con el rol del usuario, o sesión cerrada y acceso bloqueado.
- **Cubre:** RF-05. **Relacionado:** RNF-01.

### RF-06: Controlar acceso por rol
- **Actor:** Sistema
- **Precondiciones:** Llega una solicitud a una ruta u operación protegida.
- **Flujo principal:**
  1. El sistema verifica que haya sesión.
  2. Verifica que el rol del usuario esté autorizado para esa ruta u operación.
  3. Verifica que el dato pedido le pertenezca o esté asignado (cliente: lo suyo; profesional: sus clientes).
  4. Concede el acceso y ejecuta la operación.
- **Flujos alternos:**
  - 1a/2a/3a. Sin sesión, sin permiso o sin propiedad: respuesta de acceso denegado. Un usuario sin sesión no accede a `/app` ni a servicios protegidos.
- **Postcondiciones:** Acceso concedido o denegado, sin efectos sobre los datos en caso de denegación.
- **Cubre:** RF-06. **Relacionado:** RF-10 (asignaciones), RNF-02. Implementación indicada en el RF: middleware de Clerk y validaciones en la API.

### RF-07: Contratar suscripción
- **Actor:** Cliente; Stripe
- **Precondiciones:** Sesión iniciada como Cliente aprobado.
- **Flujo principal:**
  1. El cliente selecciona el plan en `/app/client/billing`.
  2. El sistema crea una sesión de Stripe Checkout en modo suscripción.
  3. El sistema redirige al cliente a Stripe.
  4. El cliente paga en Stripe.
  5. El cliente regresa a la página de éxito (`/app/client/billing/exito`), que indica que el pago se está confirmando.
- **Flujos alternos:**
  - 1a. El cliente ya tiene una suscripción activa: el sistema no crea otro pago.
  - 4a. El cliente cancela: regresa a la página de cancelación (`/app/client/billing/cancelado`) y no se activa la suscripción.
- **Postcondiciones:** El pago se hizo en Stripe. La suscripción se actualiza en la base de datos cuando llega el evento (RF-09).
- **Cubre:** RF-07. **Relacionado:** RF-09, RNF-04. Durante el desarrollo se usa modo de pruebas.

### RF-08: Consultar estado de suscripción
- **Actor:** Cliente
- **Precondiciones:** Sesión iniciada como Cliente.
- **Flujo principal:**
  1. El cliente abre `/app/client/billing`.
  2. El sistema consulta la suscripción asociada al usuario.
  3. El sistema muestra "activa" o "inactiva", el estado detallado (Activa, Pago vencido, Cancelada, Incompleta) y la fecha de fin del periodo actual (renovación).
- **Flujos alternos:**
  - Si no tiene suscripción, se muestra "inactiva" y el plan disponible para contratar.
  - Si la suscripción está marcada para cancelarse, se muestra "Se cancela el ..." en lugar de "Se renueva el ...".
  - Si el último pago falló (Pago vencido), se muestra un aviso para revisar la tarjeta.
- **Postcondiciones:** El cliente conoce el estado y la fecha de renovación.
- **Cubre:** RF-08.

### RF-09: Procesar confirmación de pago
- **Actor:** Stripe (sistema)
- **Precondiciones:** Stripe envía un evento de pago completado, firmado, a la API. Existe el secreto del webhook.
- **Flujo principal:**
  1. Stripe envía el evento (pago completado, suscripción creada, actualizada o eliminada).
  2. El sistema verifica la firma.
  3. El sistema consulta la suscripción en Stripe (así guarda el estado más reciente aunque los eventos lleguen desordenados).
  4. En una transacción, el sistema guarda el id del evento en `StripeEvent` y crea o actualiza la suscripción del cliente.
- **Flujos alternos:**
  - 2a. Firma inválida: el sistema rechaza el evento.
  - 3a. El evento ya se procesó (su id está en `StripeEvent`): se ignora.
  - 3b. La suscripción no corresponde a un cliente y un plan conocidos: se ignora.
- **Postcondiciones:** La suscripción del cliente refleja el estado real del pago.
- **Cubre:** RF-09. **Relacionado:** RF-07, RNF-04.

### RF-10: Administrar profesionales y asignaciones
- **Actor:** Administrador
- **Precondiciones:** Sesión iniciada como Administrador.
- **Flujo principal:**
  1. El administrador registra o actualiza los datos de un coach o nutricionista (`/app/admin/profesionales`). Al registrarlo, el sistema crea su cuenta en Clerk; el profesional define su contraseña con "¿Olvidaste tu contraseña?" (acordado en P5).
  2. Elige un cliente y le asigna un coach y un nutricionista (`/app/admin/clientes`).
  3. El sistema crea o actualiza el perfil del profesional y la relación cliente–profesional. Al cambiar de profesional, la asignación anterior se cierra (`ended_at`) y se crea una nueva: queda el historial.
  4. El sistema muestra la lista de profesionales y asignaciones.
- **Flujos alternos:**
  - 1a. Ya existe una cuenta con ese correo: el sistema lo indica y no registra.
  - 1b. Desactivar a un profesional con clientes asignados: el sistema lo rechaza; primero hay que reasignarlos (acordado en P5).
  - 2a. El profesional elegido no tiene el rol correcto o está inactivo: el sistema rechaza la asignación.
  - Acceso denegado si el usuario no es Administrador.
  - Un profesional que pide los datos de un cliente que no tiene asignado recibe "acceso denegado" (RNF-02).
- **Postcondiciones:** Cada cliente queda con un coach y un nutricionista; cada profesional ve solo a sus clientes.
- **Cubre:** RF-10. **Relacionado:** RF-06, RF-12.

---

## Módulo B. Perfil del cliente y entrenamiento

### RF-11: Completar y editar perfil del cliente
- **Actor:** Cliente
- **Precondiciones:** Sesión iniciada como Cliente.
- **Flujo principal:**
  1. El cliente abre el flujo de incorporación (`/onboarding`) o su perfil.
  2. Ingresa altura (cm), peso (kg), meta, experiencia, lesiones y disponibilidad.
  3. El sistema valida tipos y rangos.
  4. El sistema guarda o actualiza el perfil.
- **Flujos alternos:**
  - 3a. Valores fuera de rango o de tipo inválido: se rechazan y no se guarda.
- **Postcondiciones:** El perfil queda guardado y se muestra al reingresar.
- **Cubre:** RF-11. **Relacionado:** RNF-05.

### RF-12: Consultar clientes asignados
- **Actor:** Coach, Nutricionista
- **Precondiciones:** Sesión iniciada como Coach o Nutricionista. Existen asignaciones (RF-10).
- **Flujo principal:**
  1. El profesional abre su lista de clientes.
  2. El sistema filtra los clientes por el profesional autenticado.
  3. El sistema muestra cada cliente con su perfil y estado.
- **Flujos alternos:** Si no tiene clientes asignados, la lista queda vacía *(derivado)*.
- **Postcondiciones:** El profesional ve únicamente sus clientes.
- **Cubre:** RF-12. **Depende de:** RF-10.

### RF-13: Crear plan de entrenamiento
- **Actor:** Coach
- **Precondiciones:** Sesión iniciada como Coach. El cliente está asignado al coach.
- **Flujo principal:**
  1. El coach elige un cliente y escribe el título del plan.
  2. Agrega días y, en cada día, ejercicios con series, repeticiones, RIR, descanso, tempo y notas.
  3. El sistema valida la estructura.
  4. El sistema desactiva el plan activo anterior y guarda el plan, sus días y sus ejercicios.
- **Flujos alternos:**
  - 3a. Estructura inválida: no se guarda.
- **Postcondiciones:** El cliente tiene un único plan activo, con días y ejercicios ordenados.
- **Cubre:** RF-13. **Relacionado:** RF-14, RF-22.

### RF-14: Consultar plan de entrenamiento activo
- **Actor:** Cliente
- **Precondiciones:** Sesión iniciada como Cliente.
- **Flujo principal:**
  1. El cliente abre su plan de entrenamiento.
  2. El sistema consulta el plan activo con sus días y ejercicios.
  3. El sistema lo muestra organizado por día y con ejercicios ordenados.
- **Flujos alternos:**
  - 2a. No hay plan activo: el sistema informa que no tiene plan.
- **Postcondiciones:** El cliente ve su rutina vigente.
- **Cubre:** RF-14.

### RF-15: Registrar entrenamientos realizados
- **Actor:** Cliente
- **Precondiciones:** Sesión iniciada como Cliente.
- **Flujo principal:**
  1. El cliente ingresa fecha, ejercicio, series, repeticiones, peso y notas.
  2. El sistema valida los datos.
  3. El sistema guarda el registro asociado al cliente.
  4. El sistema confirma el registro.
- **Flujos alternos:**
  - 2a. Datos inválidos: no se guarda.
- **Postcondiciones:** El registro queda guardado con su fecha y aparece en el historial (RF-16).
- **Cubre:** RF-15.

### RF-16: Consultar historial de entrenamientos
- **Actor:** Cliente, Coach
- **Precondiciones:** Sesión iniciada. Si es Coach, el cliente está entre sus asignados.
- **Flujo principal:**
  1. El actor elige el cliente (el cliente ve solo el suyo) y un rango de fechas.
  2. El sistema consulta los registros ordenados por fecha.
  3. El sistema muestra el listado.
- **Flujos alternos:**
  - 1a. Un coach pide un cliente que no es suyo: acceso denegado.
- **Postcondiciones:** El actor ve el historial permitido.
- **Cubre:** RF-16. **Relacionado:** RF-15, RNF-02.

---

## Módulo C. Nutrición y documentos (ampliación solicitada por el profesor)

### RF-17: Definir metas de macronutrientes
- **Actor:** Nutricionista
- **Precondiciones:** Sesión iniciada como Nutricionista. El cliente está asignado a él.
- **Flujo principal:**
  1. El nutricionista elige el cliente e ingresa calorías y gramos de proteína, carbohidratos y grasas.
  2. El sistema valida que los valores sean positivos.
  3. El sistema desactiva la meta anterior y guarda la nueva.
- **Flujos alternos:**
  - 2a. Valores no positivos: se rechazan.
- **Postcondiciones:** Existe una sola meta vigente por cliente, y el cliente la ve actualizada.
- **Cubre:** RF-17. **Relacionado:** RF-19, RF-21.

### RF-18: Crear plan alimenticio
- **Actor:** Nutricionista
- **Precondiciones:** Sesión iniciada como Nutricionista. El cliente está asignado a él.
- **Flujo principal:**
  1. El nutricionista elige el cliente y arma el plan por días y comidas (desayuno, almuerzo, cena, meriendas) con alimentos y porciones.
  2. El sistema valida la estructura.
  3. El sistema guarda el plan y lo deja como vigente, reemplazando al anterior.
- **Flujos alternos:**
  - 2a. Estructura inválida: no se guarda.
- **Postcondiciones:** El plan alimenticio vigente tiene todos sus días y comidas.
- **Cubre:** RF-18. **Relacionado:** RF-19, RF-22.

### RF-19: Consultar plan alimenticio y metas
- **Actor:** Cliente
- **Precondiciones:** Sesión iniciada como Cliente.
- **Flujo principal:**
  1. El cliente abre su plan alimenticio.
  2. El sistema consulta el plan vigente y la meta vigente.
  3. El sistema los muestra en pantalla.
- **Flujos alternos:**
  - 2a. No existen plan o metas: el sistema informa al cliente.
- **Postcondiciones:** El cliente ve el plan y las metas más recientes.
- **Cubre:** RF-19.

### RF-20: Registrar comidas consumidas
- **Actor:** Cliente
- **Precondiciones:** Sesión iniciada como Cliente.
- **Flujo principal:**
  1. El cliente ingresa fecha, tipo de comida, descripción, calorías y macronutrientes estimados.
  2. El sistema valida los datos.
  3. El sistema guarda el registro del cliente.
  4. El sistema confirma y muestra los totales del día.
- **Flujos alternos:**
  - 2a. Datos inválidos: no se guarda.
- **Postcondiciones:** El registro existe y los totales diarios se actualizan.
- **Cubre:** RF-20. **Relacionado:** RF-21, RNF-05.

### RF-21: Consultar historial de comidas y cumplimiento
- **Actor:** Cliente, Nutricionista
- **Precondiciones:** Sesión iniciada. Si es Nutricionista, el cliente es de los suyos.
- **Flujo principal:**
  1. El actor elige cliente y rango de fechas.
  2. El sistema suma los macronutrientes por día.
  3. El sistema calcula el porcentaje de cumplimiento frente a la meta vigente.
  4. El sistema muestra el historial y el porcentaje.
- **Flujos alternos:**
  - Si no hay meta vigente, se muestran los totales del día y, en lugar del porcentaje, "Sin meta definida" *(decidido el 1/12/2026)*.
- **Cálculo del cumplimiento** *(decidido el 1/12/2026)*: por cada valor, consumido / meta × 100, redondeado a 2 decimales y sin tope (puede pasar de 100 %), frente a la meta vigente hoy.
- **Postcondiciones:** Los totales coinciden con la suma de los registros del día.
- **Cubre:** RF-21. **Relacionado:** RF-17, RF-20.

### RF-22: Generar PDF de planes
- **Actor:** Cliente, Coach, Nutricionista
- **Precondiciones:** Sesión iniciada. Existe el plan (de entrenamiento o alimenticio) al que el actor tiene acceso.
- **Flujo principal:**
  1. El actor elige el plan y pide el PDF.
  2. El sistema construye el documento con los datos del plan.
  3. El sistema entrega el archivo PDF descargable.
- **Flujos alternos:**
  - 1a. El actor no tiene acceso a ese plan: acceso denegado.
- **Postcondiciones:** El PDF contiene el plan completo y se abre correctamente.
- **Cubre:** RF-22. **Relacionado:** RF-13, RF-18. Librería por decidir: `pdfmake` o `@react-pdf/renderer`.

---

## Módulo D. Seguimiento y comunicación

### RF-23: Enviar check-in semanal
- **Actor:** Cliente
- **Precondiciones:** Sesión iniciada como Cliente.
- **Flujo principal:**
  1. El cliente ingresa la semana, peso, cintura, horas de sueño, pasos, adherencia (0–100), ánimo (1–5), notas y fotos.
  2. El sistema valida rangos.
  3. El sistema verifica que no exista ya un check-in de esa semana.
  4. El sistema guarda el check-in con estado "enviado".
- **Flujos alternos:**
  - 2a. Valores fuera de rango: se rechazan.
  - 3a. Ya existe un check-in de esa semana: se rechaza el duplicado.
- **Postcondiciones:** Check-in registrado, uno por cliente y semana.
- **Cubre:** RF-23. **Relacionado:** RF-25, RNF-05.

### RF-24: Consultar historial de check-ins
- **Actor:** Cliente, Coach, Nutricionista
- **Precondiciones:** Sesión iniciada. Si es profesional, el cliente está entre sus asignados.
- **Flujo principal:**
  1. El actor elige el cliente (el cliente ve el suyo).
  2. El sistema consulta los check-ins ordenados por semana.
  3. El sistema muestra la lista cronológica.
- **Flujos alternos:**
  - 1a. Acceso a un cliente no asignado: acceso denegado.
- **Postcondiciones:** El actor ve la evolución semanal permitida.
- **Cubre:** RF-24. **Relacionado:** RNF-02.

### RF-25: Revisar y comentar check-ins
- **Actor:** Coach, Nutricionista
- **Precondiciones:** Sesión iniciada como Coach o Nutricionista. Hay check-ins "enviados" de sus clientes.
- **Flujo principal:**
  1. El profesional abre la lista de check-ins pendientes.
  2. Elige uno y escribe un comentario.
  3. El sistema guarda el comentario y cambia el estado a "revisado".
  4. El cliente ve el comentario.
- **Flujos alternos:** Acceso denegado si el check-in no es de un cliente asignado.
- **Postcondiciones:** El check-in queda "revisado", con comentario visible al cliente.
- **Cubre:** RF-25. **Relacionado:** RF-23, RF-24.

### RF-26: Intercambiar mensajes
- **Actor:** Cliente, Coach, Nutricionista
- **Precondiciones:** Sesión iniciada. Existe relación cliente–profesional asignado.
- **Flujo principal:**
  1. El actor escribe el texto del mensaje.
  2. El sistema crea o reutiliza la conversación.
  3. El sistema guarda el mensaje.
  4. El destinatario lo ve; al abrirlo, el sistema lo marca como visto.
- **Flujos alternos:** Ninguno definido.
- **Postcondiciones:** El mensaje queda en la conversación con su indicador de visto.
- **Cubre:** RF-26.

### RF-27: Agendar citas
- **Actor:** Coach, Nutricionista
- **Precondiciones:** Sesión iniciada como Coach o Nutricionista. El cliente es de los suyos.
- **Flujo principal:**
  1. El profesional elige cliente, fecha y hora, tipo y notas.
  2. El sistema valida que la fecha sea futura.
  3. El sistema guarda la cita con estado "programada".
- **Flujos alternos:**
  - 2a. Fecha no futura: se rechaza.
- **Postcondiciones:** La cita aparece en la agenda del cliente y del profesional.
- **Cubre:** RF-27. **Relacionado:** RF-28.

### RF-28: Consultar y actualizar estado de citas
- **Actor:** Cliente, Coach, Nutricionista
- **Precondiciones:** Sesión iniciada. Existe una cita en la que el actor participa.
- **Flujo principal:**
  1. El actor abre sus citas.
  2. Elige una cita y un nuevo estado: confirmar, cancelar o marcar como completada.
  3. El sistema valida que la transición sea permitida.
  4. El sistema guarda el nuevo estado.
- **Flujos alternos:**
  - 3a. Transición no permitida: se rechaza.
  - 2a. El actor no es participante de la cita: acceso denegado.
- **Postcondiciones:** La cita queda con el nuevo estado.
- **Cubre:** RF-28. **Relacionado:** RF-27. **Transiciones válidas** *(decididas el 1/12/2026)*:

  | Desde | Puede pasar a | Quién |
  | --- | --- | --- |
  | Programada (`SCHEDULED`) | Confirmada (`CONFIRMED`) | el cliente |
  | Programada | Cancelada (`CANCELED`) | cualquiera de los dos |
  | Confirmada | Cancelada | cualquiera de los dos |
  | Confirmada | Completada (`COMPLETED`) | el profesional, cuando la hora ya pasó |
  | Cancelada, Completada | — (estados finales) | — |

---

## Matriz de cobertura

Todos los RF tienen un caso de uso con el mismo código: RF-01 a RF-28 (28 casos de uso). Los 15 RNF no tienen caso de uso propio: se verifican a través de los casos de uso indicados en cada "Cubre / Relacionado" y con los métodos de validación de `@docs/requerimientos.md`.
