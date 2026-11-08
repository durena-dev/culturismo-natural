-- Prueba de las restricciones del Módulo C, nutrición (RNF-12).
-- Todo corre dentro de una transacción que termina en ROLLBACK: no deja datos en la base.
-- Cada caso imprime "OK" si la base se comportó como se espera y "FALLA" si no.
-- Uso, desde la raíz del repo: pnpm db:test

BEGIN;

CREATE FUNCTION pg_temp.expect_ok(label text, stmt text) RETURNS void AS $$
BEGIN
  EXECUTE stmt;
  RAISE NOTICE 'OK     %', label;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'FALLA  % (se rechazó un dato válido: %)', label, SQLERRM;
END $$ LANGUAGE plpgsql;

CREATE FUNCTION pg_temp.expect_error(label text, stmt text) RETURNS void AS $$
BEGIN
  EXECUTE stmt;
  RAISE NOTICE 'FALLA  % (se aceptó un dato inválido)', label;
EXCEPTION
  WHEN unique_violation OR check_violation OR foreign_key_violation
    OR not_null_violation OR invalid_text_representation THEN
    RAISE NOTICE 'OK     % -> rechazado: %', label, SQLERRM;
END $$ LANGUAGE plpgsql;

CREATE FUNCTION pg_temp.expect_true(label text, query text) RETURNS void AS $$
DECLARE result boolean;
BEGIN
  EXECUTE query INTO result;
  IF result THEN
    RAISE NOTICE 'OK     %', label;
  ELSE
    RAISE NOTICE 'FALLA  %', label;
  END IF;
END $$ LANGUAGE plpgsql;

-- Datos base: un cliente y una nutricionista.
INSERT INTO "Profile"(id, clerk_user_id, email, full_name, role) VALUES
  ('00000000-0000-0000-0000-0000000000c1', 'test_c1', 'test.c1@x.com', 'Cliente Prueba', 'CLIENT'),
  ('00000000-0000-0000-0000-0000000000b1', 'test_b1', 'test.b1@x.com', 'Nutri Prueba', 'NUTRITIONIST');

