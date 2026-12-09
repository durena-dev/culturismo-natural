# Manual de usuario: Culturismo Natural

Cómo usar la plataforma con cada rol. Sirve también como guion de QA: cada sección termina con una lista de **qué revisar**. Los requerimientos citados (RF) están en `docs/requerimientos.md` y el resultado de las pruebas en `docs/pruebas-aceptacion.md`.

## 1. Antes de empezar (ambiente de pruebas)

1. Levanta el proyecto (ver `docs/guia-instalacion.md`):

```
pnpm db:up
pnpm dev
```

2. Abre http://localhost:3000.
3. Para los pagos, deja corriendo `stripe listen` en otra ventana (comando en `CLAUDE.md`). Sin eso, el pago se hace en Stripe pero la suscripción no se activa.

### Cuentas de prueba

`pnpm dev:reset --confirmar` crea estas cuentas (conserva tu ADMIN y los catálogos, y borra los demás clientes y profesionales). Para ponerles a todas la misma contraseña: `pnpm dev:password "<clave>"`. Si te pide un código de verificación, es `424242`.

| Persona | Rol | Correo | Relación |
| --- | --- | --- | --- |
| Laura | Cliente | `cliente.a+clerk_test@example.com` | Su coach es Andrés y su nutricionista Natalia |
| Mario | Cliente | `cliente.b+clerk_test@example.com` | Su coach es Beatriz y su nutricionista Natalia |
| Andrés | Coach | `coach.a+clerk_test@example.com` | Ve solo a Laura |
| Beatriz | Coach | `coach.b+clerk_test@example.com` | Ve solo a Mario |
| Natalia | Nutricionista | `nutri.a+clerk_test@example.com` | Ve a Laura y a Mario |
| Tú | Administrador | tu cuenta ADMIN | Ve todo lo administrativo |

Consejos:

- Usa **una ventana de incógnito por rol** para tener dos sesiones a la vez (por ejemplo, Laura y Andrés) y ver cómo llega cada cosa al otro lado.
- Para registrar entrenamientos, comidas, check-ins o mensajes, el cliente necesita una **suscripción activa** (sección 3.2).
- Tarjeta de prueba de Stripe: `4242 4242 4242 4242`, cualquier fecha futura y CVC `123`. No se cobra dinero real.

### Cómo se mueve uno por la aplicación

- **Computadora:** menú lateral azul a la izquierda, con tu nombre y tu rol abajo y, debajo, el botón **Cerrar sesión**. El círculo con tu inicial abre el menú de la cuenta (por ejemplo, para cambiar la contraseña).
- **Celular:** barra superior con el logo, el botón **Salir** (cerrar sesión) y tu cuenta, y una barra inferior con las secciones principales. Algunas secciones (por ejemplo, "Mis check-ins", "Citas" o "Mi suscripción" del cliente) se abren desde el inicio o desde el menú.
- Cada página interna muestra arriba la ruta (por ejemplo, "Mis clientes › Laura › Plan") con **Volver** a la vista anterior.
- Los números usan punto de miles y coma decimal: `62,50 kg`, `2.000 kcal`. Al escribir, puedes usar la coma (`62,5`).

## 2. Visitante (sin cuenta)

### 2.1 Conocer el servicio (RF-01)

- **Portada** (`/`): presentación del servicio, novedades y consejos (con "Leer más") y botón para aplicar.
- **Servicios** (`/servicios`): qué incluye la asesoría, una galería de ilustraciones y el plan. Toca una imagen para verla en grande; cambia con **Anterior** y **Siguiente** o con las flechas del teclado, y cierra con **Cerrar** o Esc.
- **Pie de página:** enlaces a redes sociales (provisionales).

**Qué revisar:** el logo aparece en el encabezado, en el pie y en la pestaña del navegador; entre 360 y 1279 px los enlaces del encabezado están en el menú desplegable.

### 2.2 Enviar la solicitud de acceso (RF-02)

1. Entra a **Aplicar** (`/aplicar`).
2. Llena: nombre completo, correo, WhatsApp, objetivo, experiencia entrenando y disponibilidad. Lesiones y mensaje son opcionales.
3. Lee el aviso de privacidad y envía.
4. Verás la confirmación. La solicitud queda en estado **Nuevo** para el administrador.

