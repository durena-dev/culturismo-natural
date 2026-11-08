-- CreateEnum
CREATE TYPE "CheckInStatus" AS ENUM ('SUBMITTED', 'REVIEWED');

-- CreateEnum
CREATE TYPE "AppointmentType" AS ENUM ('TRAINING', 'NUTRITION', 'FOLLOW_UP');

-- CreateEnum
CREATE TYPE "AppointmentStatus" AS ENUM ('SCHEDULED', 'CONFIRMED', 'CANCELED', 'COMPLETED');

-- CreateTable
CREATE TABLE "WeeklyCheckIn" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_id" UUID NOT NULL,
    "week_start" DATE NOT NULL,
    "weight_kg" DECIMAL(5,1),
    "waist_cm" DECIMAL(5,1),
    "sleep_hours" DECIMAL(3,1),
    "avg_daily_steps" INTEGER,
    "adherence" SMALLINT,
    "mood" SMALLINT,
    "notes" TEXT,
    "status" "CheckInStatus" NOT NULL DEFAULT 'SUBMITTED',
    "submitted_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "reviewed_at" TIMESTAMPTZ(6),

    CONSTRAINT "WeeklyCheckIn_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CheckInPhoto" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "check_in_id" UUID NOT NULL,
    "storage_key" TEXT NOT NULL,
    "angle" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CheckInPhoto_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CheckInComment" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "check_in_id" UUID NOT NULL,
    "author_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CheckInComment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conversation" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_id" UUID NOT NULL,
    "professional_id" UUID NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Message" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "conversation_id" UUID NOT NULL,
    "sender_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "sent_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "read_at" TIMESTAMPTZ(6),

    CONSTRAINT "Message_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Appointment" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_id" UUID NOT NULL,
    "professional_id" UUID NOT NULL,
    "starts_at" TIMESTAMPTZ(6) NOT NULL,
    "duration_minutes" SMALLINT NOT NULL DEFAULT 30,
    "type" "AppointmentType" NOT NULL,
    "status" "AppointmentStatus" NOT NULL DEFAULT 'SCHEDULED',
    "notes" TEXT,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Appointment_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "WeeklyCheckIn_client_id_week_start_key" ON "WeeklyCheckIn"("client_id", "week_start");

-- CreateIndex
CREATE UNIQUE INDEX "Conversation_client_id_professional_id_key" ON "Conversation"("client_id", "professional_id");

-- CreateIndex
CREATE INDEX "Message_conversation_id_sent_at_idx" ON "Message"("conversation_id", "sent_at");

-- CreateIndex
CREATE INDEX "Appointment_client_id_starts_at_idx" ON "Appointment"("client_id", "starts_at");

-- CreateIndex
CREATE INDEX "Appointment_professional_id_starts_at_idx" ON "Appointment"("professional_id", "starts_at");

-- AddForeignKey
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckInPhoto" ADD CONSTRAINT "CheckInPhoto_check_in_id_fkey" FOREIGN KEY ("check_in_id") REFERENCES "WeeklyCheckIn"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckInComment" ADD CONSTRAINT "CheckInComment_check_in_id_fkey" FOREIGN KEY ("check_in_id") REFERENCES "WeeklyCheckIn"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckInComment" ADD CONSTRAINT "CheckInComment_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Conversation" ADD CONSTRAINT "Conversation_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "Conversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Message" ADD CONSTRAINT "Message_sender_id_fkey" FOREIGN KEY ("sender_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ─── Agregado a mano: reglas que Prisma no declara en schema.prisma ───

-- RF-23: la semana del check-in empieza en lunes (ISODOW: lunes = 1, domingo = 7).
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_week_start_monday_check"
    CHECK (EXTRACT(ISODOW FROM "week_start") = 1);

-- RF-23: rangos válidos de las medidas del check-in (propuestos, ver modelo-datos.md).
-- Las columnas son opcionales: un CHECK con NULL no se viola, así que se permiten vacías.
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_weight_kg_check"
    CHECK ("weight_kg" BETWEEN 30 AND 300);
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_waist_cm_check"
    CHECK ("waist_cm" BETWEEN 40 AND 250);
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_sleep_hours_check"
    CHECK ("sleep_hours" BETWEEN 0 AND 24);
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_avg_daily_steps_check"
    CHECK ("avg_daily_steps" BETWEEN 0 AND 100000);
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_adherence_check"
    CHECK ("adherence" BETWEEN 0 AND 100);
ALTER TABLE "WeeklyCheckIn" ADD CONSTRAINT "WeeklyCheckIn_mood_check"
    CHECK ("mood" BETWEEN 1 AND 5);

-- RF-27: la cita dura al menos un minuto.
ALTER TABLE "Appointment" ADD CONSTRAINT "Appointment_duration_minutes_check"
    CHECK ("duration_minutes" > 0);
