-- Migración 5 (P8, 19/11/2026): todas las columnas decimales pasan a 2 decimales
-- (estándar de números, docs/guia-estilos.md 6.1). Se agrega una cifra a la precisión
-- para conservar la misma parte entera: numeric(5,1) -> numeric(6,2).
-- Solo amplía los tipos: no pierde datos y los CHECK de rangos no cambian.

-- AlterTable
ALTER TABLE "ClientProfile" ALTER COLUMN "height_cm" SET DATA TYPE DECIMAL(6,2),
ALTER COLUMN "weight_kg" SET DATA TYPE DECIMAL(6,2);

-- AlterTable
ALTER TABLE "Food" ALTER COLUMN "calories" SET DATA TYPE DECIMAL(8,2),
ALTER COLUMN "protein_g" SET DATA TYPE DECIMAL(7,2),
ALTER COLUMN "carbs_g" SET DATA TYPE DECIMAL(7,2),
ALTER COLUMN "fat_g" SET DATA TYPE DECIMAL(7,2);

-- AlterTable
ALTER TABLE "MacroTarget" ALTER COLUMN "protein_g" SET DATA TYPE DECIMAL(7,2),
ALTER COLUMN "carbs_g" SET DATA TYPE DECIMAL(7,2),
ALTER COLUMN "fat_g" SET DATA TYPE DECIMAL(7,2);

-- AlterTable
ALTER TABLE "MealLog" ALTER COLUMN "protein_g" SET DATA TYPE DECIMAL(7,2),
ALTER COLUMN "carbs_g" SET DATA TYPE DECIMAL(7,2),
ALTER COLUMN "fat_g" SET DATA TYPE DECIMAL(7,2);

-- AlterTable
ALTER TABLE "WeeklyCheckIn" ALTER COLUMN "weight_kg" SET DATA TYPE DECIMAL(6,2),
ALTER COLUMN "waist_cm" SET DATA TYPE DECIMAL(6,2),
ALTER COLUMN "sleep_hours" SET DATA TYPE DECIMAL(4,2);