**Qué revisar:**

- Enviar vacío: cada campo muestra su error y no se pierde lo escrito.
- Correo mal escrito o WhatsApp con menos de 8 dígitos: error en ese campo.
- Enviar dos veces con el mismo correo: "Ya tienes una solicitud en revisión con este correo."

### 2.3 Iniciar sesión (RF-05)

- **Iniciar sesión** (`/sign-in`): correo y contraseña. Si no la conoces, usa **¿Olvidaste tu contraseña?**
- No hay registro abierto: `/sign-up` dice "El registro es solo por invitación".
- Al entrar, `/app` te lleva al panel de tu rol.

## 3. Cliente

### 3.1 Registrarse con la invitación (RF-04)

1. El administrador aprueba la solicitud y te pasa un enlace `/registro?token=...`.
2. Ábrelo (mejor en incógnito) y crea la cuenta **con el mismo correo de la solicitud**.
3. Verás "¡Registro completo!" y entrarás al panel del cliente.

**Qué revisar:** un enlace inventado o ya usado dice "Invitación no válida"; con otro correo no deja registrarse.

### 3.2 Contratar y ver la suscripción (RF-07, RF-08)

1. En **Inicio** aparece un aviso mientras no tengas suscripción. Entra a **Mi suscripción**.
2. Verás el plan (provisional: 25 USD al mes) y el estado **inactiva**.
3. Pulsa el botón de suscribirte: te lleva a la página de pago de Stripe.
4. Paga con la tarjeta de prueba. Al volver verás "¡Gracias por tu pago!" y la suscripción **activa**, con la fecha de renovación.

**Qué revisar:**

- Volver de Stripe sin pagar: "Pago no completado".
- Sin suscripción puedes **ver** tus planes y completar el perfil, pero no **registrar** (entrenamientos, comidas, check-ins, fotos ni mensajes).
- La cancelación no se hace desde la aplicación: se hace en el panel de Stripe, y la página muestra "Se cancela el ..." o "inactiva".

### 3.3 Completar y editar el perfil (RF-11)

1. La primera vez, la aplicación te pide **completar tu perfil** (`/app/client/onboarding`). Algunos datos vienen de tu solicitud.
2. Llena altura (cm), peso (kg), meta, experiencia (principiante, intermedio o avanzado), disponibilidad y, si quieres, lesiones.
3. Después lo editas en **Mi perfil**.

**Qué revisar:** altura escrita en metros (`1,65`), peso fuera de rango o textos sin letras dan un error claro en el campo.

### 3.4 Ver el plan de entrenamiento (RF-14)

**Mi entrenamiento** muestra el plan que armó tu coach: días en orden y, en cada uno, los ejercicios con series, repeticiones, descanso y notas. Si no hay plan, lo dice.

- **Descargar PDF** baja el plan en un archivo (RF-22).

### 3.5 Registrar un entrenamiento y ver el historial (RF-15, RF-16)

1. En **Mi entrenamiento**, pulsa **Registrar entrenamiento**.
2. Elige el día del plan y la fecha (hoy o hasta 30 días atrás).
3. Por cada ejercicio, anota las series: peso (kg) y repeticiones. Puedes agregar o quitar series.
4. Guarda. El entrenamiento aparece en el **historial** (por defecto, las últimas 4 semanas; puedes cambiar el rango).

**Qué revisar:** una fecha futura, un peso de 1.000 kg o repeticiones con decimales dan error junto a la serie, con un resumen tipo "Hay 2 campos por corregir".

### 3.6 Nutrición: meta y plan alimenticio (RF-19)

**Mi nutrición** muestra la meta diaria que fijó tu nutricionista (calorías, proteína, carbohidratos y grasas) y el plan alimenticio por día y por comida, con las porciones y los totales.

- **Descargar PDF** baja el plan alimenticio (RF-22).
- La meta también aparece en **Inicio**.

### 3.7 Registrar comidas y ver el cumplimiento (RF-20, RF-21)

