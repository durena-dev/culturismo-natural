# Modelo de datos: Culturismo Natural

> **ESTADO: APROBADO COMO BASE DE TRABAJO (15/10/2026).** Este modelo se diseñó a partir de los requerimientos (`@docs/requerimientos.md`) y el equipo resolvió sus 9 decisiones de diseño (ver sección 9). Es la fuente de verdad del esquema y debe mantenerse sincronizado con `apps/api/prisma/schema.prisma`. Los cambios posteriores se hacen con una migración y actualizando este archivo en el mismo cambio.
> Lo que sigue marcado como "propuesta" (algunos valores de enumeraciones, rangos de validación y convenciones de nombres) no fue discutido en detalle y se puede ajustar durante el desarrollo.

**Base de datos:** PostgreSQL (16 en Docker), accedida con Prisma 6. **27 tablas** en 4 módulos (A, B, C, D) más una zona central de usuarios. **Las 27 tablas existen en la base real** (8/11/2026), creadas con cuatro migraciones, una por módulo: `init_modulo_a`, `modulo_b`, `modulo_c` y `modulo_d`. Sus restricciones se prueban con `pnpm db:test`.

## 1. Convenciones

| Aspecto | Decisión |
| --- | --- |
| Nombres de tablas | Inglés, PascalCase, singular: `Lead`, `TrainingPlan`. Coinciden con el repo actual. |
| Nombres de columnas | Inglés, snake_case: `client_id`, `created_at` (en Prisma se mapean a camelCase). |
| Llave primaria | `id` de tipo `uuid` (excepciones indicadas: `ClientProfile`, `ProfessionalProfile` y `StripeEvent`). |
| Llaves 1 a 1 | La llave primaria es a la vez foránea (`ClientProfile.profile_id`). |
| Fechas y horas | `timestamptz`; solo fecha: `date`. |
| Auditoría | `created_at` en todas las tablas que lo indican; `updated_at` en las que se editan (RNF-15). |
| Estados | Tipos `enum` de PostgreSQL (sección 2). |
| Borrado | Planes y metas **no se borran**: se desactivan con `is_active` (conserva historial). |
| Dinero | Enteros en centavos: `price_cents`. |
| Decimales | Siempre 2 decimales: `numeric(p,2)` (migración 5, `decimales_2`, P8). Cómo se escriben y se muestran: `guia-estilos.md`, sección 6.1. |
| Unidades | En el nombre: `height_cm`, `weight_kg`, `protein_g`. |

Los tipos usan nombres de PostgreSQL. Equivalencias con SQL Server: `uuid` = `uniqueidentifier`, `timestamptz` = `datetimeoffset`, `text` = `nvarchar(max)`, `boolean` = `bit`.

## 2. Enumeraciones

| Enum | Valores | Origen |
| --- | --- | --- |
| `Role` | CLIENT, COACH, NUTRITIONIST, ADMIN | Actores del documento (definido). |
| `LeadStatus` | NEW, CONTACTED, APPROVED, REJECTED | Estados "nuevo, contactado, aprobado, rechazado" de RF-03 (definido). |
| `SubscriptionStatus` | ACTIVE, PAST_DUE, CANCELED, INCOMPLETE | Propuesta. RF-08 solo exige "activa" o "inactiva". |
| `MealType` | BREAKFAST, LUNCH, DINNER, SNACK | Desayuno, almuerzo, cena y meriendas de RF-18 (definido). |
| `CheckInStatus` | SUBMITTED, REVIEWED | Estados "enviado" y "revisado" de RF-23 y RF-25 (definido). |
| `AppointmentType` | TRAINING, NUTRITION, FOLLOW_UP | Propuesta. RF-27 solo dice "tipo". |
| `AppointmentStatus` | SCHEDULED, CONFIRMED, CANCELED, COMPLETED | "Programada" de RF-27 y las acciones de RF-28 (definido en esencia). |

## 3. Tablas

Leyenda de **Llave**: PK = llave primaria; FK = llave foránea; UQ = única. **Oblig.** = obligatorio (NOT NULL).

### Módulo A. Acceso y suscripción (RF-01 a RF-10)

