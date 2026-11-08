-- CreateTable
CREATE TABLE "ClientProfile" (
    "profile_id" UUID NOT NULL,
    "height_cm" DECIMAL(5,1),
    "weight_kg" DECIMAL(5,1),
    "goal" TEXT,
    "experience_level" TEXT,
    "injuries" TEXT,
    "availability" TEXT,
    "onboarding_completed" BOOLEAN NOT NULL DEFAULT false,
    "updated_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClientProfile_pkey" PRIMARY KEY ("profile_id")
);

-- CreateTable
CREATE TABLE "Exercise" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "muscle_group" TEXT,
    "equipment" TEXT,

    CONSTRAINT "Exercise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingPlan" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_id" UUID NOT NULL,
    "coach_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TrainingPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingDay" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "plan_id" UUID NOT NULL,
    "position" SMALLINT NOT NULL,
    "name" TEXT NOT NULL,
    "notes" TEXT,

    CONSTRAINT "TrainingDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrainingExercise" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "day_id" UUID NOT NULL,
    "exercise_id" UUID NOT NULL,
    "position" SMALLINT NOT NULL,
    "sets" SMALLINT NOT NULL,
    "reps" TEXT NOT NULL,
    "rir" SMALLINT,
    "rest_seconds" INTEGER,
    "tempo" TEXT,
    "notes" TEXT,

    CONSTRAINT "TrainingExercise_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkoutLog" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_id" UUID NOT NULL,
    "training_day_id" UUID,
    "performed_on" DATE NOT NULL,
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkoutLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkoutLogSet" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "workout_log_id" UUID NOT NULL,
    "exercise_id" UUID NOT NULL,
    "set_number" SMALLINT NOT NULL,
    "reps" SMALLINT NOT NULL,
    "weight_kg" DECIMAL(6,2) NOT NULL,
    "notes" TEXT,

    CONSTRAINT "WorkoutLogSet_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Exercise_name_key" ON "Exercise"("name");

-- CreateIndex
CREATE UNIQUE INDEX "TrainingDay_plan_id_position_key" ON "TrainingDay"("plan_id", "position");

-- CreateIndex
CREATE UNIQUE INDEX "TrainingExercise_day_id_position_key" ON "TrainingExercise"("day_id", "position");

-- CreateIndex
CREATE INDEX "WorkoutLog_client_id_performed_on_idx" ON "WorkoutLog"("client_id", "performed_on" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "WorkoutLogSet_workout_log_id_exercise_id_set_number_key" ON "WorkoutLogSet"("workout_log_id", "exercise_id", "set_number");

-- AddForeignKey
ALTER TABLE "ClientProfile" ADD CONSTRAINT "ClientProfile_profile_id_fkey" FOREIGN KEY ("profile_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingPlan" ADD CONSTRAINT "TrainingPlan_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingPlan" ADD CONSTRAINT "TrainingPlan_coach_id_fkey" FOREIGN KEY ("coach_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingDay" ADD CONSTRAINT "TrainingDay_plan_id_fkey" FOREIGN KEY ("plan_id") REFERENCES "TrainingPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingExercise" ADD CONSTRAINT "TrainingExercise_day_id_fkey" FOREIGN KEY ("day_id") REFERENCES "TrainingDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TrainingExercise" ADD CONSTRAINT "TrainingExercise_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "Exercise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutLog" ADD CONSTRAINT "WorkoutLog_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutLog" ADD CONSTRAINT "WorkoutLog_training_day_id_fkey" FOREIGN KEY ("training_day_id") REFERENCES "TrainingDay"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutLogSet" ADD CONSTRAINT "WorkoutLogSet_workout_log_id_fkey" FOREIGN KEY ("workout_log_id") REFERENCES "WorkoutLog"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkoutLogSet" ADD CONSTRAINT "WorkoutLogSet_exercise_id_fkey" FOREIGN KEY ("exercise_id") REFERENCES "Exercise"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ─── Agregado a mano: reglas que Prisma no declara en schema.prisma ───

-- RF-13: un solo plan de entrenamiento activo por cliente.
-- La API desactiva el plan anterior en la misma transacción en que crea el nuevo.
CREATE UNIQUE INDEX "TrainingPlan_client_active_key" ON "TrainingPlan"("client_id")
    WHERE "is_active";

-- RF-11: rangos del perfil (propuestos en modelo-datos.md). NULL se permite: el dato es opcional.
ALTER TABLE "ClientProfile" ADD CONSTRAINT "ClientProfile_height_cm_check"
    CHECK ("height_cm" BETWEEN 100 AND 250);
ALTER TABLE "ClientProfile" ADD CONSTRAINT "ClientProfile_weight_kg_check"
    CHECK ("weight_kg" BETWEEN 30 AND 300);

-- RF-13: series positivas y RIR (repeticiones en reserva) entre 0 y 10.
ALTER TABLE "TrainingExercise" ADD CONSTRAINT "TrainingExercise_sets_check"
    CHECK ("sets" > 0);
ALTER TABLE "TrainingExercise" ADD CONSTRAINT "TrainingExercise_rir_check"
    CHECK ("rir" BETWEEN 0 AND 10);

-- RF-15: número de serie positivo; repeticiones y peso no negativos.
ALTER TABLE "WorkoutLogSet" ADD CONSTRAINT "WorkoutLogSet_set_number_check"
    CHECK ("set_number" > 0);
ALTER TABLE "WorkoutLogSet" ADD CONSTRAINT "WorkoutLogSet_reps_check"
    CHECK ("reps" >= 0);
ALTER TABLE "WorkoutLogSet" ADD CONSTRAINT "WorkoutLogSet_weight_kg_check"
    CHECK ("weight_kg" >= 0);