1. En **Mi nutrición**, entra a las comidas y pulsa **Registrar una comida**.
2. Escribe qué comiste y sus calorías y macros (gramos).
3. Verás los totales del día y el porcentaje de cumplimiento frente a la meta.

**Qué revisar:** valores negativos o con letras dan error; los totales coinciden con la suma de lo registrado ese día.

### 3.8 Enviar el check-in semanal (RF-23, RF-24)

1. **Mis check-ins** → **Enviar check-in**.
2. Llena: peso, cintura, sueño (horas), pasos por día (promedio), adherencia (%), ánimo de 1 a 5 (opcional) y notas.
3. Envíalo. Solo hay **uno por semana**.
4. En el historial ves cada check-in con los comentarios de tu coach y tu nutricionista.

**Fotos:** en cada check-in del historial puedes subir hasta **3 fotos** (frente, lado o espalda), en PNG, JPG o WEBP de hasta 5 MB. Solo las ven tú y tus profesionales. Cada foto tiene **Borrar**.

**Qué revisar:** un segundo check-in en la misma semana se rechaza; una cuarta foto se rechaza; un archivo que no es imagen se rechaza.

### 3.9 Mensajes (RF-26)

1. **Mensajes** muestra tus conversaciones con tu coach y tu nutricionista, con los no leídos.
2. Abre una, escribe y envía. La conversación se actualiza sola cada 5 segundos.
3. Cuando el otro lee tu mensaje, aparece **Visto**.

### 3.10 Citas (RF-28)

**Citas** muestra las citas que te agendó un profesional. Puedes:

- **Confirmar** una cita programada.
- **Cancelar** una programada o confirmada.

Las citas canceladas o completadas ya no cambian.

## 4. Coach

### 4.1 Mis clientes (RF-12)

**Mis clientes** muestra solo tus clientes asignados, con su meta, si completaron el perfil y el estado de su suscripción. En celular salen como tarjetas; en computadora, como tabla.

Al abrir un cliente ves su perfil completo y las tarjetas del coach: plan de entrenamiento (con **PDF** y **Crear plan**), entrenamientos realizados (**Ver historial**) y **Agendar cita**. El coach también ve, sin poder cambiarlo, el plan alimenticio del cliente.

**Qué revisar:** Andrés ve a Laura pero no a Mario. Si pegas la dirección del detalle de Mario estando con Andrés, dice "Acceso denegado".

### 4.2 Armar el plan de entrenamiento (RF-13)

1. En el detalle del cliente, pulsa **Crear plan** (o **Crear plan nuevo** si ya tiene uno).
2. Ponle título y notas. Agrega días (nombre del día) y, en cada día, ejercicios del catálogo con series, repeticiones (por ejemplo `8-12`), descanso, RIR, tempo y notas.
3. Guarda. **El plan nuevo reemplaza al anterior**: el cliente solo tiene un plan activo.

**Qué revisar:** repeticiones con formato inválido y días sin ejercicios dan error; el cliente ve el plan nuevo enseguida en "Mi entrenamiento".

### 4.3 Ver los entrenamientos del cliente (RF-16)

En el detalle del cliente, **Ver historial** (tarjeta de entrenamientos) muestra lo que registró, serie por serie, con filtro de fechas.

### 4.4 Revisar y comentar check-ins (RF-24, RF-25)

1. **Check-ins por revisar** lista los pendientes de tus clientes.
2. Abre uno: ves los datos y las fotos.
3. Escribe **Tu comentario** y pulsa **Comentar**. El check-in pasa a revisado y el cliente ve el comentario.

### 4.5 Mensajes y citas (RF-26, RF-27, RF-28)

- **Mensajes**: igual que el cliente, pero con cada uno de tus clientes.
- **Agendar cita**: en el detalle del cliente elige fecha y hora (futura), duración en minutos, tipo (entrenamiento, nutrición o seguimiento) y notas.
- En **Citas** puedes **cancelar** y, cuando ya pasó la hora de una cita confirmada, marcarla **completada**.

**Qué revisar:** no deja agendar en el pasado; no deja completar una cita antes de su hora; el cliente ve la cita nueva en su página de citas.