#### Lead (solicitud de acceso; RF-02, RF-03, RF-04)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `full_name` | text | Sí | | |
| `email` | text | Sí | | Formato validado en la API. Se guarda en minúsculas y sin espacios. **Índice único filtrado** (`email`) donde `status` es NEW o CONTACTED: no puede haber dos solicitudes abiertas con el mismo correo (decisión 9). |
| `whatsapp` | text | Sí | | |
| `goal` | text | Sí | | Objetivo del visitante. |
| `experience` | text | Sí | | |
| `availability` | text | Sí | | |
| `injuries` | text | No | | |
| `message` | text | No | | |
| `status` | LeadStatus | Sí | | Por defecto NEW. |
| `invite_token` | text | No | UQ | Nulo hasta aprobar. Aleatorio. |
| `approved_at` | timestamptz | No | | Nulo hasta aprobar. |
| `redeemed_at` | timestamptz | No | | Nulo hasta usar la invitación; garantiza un solo uso. |
| `created_at` | timestamptz | Sí | | |

#### Profile (usuario; RF-04, RF-05, RF-06)
Una fila por persona con cuenta. La contraseña no se guarda aquí: la maneja Clerk.

| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `clerk_user_id` | text | Sí | UQ | Id de la persona en Clerk. |
| `email` | text | Sí | UQ | |
| `full_name` | text | Sí | | |
| `phone` | text | No | | |
| `role` | Role | Sí | | |
| `is_active` | boolean | Sí | | Por defecto true. |
| `lead_id` | uuid | No | FK → Lead.id, UQ | Solo clientes que vienen de una solicitud. |
| `created_at` | timestamptz | Sí | | |

#### ProfessionalProfile (datos del coach o nutricionista; RF-10)
Relación 1 a 1 con `Profile`, solo para rol COACH o NUTRITIONIST.

| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `profile_id` | uuid | Sí | PK, FK → Profile.id | |
| `specialty` | text | No | | |
| `bio` | text | No | | |
| `license_number` | text | No | | Útil para nutricionistas. |

#### ProfessionalAssignment (asignación cliente–profesional; RF-10, RF-12)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | |
| `professional_id` | uuid | Sí | FK → Profile.id | |
| `professional_role` | Role | Sí | | CHECK: solo COACH o NUTRITIONIST. |
| `assigned_at` | timestamptz | Sí | | |
| `ended_at` | timestamptz | No | | Nulo mientras esté vigente. |

Regla: índice único filtrado sobre (`client_id`, `professional_role`) donde `ended_at` es nulo → un coach y un nutricionista vigentes por cliente.

#### Plan (catálogo de planes de suscripción; RF-07)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `name` | text | Sí | UQ | |
| `description` | text | No | | |
| `price_cents` | integer | Sí | | CHECK > 0. |
| `currency` | text | Sí | | Por defecto 'USD'. |
| `billing_interval` | text | Sí | | Por defecto 'month'. |
| `stripe_price_id` | text | Sí | UQ | Precio creado en Stripe. |
| `is_active` | boolean | Sí | | Por defecto true. |

#### Subscription (suscripción; RF-07, RF-08, RF-09)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | |
| `plan_id` | uuid | Sí | FK → Plan.id | |
| `stripe_customer_id` | text | Sí | | |
| `stripe_subscription_id` | text | Sí | UQ | |
| `status` | SubscriptionStatus | Sí | | |
| `current_period_end` | timestamptz | Sí | | Fecha de renovación que ve el cliente. |
| `cancel_at_period_end` | boolean | Sí | | Por defecto false. |
| `created_at` | timestamptz | Sí | | |
| `updated_at` | timestamptz | Sí | | |

Equivalencia con los estados de Stripe (aplicada en P6): `active` y `trialing` → ACTIVE; `past_due` y `unpaid` → PAST_DUE; `canceled` e `incomplete_expired` → CANCELED; `incomplete` y `paused` → INCOMPLETE. `current_period_end` se toma del ítem de la suscripción (en la API de Stripe 2025+ ya no está en la suscripción). Las filas de `Plan` se cargan desde Stripe con `pnpm dev:plan <price_id>`.

#### StripeEvent (eventos de Stripe procesados; RF-09)
Evita procesar dos veces el mismo evento.

| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | text | Sí | PK | Id del evento en Stripe. |
| `type` | text | Sí | | Por ejemplo, checkout.session.completed. |
| `processed_at` | timestamptz | Sí | | |

