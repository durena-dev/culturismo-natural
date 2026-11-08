-- CreateEnum
CREATE TYPE "MealType" AS ENUM ('BREAKFAST', 'LUNCH', 'DINNER', 'SNACK');

-- CreateTable
CREATE TABLE "MacroTarget" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_id" UUID NOT NULL,
    "nutritionist_id" UUID NOT NULL,
    "calories" INTEGER NOT NULL,
    "protein_g" DECIMAL(6,1) NOT NULL,
    "carbs_g" DECIMAL(6,1) NOT NULL,
    "fat_g" DECIMAL(6,1) NOT NULL,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MacroTarget_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Food" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "name" TEXT NOT NULL,
    "serving_size" DECIMAL(7,2) NOT NULL,
    "serving_unit" TEXT NOT NULL,
    "calories" DECIMAL(7,1) NOT NULL,
    "protein_g" DECIMAL(6,1) NOT NULL,
    "carbs_g" DECIMAL(6,1) NOT NULL,
    "fat_g" DECIMAL(6,1) NOT NULL,

    CONSTRAINT "Food_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealPlan" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_id" UUID NOT NULL,
    "nutritionist_id" UUID NOT NULL,
    "title" TEXT NOT NULL,
    "notes" TEXT,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MealPlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealPlanDay" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "meal_plan_id" UUID NOT NULL,
    "day_number" SMALLINT NOT NULL,
    "name" TEXT,

    CONSTRAINT "MealPlanDay_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealPlanMeal" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "day_id" UUID NOT NULL,
    "meal_type" "MealType" NOT NULL,
    "position" SMALLINT NOT NULL,
    "notes" TEXT,

    CONSTRAINT "MealPlanMeal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealPlanItem" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "meal_id" UUID NOT NULL,
    "food_id" UUID NOT NULL,
    "quantity" DECIMAL(7,2) NOT NULL,
    "notes" TEXT,

    CONSTRAINT "MealPlanItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MealLog" (
    "id" UUID NOT NULL DEFAULT gen_random_uuid(),
    "client_id" UUID NOT NULL,
    "logged_on" DATE NOT NULL,
    "meal_type" "MealType" NOT NULL,
    "description" TEXT NOT NULL,
    "calories" INTEGER NOT NULL,
    "protein_g" DECIMAL(6,1) NOT NULL,
    "carbs_g" DECIMAL(6,1) NOT NULL,
    "fat_g" DECIMAL(6,1) NOT NULL,
    "created_at" TIMESTAMPTZ(6) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "MealLog_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Food_name_key" ON "Food"("name");

-- CreateIndex
CREATE UNIQUE INDEX "MealPlanDay_meal_plan_id_day_number_key" ON "MealPlanDay"("meal_plan_id", "day_number");

-- CreateIndex
CREATE UNIQUE INDEX "MealPlanMeal_day_id_position_key" ON "MealPlanMeal"("day_id", "position");

-- CreateIndex
CREATE INDEX "MealLog_client_id_logged_on_idx" ON "MealLog"("client_id", "logged_on");

-- AddForeignKey
ALTER TABLE "MacroTarget" ADD CONSTRAINT "MacroTarget_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MacroTarget" ADD CONSTRAINT "MacroTarget_nutritionist_id_fkey" FOREIGN KEY ("nutritionist_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealPlan" ADD CONSTRAINT "MealPlan_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealPlan" ADD CONSTRAINT "MealPlan_nutritionist_id_fkey" FOREIGN KEY ("nutritionist_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealPlanDay" ADD CONSTRAINT "MealPlanDay_meal_plan_id_fkey" FOREIGN KEY ("meal_plan_id") REFERENCES "MealPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealPlanMeal" ADD CONSTRAINT "MealPlanMeal_day_id_fkey" FOREIGN KEY ("day_id") REFERENCES "MealPlanDay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealPlanItem" ADD CONSTRAINT "MealPlanItem_meal_id_fkey" FOREIGN KEY ("meal_id") REFERENCES "MealPlanMeal"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealPlanItem" ADD CONSTRAINT "MealPlanItem_food_id_fkey" FOREIGN KEY ("food_id") REFERENCES "Food"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MealLog" ADD CONSTRAINT "MealLog_client_id_fkey" FOREIGN KEY ("client_id") REFERENCES "Profile"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- ─── Agregado a mano: reglas que Prisma no declara en schema.prisma ───

-- RF-17: una sola meta de macronutrientes vigente por cliente.
CREATE UNIQUE INDEX "MacroTarget_client_active_key" ON "MacroTarget"("client_id")
    WHERE "is_active";

-- RF-18: un solo plan alimenticio vigente por cliente.
CREATE UNIQUE INDEX "MealPlan_client_active_key" ON "MealPlan"("client_id")
    WHERE "is_active";

-- RF-17: calorías positivas y gramos no negativos en la meta.
ALTER TABLE "MacroTarget" ADD CONSTRAINT "MacroTarget_calories_check"
    CHECK ("calories" > 0);
ALTER TABLE "MacroTarget" ADD CONSTRAINT "MacroTarget_macros_check"
    CHECK ("protein_g" >= 0 AND "carbs_g" >= 0 AND "fat_g" >= 0);

-- RF-18: porción de referencia positiva, días de 1 a 7 y cantidad positiva.
ALTER TABLE "Food" ADD CONSTRAINT "Food_serving_size_check"
    CHECK ("serving_size" > 0);
ALTER TABLE "MealPlanDay" ADD CONSTRAINT "MealPlanDay_day_number_check"
    CHECK ("day_number" BETWEEN 1 AND 7);
ALTER TABLE "MealPlanItem" ADD CONSTRAINT "MealPlanItem_quantity_check"
    CHECK ("quantity" > 0);

-- RF-20: valores registrados no negativos.
ALTER TABLE "MealLog" ADD CONSTRAINT "MealLog_values_check"
    CHECK ("calories" >= 0 AND "protein_g" >= 0 AND "carbs_g" >= 0 AND "fat_g" >= 0);