DO $test$
BEGIN
  -- ─── MacroTarget: una sola meta vigente por cliente ───
  PERFORM pg_temp.expect_error('MacroTarget: 0 calorías',
    $q$INSERT INTO "MacroTarget"(client_id, nutritionist_id, calories, protein_g, carbs_g, fat_g) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 0, 150, 250, 60)$q$);
  PERFORM pg_temp.expect_error('MacroTarget: proteína negativa',
    $q$INSERT INTO "MacroTarget"(client_id, nutritionist_id, calories, protein_g, carbs_g, fat_g) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 2300, -1, 250, 60)$q$);
  PERFORM pg_temp.expect_ok   ('MacroTarget: meta vigente de 2300 kcal',
    $q$INSERT INTO "MacroTarget"(client_id, nutritionist_id, calories, protein_g, carbs_g, fat_g) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 2300, 170, 260, 65)$q$);
  PERFORM pg_temp.expect_error('MacroTarget: segunda meta vigente del mismo cliente',
    $q$INSERT INTO "MacroTarget"(client_id, nutritionist_id, calories, protein_g, carbs_g, fat_g) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 2100, 160, 220, 60)$q$);
  PERFORM pg_temp.expect_ok   ('MacroTarget: meta anterior inactiva (historial)',
    $q$INSERT INTO "MacroTarget"(client_id, nutritionist_id, calories, protein_g, carbs_g, fat_g, is_active) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 2500, 160, 300, 70, false)$q$);

  -- ─── Food ───
  PERFORM pg_temp.expect_error('Food: porción de 0',
    $q$INSERT INTO "Food"(name, serving_size, serving_unit, calories, protein_g, carbs_g, fat_g) VALUES ('Arroz (prueba)', 0, 'g', 130, 2.7, 28, 0.3)$q$);
  PERFORM pg_temp.expect_ok   ('Food: arroz, 100 g',
    $q$INSERT INTO "Food"(id, name, serving_size, serving_unit, calories, protein_g, carbs_g, fat_g) VALUES ('00000000-0000-0000-0000-0000000000f0', 'Arroz (prueba)', 100, 'g', 130, 2.7, 28, 0.3)$q$);
  PERFORM pg_temp.expect_error('Food: nombre repetido',
    $q$INSERT INTO "Food"(name, serving_size, serving_unit, calories, protein_g, carbs_g, fat_g) VALUES ('Arroz (prueba)', 50, 'g', 65, 1.3, 14, 0.1)$q$);

  -- ─── MealPlan y su estructura ───
  PERFORM pg_temp.expect_ok   ('MealPlan: plan vigente',
    $q$INSERT INTO "MealPlan"(id, client_id, nutritionist_id, title) VALUES ('00000000-0000-0000-0000-0000000000a5', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 'Definición')$q$);
  PERFORM pg_temp.expect_error('MealPlan: segundo plan vigente del mismo cliente',
    $q$INSERT INTO "MealPlan"(client_id, nutritionist_id, title) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 'Volumen')$q$);
  PERFORM pg_temp.expect_error('MealPlanDay: día 8',
    $q$INSERT INTO "MealPlanDay"(meal_plan_id, day_number) VALUES ('00000000-0000-0000-0000-0000000000a5', 8)$q$);
  PERFORM pg_temp.expect_ok   ('MealPlanDay: día 1',
    $q$INSERT INTO "MealPlanDay"(id, meal_plan_id, day_number, name) VALUES ('00000000-0000-0000-0000-0000000000a6', '00000000-0000-0000-0000-0000000000a5', 1, 'Lunes')$q$);
  PERFORM pg_temp.expect_error('MealPlanDay: día 1 repetido',
    $q$INSERT INTO "MealPlanDay"(meal_plan_id, day_number) VALUES ('00000000-0000-0000-0000-0000000000a5', 1)$q$);
  PERFORM pg_temp.expect_error('MealPlanMeal: tipo de comida que no existe en el enum',
    $q$INSERT INTO "MealPlanMeal"(day_id, meal_type, position) VALUES ('00000000-0000-0000-0000-0000000000a6', 'BRUNCH', 1)$q$);
  PERFORM pg_temp.expect_ok   ('MealPlanMeal: almuerzo',
    $q$INSERT INTO "MealPlanMeal"(id, day_id, meal_type, position) VALUES ('00000000-0000-0000-0000-0000000000a7', '00000000-0000-0000-0000-0000000000a6', 'LUNCH', 1)$q$);
  PERFORM pg_temp.expect_error('MealPlanItem: 0 porciones',
    $q$INSERT INTO "MealPlanItem"(meal_id, food_id, quantity) VALUES ('00000000-0000-0000-0000-0000000000a7', '00000000-0000-0000-0000-0000000000f0', 0)$q$);
  PERFORM pg_temp.expect_ok   ('MealPlanItem: 1,5 porciones de arroz',
    $q$INSERT INTO "MealPlanItem"(meal_id, food_id, quantity) VALUES ('00000000-0000-0000-0000-0000000000a7', '00000000-0000-0000-0000-0000000000f0', 1.5)$q$);
  PERFORM pg_temp.expect_error('Food: no se borra un alimento en uso (RESTRICT)',
    $q$DELETE FROM "Food" WHERE id = '00000000-0000-0000-0000-0000000000f0'$q$);

  -- ─── MealLog ───
  PERFORM pg_temp.expect_error('MealLog: calorías negativas',
    $q$INSERT INTO "MealLog"(client_id, logged_on, meal_type, description, calories, protein_g, carbs_g, fat_g) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-03', 'LUNCH', 'Almuerzo', -10, 30, 60, 15)$q$);
  PERFORM pg_temp.expect_ok   ('MealLog: almuerzo de 900 kcal',
    $q$INSERT INTO "MealLog"(client_id, logged_on, meal_type, description, calories, protein_g, carbs_g, fat_g) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-03', 'LUNCH', 'Arroz, frijoles y pollo', 900, 86, 72, 27)$q$);

  -- ─── Borrado en cascada ───
  DELETE FROM "MealPlan" WHERE id = '00000000-0000-0000-0000-0000000000a5';
  PERFORM pg_temp.expect_true('Cascada: al borrar el plan se borran sus días, comidas y alimentos',
    $q$SELECT NOT EXISTS (SELECT 1 FROM "MealPlanDay" WHERE meal_plan_id = '00000000-0000-0000-0000-0000000000a5')
       AND NOT EXISTS (SELECT 1 FROM "MealPlanMeal" WHERE id = '00000000-0000-0000-0000-0000000000a7')
       AND NOT EXISTS (SELECT 1 FROM "MealPlanItem" WHERE meal_id = '00000000-0000-0000-0000-0000000000a7')$q$);
END
$test$;

ROLLBACK;