### Módulo B. Perfil y entrenamiento (RF-11 a RF-16)

#### ClientProfile (perfil del cliente; RF-11)
Relación 1 a 1 con `Profile`, solo clientes.

| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `profile_id` | uuid | Sí | PK, FK → Profile.id | |
| `height_cm` | numeric(6,2) | No | | CHECK entre 100 y 250 (rango propuesto). |
| `weight_kg` | numeric(6,2) | No | | CHECK entre 30 y 300 (rango propuesto). |
| `goal` | text | No | | |
| `experience_level` | text | No | | |
| `injuries` | text | No | | |
| `availability` | text | No | | |
| `onboarding_completed` | boolean | Sí | | Por defecto false. |
| `updated_at` | timestamptz | Sí | | |

#### Exercise (catálogo de ejercicios)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `name` | text | Sí | UQ | |
| `muscle_group` | text | No | | |
| `equipment` | text | No | | |

#### TrainingPlan (plan de entrenamiento; RF-13, RF-14)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | |
| `coach_id` | uuid | Sí | FK → Profile.id | Quien lo diseñó. |
| `title` | text | Sí | | |
| `notes` | text | No | | |
| `is_active` | boolean | Sí | | Por defecto true. |
| `created_at` | timestamptz | Sí | | |

Regla: índice único filtrado sobre `client_id` donde `is_active` = true. La API desactiva el plan anterior en la misma transacción.

#### TrainingDay (día del plan)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `plan_id` | uuid | Sí | FK → TrainingPlan.id | ON DELETE CASCADE. |
| `position` | smallint | Sí | | Orden del día. UQ (`plan_id`, `position`). |
| `name` | text | Sí | | |
| `notes` | text | No | | |

#### TrainingExercise (ejercicio dentro de un día)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `day_id` | uuid | Sí | FK → TrainingDay.id | ON DELETE CASCADE. |
| `exercise_id` | uuid | Sí | FK → Exercise.id | |
| `position` | smallint | Sí | | UQ (`day_id`, `position`). |
| `sets` | smallint | Sí | | CHECK > 0. |
| `reps` | text | Sí | | Texto para admitir rangos como "8-10". La API valida el formato con Zod: un número, un rango (`8-10`), una serie con guiones (`12-10-8`) o la palabra "fallo" (decisión 7). |
| `rir` | smallint | No | | CHECK entre 0 y 10. Repeticiones en reserva. |
| `rest_seconds` | integer | No | | |
| `tempo` | text | No | | Por ejemplo "3-1-1". |
| `notes` | text | No | | |

#### WorkoutLog (sesión realizada; RF-15, RF-16)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | Índice (`client_id`, `performed_on` desc). |
| `training_day_id` | uuid | No | FK → TrainingDay.id | Nulo si entrenó algo fuera del plan. |
| `performed_on` | date | Sí | | |
| `notes` | text | No | | |
| `created_at` | timestamptz | Sí | | |

#### WorkoutLogSet (cada serie realizada)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `workout_log_id` | uuid | Sí | FK → WorkoutLog.id | ON DELETE CASCADE. |
| `exercise_id` | uuid | Sí | FK → Exercise.id | |
| `set_number` | smallint | Sí | | CHECK > 0. UQ (`workout_log_id`, `exercise_id`, `set_number`). |
| `reps` | smallint | Sí | | CHECK ≥ 0. |
| `weight_kg` | numeric(6,2) | Sí | | CHECK ≥ 0. |
| `notes` | text | No | | |

### Módulo C. Nutrición (RF-17 a RF-22)

#### MacroTarget (meta de macronutrientes; RF-17)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | |
| `nutritionist_id` | uuid | Sí | FK → Profile.id | |
| `calories` | integer | Sí | | CHECK > 0. |
| `protein_g` | numeric(7,2) | Sí | | CHECK ≥ 0. |
| `carbs_g` | numeric(7,2) | Sí | | CHECK ≥ 0. |
| `fat_g` | numeric(7,2) | Sí | | CHECK ≥ 0. |
| `is_active` | boolean | Sí | | Por defecto true. |
| `created_at` | timestamptz | Sí | | |

Regla: índice único filtrado sobre `client_id` donde `is_active` = true.