## 5. Nutricionista

Tiene **Mis clientes**, **Check-ins por revisar**, **Mensajes** y **Citas**, igual que el coach (secciones 4.1, 4.4 y 4.5). Lo propio de su rol, desde el detalle del cliente:

### 5.1 Definir la meta de macros (RF-17)

1. En la tarjeta de la meta, pulsa **Definir meta** (o **Cambiar meta**).
2. Escribe calorías por día (kcal, sin decimales), proteína, carbohidratos y grasas (g).
3. Si las calorías no cuadran con los macros, aparece un aviso ("Ojo: los macros suman unas ... kcal"). No bloquea: puedes guardar igual.

### 5.2 Armar el plan alimenticio (RF-18)

1. En la tarjeta del plan alimenticio, pulsa **Crear plan** (o **Crear plan nuevo**).
2. Ponle título y notas. Agrega días y, en cada día, comidas (desayuno, almuerzo, etc.) con alimentos del catálogo y su cantidad en porciones.
3. Guarda. Igual que en entrenamiento, **el nuevo reemplaza al anterior**. Se ven los totales por comida y por día.

### 5.3 Ver las comidas del cliente (RF-21)

**Ver historial** (tarjeta de comidas) muestra lo que registró el cliente por día, con los totales y el cumplimiento frente a la meta.

## 6. Administrador

### 6.1 Solicitudes (RF-03)

1. **Solicitudes** lista las solicitudes, con filtro por estado: nuevo, contactado, aprobado o rechazado.
2. Puedes marcarla como **contactado**, **rechazarla** o **aprobarla**.
3. Al aprobar aparece el **enlace de invitación**: cópialo y envíaselo a la persona (la aplicación no manda correos).
4. Cuando la persona se registra, la solicitud dice "Invitación usada el ...".

**Aviso por correo:** cada solicitud nueva le llega por correo a cada administrador activo, con los datos y el botón **Ver solicitudes**. En desarrollo, sin servidor SMTP configurado, el correo no llega al buzón: la consola de `pnpm dev` muestra un enlace de vista previa (`docs/guia-instalacion.md`).

**Qué revisar:** enviar una solicitud en `/aplicar` y comprobar que llegue el correo con los datos correctos; una solicitud con errores no envía correo.

### 6.2 Profesionales (RF-10)

1. **Profesionales** → crear coach o nutricionista: nombre, correo, teléfono, especialidad, número de licencia y biografía.
2. La aplicación crea su cuenta. Avísale que entre en `/sign-in` con **¿Olvidaste tu contraseña?** para definir su clave.
3. Puedes **desactivar** a un profesional, pero solo si no tiene clientes asignados. El correo y el rol no se editan: si hay un error, se desactiva y se crea otro.

**Qué revisar:** un correo repetido se rechaza; un profesional inactivo no puede entrar ni aparece para asignar.

### 6.3 Clientes y asignaciones (RF-10)

**Clientes y asignaciones** lista a los clientes. A cada uno le asignas **un coach y un nutricionista**. Cambiar de coach quita al anterior: deja de ver al cliente.

## 7. Qué se espera en general (para el QA)

- **Acceso:** sin sesión, todo `/app` lleva a iniciar sesión. Un rol que abre la dirección de otro rol ve "Acceso denegado".
- **Celular:** cada pantalla debe verse sin desplazarse de lado, desde 360 px. En la computadora, prueba también con la ventana angosta.
- **Errores:** cada error dice qué corregir, junto al campo, sin borrar lo escrito.
- **Idioma:** todo en español, con el formato de números de la sección 1.

Si algo falla, anota: la cuenta, la página (la dirección completa), qué hiciste, qué esperabas y qué pasó, con una captura.

### Lista de QA pendiente

- [ ] Recorrer este manual en **Chrome, Edge y Firefox** (RNF-09).
- [ ] Recorrerlo en tu **celular** real.
- [ ] Subir una **foto real** a un check-in con el botón.
- [ ] Revisar los valores del catálogo de alimentos contra la tabla del **INCAP**.
- [ ] Definir el **precio final** del plan.