#### Food (catálogo de alimentos; RF-18)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `name` | text | Sí | UQ | |
| `serving_size` | numeric(7,2) | Sí | | CHECK > 0. Porción de referencia, por ejemplo 100. |
| `serving_unit` | text | Sí | | g, ml, unidad. |
| `calories` | numeric(8,2) | Sí | | Por porción de referencia. |
| `protein_g` | numeric(7,2) | Sí | | |
| `carbs_g` | numeric(7,2) | Sí | | |
| `fat_g` | numeric(7,2) | Sí | | |

#### MealPlan (plan alimenticio; RF-18, RF-19)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | |
| `nutritionist_id` | uuid | Sí | FK → Profile.id | |
| `title` | text | Sí | | |
| `notes` | text | No | | |
| `is_active` | boolean | Sí | | Por defecto true. |
| `created_at` | timestamptz | Sí | | |

Regla: índice único filtrado sobre `client_id` donde `is_active` = true.

#### MealPlanDay (día del plan alimenticio)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `meal_plan_id` | uuid | Sí | FK → MealPlan.id | ON DELETE CASCADE. |
| `day_number` | smallint | Sí | | CHECK entre 1 y 7. UQ (`meal_plan_id`, `day_number`). |
| `name` | text | No | | |

#### MealPlanMeal (comida de un día)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `day_id` | uuid | Sí | FK → MealPlanDay.id | ON DELETE CASCADE. |
| `meal_type` | MealType | Sí | | |
| `position` | smallint | Sí | | UQ (`day_id`, `position`). Sirve para varias meriendas. |
| `notes` | text | No | | |

#### MealPlanItem (alimento y porción dentro de una comida)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `meal_id` | uuid | Sí | FK → MealPlanMeal.id | ON DELETE CASCADE. |
| `food_id` | uuid | Sí | FK → Food.id | |
| `quantity` | numeric(7,2) | Sí | | CHECK > 0. Número de porciones. |
| `notes` | text | No | | |

#### MealLog (comida consumida; RF-20, RF-21)
Guarda los valores estimados directamente, para que el registro no cambie si luego se edita el catálogo.

| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | Índice (`client_id`, `logged_on`). |
| `logged_on` | date | Sí | | |
| `meal_type` | MealType | Sí | | |
| `description` | text | Sí | | |
| `calories` | integer | Sí | | CHECK ≥ 0. |
| `protein_g` | numeric(7,2) | Sí | | CHECK ≥ 0. |
| `carbs_g` | numeric(7,2) | Sí | | CHECK ≥ 0. |
| `fat_g` | numeric(7,2) | Sí | | CHECK ≥ 0. |
| `created_at` | timestamptz | Sí | | |

**El cumplimiento (RF-21) no se guarda:** se calcula con una consulta o vista (por ejemplo `DailyMacroSummary`) que suma `MealLog` por día y divide entre la meta vigente de `MacroTarget`. No necesita tabla propia.

### Módulo D. Seguimiento y comunicación (RF-23 a RF-28)

#### WeeklyCheckIn (check-in semanal; RF-23 a RF-25)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | |
| `week_start` | date | Sí | | Lunes de la semana: CHECK `EXTRACT(ISODOW FROM week_start) = 1`. UQ (`client_id`, `week_start`). |
| `weight_kg` | numeric(6,2) | No | | CHECK entre 30 y 300 (rango propuesto). |
| `waist_cm` | numeric(6,2) | No | | CHECK entre 40 y 250 (rango propuesto). |
| `sleep_hours` | numeric(4,2) | No | | CHECK entre 0 y 24. |
| `avg_daily_steps` | integer | No | | **Promedio diario** de pasos de la semana (decisión 8). CHECK entre 0 y 100000 (rango propuesto). |
| `adherence` | smallint | No | | CHECK entre 0 y 100 (definido en RF-23). |
| `mood` | smallint | No | | CHECK entre 1 y 5 (definido en RF-23). |
| `notes` | text | No | | |
| `status` | CheckInStatus | Sí | | Por defecto SUBMITTED. |
| `submitted_at` | timestamptz | Sí | | Por defecto `now()`. |
| `reviewed_at` | timestamptz | No | | Nulo hasta que lo revisa un profesional. |

#### CheckInPhoto (fotos del check-in)
La imagen se guarda en un almacenamiento de archivos; aquí solo queda la referencia.

| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `check_in_id` | uuid | Sí | FK → WeeklyCheckIn.id | ON DELETE CASCADE. |
| `storage_key` | text | Sí | | Ruta o clave del archivo. |
| `angle` | text | No | | Frente, lado o espalda. |
| `created_at` | timestamptz | Sí | | |

#### CheckInComment (comentario del profesional; RF-25)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `check_in_id` | uuid | Sí | FK → WeeklyCheckIn.id | ON DELETE CASCADE. |
| `author_id` | uuid | Sí | FK → Profile.id | |
| `body` | text | Sí | | |
| `created_at` | timestamptz | Sí | | |

#### Conversation (conversación; RF-26)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | |
| `professional_id` | uuid | Sí | FK → Profile.id | UQ (`client_id`, `professional_id`). |
| `created_at` | timestamptz | Sí | | |

#### Message (mensaje; RF-26)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `conversation_id` | uuid | Sí | FK → Conversation.id | ON DELETE CASCADE. Índice (`conversation_id`, `sent_at`). |
| `sender_id` | uuid | Sí | FK → Profile.id | Debe ser uno de los dos participantes (la API lo valida). |
| `body` | text | Sí | | |
| `sent_at` | timestamptz | Sí | | |
| `read_at` | timestamptz | No | | Nulo hasta que el destinatario lo abre: es el indicador de "visto". |

#### Appointment (cita; RF-27, RF-28)
| Campo | Tipo | Oblig. | Llave | Restricciones y notas |
| --- | --- | --- | --- | --- |
| `id` | uuid | Sí | PK | |
| `client_id` | uuid | Sí | FK → Profile.id | Índice (`client_id`, `starts_at`). |
| `professional_id` | uuid | Sí | FK → Profile.id | Índice (`professional_id`, `starts_at`). |
| `starts_at` | timestamptz | Sí | | La API valida que sea futura al crearla (RF-27). |
| `duration_minutes` | smallint | Sí | | Por defecto 30. CHECK > 0. |
| `type` | AppointmentType | Sí | | |
| `status` | AppointmentStatus | Sí | | Por defecto SCHEDULED. |
| `notes` | text | No | | |
| `created_at` | timestamptz | Sí | | |

## 4. Relaciones entre tablas

`Profile` es el centro: casi toda tabla guarda un `client_id`, `professional_id`, `coach_id`, `nutritionist_id`, `sender_id` o `author_id` que apunta a ella.

**Uno a uno (1 a 1):**
- `Profile` – `ClientProfile` (solo clientes) y `Profile` – `ProfessionalProfile` (solo coach y nutricionista). La PK de la tabla hija es a la vez FK.
- `Lead` – `Profile` (opcional): `Profile.lead_id` es único; un cliente viene de una solicitud, y una solicitud canjeada produce un cliente.

**Uno a muchos (1 a N):**
- `Profile` (cliente) → `Subscription`, `TrainingPlan`, `WorkoutLog`, `MacroTarget`, `MealPlan`, `MealLog`, `WeeklyCheckIn`, `Appointment`, `Conversation`.
- `Profile` (profesional) → `TrainingPlan` (como `coach_id`), `MacroTarget` y `MealPlan` (como `nutritionist_id`), `Appointment`, `Conversation`, `CheckInComment` (como `author_id`), `Message` (como `sender_id`).
- `Plan` → `Subscription`.
- `TrainingPlan` → `TrainingDay` → `TrainingExercise` (cascada al borrar).
- `WorkoutLog` → `WorkoutLogSet` (cascada). `TrainingDay` → `WorkoutLog` es opcional (`training_day_id` nulo).
- `MealPlan` → `MealPlanDay` → `MealPlanMeal` → `MealPlanItem` (cascada).
- `WeeklyCheckIn` → `CheckInPhoto` y `CheckInComment` (cascada).
- `Conversation` → `Message` (cascada).

**Muchos a muchos (N a M), resueltos con una tabla intermedia:**
- Cliente ↔ Profesional: `ProfessionalAssignment`. Un profesional atiende a muchos clientes y un cliente puede tener, a lo largo del tiempo, varios profesionales; con el índice filtrado solo hay un coach y un nutricionista **vigentes**.
- `TrainingDay` ↔ `Exercise`: `TrainingExercise` (un ejercicio aparece en muchos días y un día tiene muchos ejercicios; guarda series, repeticiones, RIR, etc.).
- `WorkoutLog` ↔ `Exercise`: `WorkoutLogSet` (guarda cada serie realizada).
- `MealPlanMeal` ↔ `Food`: `MealPlanItem` (guarda la cantidad de porciones).

**Sin relación:** `StripeEvent` (solo guarda ids de eventos ya procesados).

## 5. Diagrama (Mermaid)

Se muestran solo llaves (PK y FK) y los campos de estado más importantes; el detalle completo está en la sección 3.

```mermaid
erDiagram
    Lead |o--o| Profile : "origen de"
    Profile ||--o| ClientProfile : "perfil de cliente"
    Profile ||--o| ProfessionalProfile : "perfil de profesional"
    Profile ||--o{ ProfessionalAssignment : "cliente"
    Profile ||--o{ ProfessionalAssignment : "profesional"

    Plan ||--o{ Subscription : "tiene"
    Profile ||--o{ Subscription : "contrata"

    Profile ||--o{ TrainingPlan : "cliente"
    Profile ||--o{ TrainingPlan : "coach"
    TrainingPlan ||--|{ TrainingDay : "contiene"
    TrainingDay ||--|{ TrainingExercise : "contiene"
    Exercise ||--o{ TrainingExercise : "se usa en"
    Profile ||--o{ WorkoutLog : "registra"
    TrainingDay |o--o{ WorkoutLog : "sigue a"
    WorkoutLog ||--|{ WorkoutLogSet : "contiene"
    Exercise ||--o{ WorkoutLogSet : "se usa en"

    Profile ||--o{ MacroTarget : "cliente"
    Profile ||--o{ MacroTarget : "nutricionista"
    Profile ||--o{ MealPlan : "cliente"
    Profile ||--o{ MealPlan : "nutricionista"
    MealPlan ||--|{ MealPlanDay : "contiene"
    MealPlanDay ||--|{ MealPlanMeal : "contiene"
    MealPlanMeal ||--|{ MealPlanItem : "contiene"
    Food ||--o{ MealPlanItem : "se usa en"
    Profile ||--o{ MealLog : "registra"

    Profile ||--o{ WeeklyCheckIn : "envía"
    WeeklyCheckIn ||--o{ CheckInPhoto : "tiene"
    WeeklyCheckIn ||--o{ CheckInComment : "recibe"
    Profile ||--o{ CheckInComment : "escribe"
    Profile ||--o{ Conversation : "cliente"
    Profile ||--o{ Conversation : "profesional"
    Conversation ||--o{ Message : "contiene"
    Profile ||--o{ Message : "envía"
    Profile ||--o{ Appointment : "cliente"
    Profile ||--o{ Appointment : "profesional"

    Lead {
        uuid id PK
        text invite_token UK
        LeadStatus status
    }
    Profile {
        uuid id PK
        text clerk_user_id UK
        text email UK
        Role role
        uuid lead_id FK
    }
    ProfessionalProfile {
        uuid profile_id PK
    }
    ClientProfile {
        uuid profile_id PK
    }
    ProfessionalAssignment {
        uuid id PK
        uuid client_id FK
        uuid professional_id FK
        Role professional_role
        timestamptz ended_at
    }
    Plan {
        uuid id PK
        text stripe_price_id UK
    }
    Subscription {
        uuid id PK
        uuid client_id FK
        uuid plan_id FK
        text stripe_subscription_id UK
        SubscriptionStatus status
    }
    StripeEvent {
        text id PK
    }
    Exercise {
        uuid id PK
        text name UK
    }
    TrainingPlan {
        uuid id PK
        uuid client_id FK
        uuid coach_id FK
        boolean is_active
    }
    TrainingDay {
        uuid id PK
        uuid plan_id FK
    }
    TrainingExercise {
        uuid id PK
        uuid day_id FK
        uuid exercise_id FK
    }
    WorkoutLog {
        uuid id PK
        uuid client_id FK
        uuid training_day_id FK
    }
    WorkoutLogSet {
        uuid id PK
        uuid workout_log_id FK
        uuid exercise_id FK
    }
    MacroTarget {
        uuid id PK
        uuid client_id FK
        uuid nutritionist_id FK
        boolean is_active
    }
    Food {
        uuid id PK
        text name UK
    }
    MealPlan {
        uuid id PK
        uuid client_id FK
        uuid nutritionist_id FK
        boolean is_active
    }
    MealPlanDay {
        uuid id PK
        uuid meal_plan_id FK
    }
    MealPlanMeal {
        uuid id PK
        uuid day_id FK
        MealType meal_type
    }
    MealPlanItem {
        uuid id PK
        uuid meal_id FK
        uuid food_id FK
    }
    MealLog {
        uuid id PK
        uuid client_id FK
    }
    WeeklyCheckIn {
        uuid id PK
        uuid client_id FK
        date week_start
        CheckInStatus status
    }
    CheckInPhoto {
        uuid id PK
        uuid check_in_id FK
    }
    CheckInComment {
        uuid id PK
        uuid check_in_id FK
        uuid author_id FK
    }
    Conversation {
        uuid id PK
        uuid client_id FK
        uuid professional_id FK
    }
    Message {
        uuid id PK
        uuid conversation_id FK
        uuid sender_id FK
    }
    Appointment {
        uuid id PK
        uuid client_id FK
        uuid professional_id FK
        AppointmentStatus status
    }
```

## 6. Reglas de integridad por requerimiento

| Regla | RF | Dónde se garantiza |
| --- | --- | --- |
| No hay dos solicitudes abiertas con el mismo correo | RF-02 | BD: índice único filtrado en `Lead.email` donde `status` es NEW o CONTACTED. La API normaliza el correo a minúsculas. |
| La invitación se usa una sola vez | RF-04 | BD: `invite_token` UNIQUE. La API lo canjea y llena `redeemed_at` en una transacción. |
| Un coach y un nutricionista vigentes por cliente | RF-10 | BD: índice único filtrado en `ProfessionalAssignment`. |
| Un solo plan de entrenamiento activo por cliente | RF-13 | BD: índice único filtrado en `TrainingPlan`. |
| Una sola meta de macronutrientes vigente por cliente | RF-17 | BD: índice único filtrado en `MacroTarget`. |
| Un solo plan alimenticio vigente por cliente | RF-18 | BD: índice único filtrado en `MealPlan`. |
| Formato de repeticiones del plan | RF-13 | API: validación con Zod (número, rango, serie con guiones o "fallo"). |
| Un check-in por cliente y semana | RF-23 | BD: UNIQUE (`client_id`, `week_start`). |
| La semana del check-in empieza en lunes | RF-23 | BD: CHECK `EXTRACT(ISODOW FROM week_start) = 1`. La API calcula el lunes de la semana. |
| Valores dentro de rango | RF-11, 13, 15, 17, 18, 20, 23, 27 | BD: restricciones CHECK. |
| Un evento de Stripe se procesa una vez | RF-09 | BD: PK de `StripeEvent`. |
| Orden único de días, ejercicios y comidas | RF-13, 18 | BD: UNIQUE sobre la llave del padre y `position`. |
| Cada profesional ve solo a sus clientes | RF-06, 12, 16, 24 | API: consulta que exige una asignación vigente en `ProfessionalAssignment`. |
| La cita se crea con fecha futura | RF-27 | API: validación al crear. |
| Transiciones de estado de cita permitidas | RF-28 | API: valida el estado anterior. |

**Detalle técnico:** Prisma no declara los índices únicos filtrados ni los CHECK en `schema.prisma`. Se agregan a mano en el SQL de la migración, por ejemplo `CREATE UNIQUE INDEX ... WHERE is_active`.

## 7. Datos de catálogo iniciales

- Las enumeraciones (sección 2) son parte del esquema, no son datos.
- `Exercise`: 30 ejercicios aprobados el 9/11/2026, cargados con `pnpm db:seed` (`apps/api/prisma/seed.ts`).
- `Food`: 49 alimentos cargados el 1/12/2026 con el mismo comando. Porción de referencia de 100 g (sólidos) o 100 ml (líquidos), y 1 unidad para el huevo (50 g) y la tortilla de maíz (26 g). Valores de USDA FoodData Central (SR Legacy). La decisión pide la tabla del INCAP primero: la nutricionista puede reemplazar los valores en `seed.ts` y volver a cargar.
- `Plan`: hay un plan provisional (25 USD al mes); **el precio definitivo no está definido**. El usuario `ADMIN` inicial se crea en desarrollo con `pnpm dev:profile`; en producción no está definido.

## 8. Comparación con el repo de referencia

El repo nuevo se crea desde cero; el de un compañero (`VladFenn22/fitness-naturalCR`) es solo referencia de contexto. Comparación por nombre de modelo con su `apps/api/prisma/schema.prisma` (útil para ver qué ya había pensado; no se copia tal cual):

| Situación | Tablas |
| --- | --- |
| Ya existen en el repo | `Lead`, `Profile`, `Subscription`, `ClientProfile`, `TrainingPlan`, `TrainingDay`, `TrainingExercise`, `WeeklyCheckIn` |
| El código de la API las usa, pero faltan en el esquema y en las migraciones | `MacroTarget`, `MealLog`, `Conversation`, `Message`, `Appointment` |
| Nuevas en este diseño | `Plan`, `StripeEvent`, `ProfessionalProfile`, `ProfessionalAssignment`, `Exercise`, `WorkoutLog`, `WorkoutLogSet`, `Food`, `MealPlan`, `MealPlanDay`, `MealPlanMeal`, `MealPlanItem`, `CheckInPhoto`, `CheckInComment` |

El repo de referencia tiene además un modelo `Coach` propio. Este diseño lo reemplaza por `Profile` (rol) + `ProfessionalProfile` + `ProfessionalAssignment`. Como el repo nuevo es independiente, no hay conflicto con el trabajo del compañero.

## 9. Decisiones tomadas (15/10/2026)

Las 9 decisiones de diseño que estaban abiertas fueron resueltas por el equipo. En todos los casos se eligió lo propuesto, salvo en el correo de `Lead`, donde se eligió una de las alternativas.

| # | Decisión | Elegido | Alternativa descartada | Razón principal |
| --- | --- | --- | --- | --- |
| 1 | Usuarios por rol | Una tabla `Profile` con `role`, más `ClientProfile` y `ProfessionalProfile` 1 a 1 | Una tabla por rol | Un solo lugar para identificar a la persona al iniciar sesión (Clerk) y una sola llave foránea hacia "una persona" desde mensajes, citas y comentarios. El costo: la regla "solo un cliente tiene `ClientProfile`" la cuida la API |
| 2 | Profesionales por cliente | Un coach y un nutricionista vigentes, con historial en `ProfessionalAssignment` | Varios sin límite | Coincide con RF-10 y simplifica las consultas. Si hiciera falta más de uno, basta quitar el índice único filtrado |
| 3 | Ejercicios y alimentos | Catálogos `Exercise` y `Food` | Texto libre en cada plan | Sin duplicados, macros calculables e historial por ejercicio. Requiere cargar una lista inicial |
| 4 | Mensajería | Una conversación por pareja cliente–profesional | Un chat grupal por cliente | El indicador de "visto" es un solo campo (`read_at`) y cada tema va con su profesional. El costo: coach y nutricionista no comparten chat |
| 5 | Comentarios del check-in | Tabla `CheckInComment` | Un solo campo de comentario | Coach y nutricionista revisan el mismo check-in (RF-25) y sus comentarios no deben pisarse. El estado pasa a REVISADO cuando comenta el primer profesional |
| 6 | Comidas consumidas | `MealLog` guarda los macros directamente | Calcularlos desde `Food` y cantidad | Es lo que define RF-20 (valores estimados por el cliente) y el historial no cambia si se edita el catálogo. Más adelante se puede agregar un `food_id` opcional |
| 7 | Repeticiones del plan | Texto (`reps`) con validación de formato en la API | `reps_min` y `reps_max` numéricos | Admite rangos, pirámides y "fallo". Es barato migrar a dos columnas si se necesita comparar |
| 8 | Pasos del check-in | **Promedio diario**: la columna se llama `avg_daily_steps` | Total semanal | Es lo que muestran las apps de salud y como se fijan las metas |
| 9 | Correo de `Lead` | **Único mientras la solicitud esté abierta** (NEW o CONTACTED), con correo normalizado a minúsculas | Sin restricción (lo propuesto) o único siempre | Evita duplicados en la lista del administrador y permite que quien fue rechazado vuelva a aplicar |

Lo que sigue pendiente a nivel de datos está en la sección 7 (datos iniciales) y en las preguntas abiertas de `CLAUDE.md`.
