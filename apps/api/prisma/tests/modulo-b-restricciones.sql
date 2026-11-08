-- Prueba de las restricciones del Módulo B (RNF-12).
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

-- Comprueba una condición después de una operación (por ejemplo, el borrado en cascada).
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

-- Datos base: un cliente, un coach y un ejercicio.
INSERT INTO "Profile"(id, clerk_user_id, email, full_name, role) VALUES
  ('00000000-0000-0000-0000-0000000000c1', 'test_c1', 'test.c1@x.com', 'Cliente Prueba', 'CLIENT'),
  ('00000000-0000-0000-0000-0000000000a1', 'test_a1', 'test.a1@x.com', 'Coach Prueba', 'COACH');
INSERT INTO "Exercise"(id, name) VALUES ('00000000-0000-0000-0000-0000000000e1', 'Sentadilla (prueba)');

DO $test$
BEGIN
  -- ─── ClientProfile ───
  PERFORM pg_temp.expect_error('ClientProfile: altura 99 cm',
    $q$INSERT INTO "ClientProfile"(profile_id, height_cm) VALUES ('00000000-0000-0000-0000-0000000000c1', 99)$q$);
  PERFORM pg_temp.expect_error('ClientProfile: peso 301 kg',
    $q$INSERT INTO "ClientProfile"(profile_id, weight_kg) VALUES ('00000000-0000-0000-0000-0000000000c1', 301)$q$);
  PERFORM pg_temp.expect_ok   ('ClientProfile: altura 175 y peso 72,5',
    $q$INSERT INTO "ClientProfile"(profile_id, height_cm, weight_kg) VALUES ('00000000-0000-0000-0000-0000000000c1', 175, 72.5)$q$);
  PERFORM pg_temp.expect_error('ClientProfile: segundo perfil del mismo cliente (PK)',
    $q$INSERT INTO "ClientProfile"(profile_id) VALUES ('00000000-0000-0000-0000-0000000000c1')$q$);

  -- ─── TrainingPlan: un solo plan activo por cliente ───
  PERFORM pg_temp.expect_ok   ('TrainingPlan: primer plan activo',
    $q$INSERT INTO "TrainingPlan"(id, client_id, coach_id, title) VALUES ('00000000-0000-0000-0000-0000000000f1', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'Hipertrofia')$q$);
  PERFORM pg_temp.expect_error('TrainingPlan: segundo plan activo del mismo cliente',
    $q$INSERT INTO "TrainingPlan"(client_id, coach_id, title) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'Fuerza')$q$);
  PERFORM pg_temp.expect_ok   ('TrainingPlan: plan inactivo (historial) del mismo cliente',
    $q$INSERT INTO "TrainingPlan"(client_id, coach_id, title, is_active) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'Plan anterior', false)$q$);

  -- ─── TrainingDay y TrainingExercise ───
  PERFORM pg_temp.expect_ok   ('TrainingDay: día 1',
    $q$INSERT INTO "TrainingDay"(id, plan_id, position, name) VALUES ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000f1', 1, 'Pierna')$q$);
  PERFORM pg_temp.expect_error('TrainingDay: posición repetida en el mismo plan',
    $q$INSERT INTO "TrainingDay"(plan_id, position, name) VALUES ('00000000-0000-0000-0000-0000000000f1', 1, 'Otro')$q$);
  PERFORM pg_temp.expect_error('TrainingExercise: 0 series',
    $q$INSERT INTO "TrainingExercise"(day_id, exercise_id, position, sets, reps) VALUES ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000e1', 1, 0, '8-10')$q$);
  PERFORM pg_temp.expect_error('TrainingExercise: RIR 11',
    $q$INSERT INTO "TrainingExercise"(day_id, exercise_id, position, sets, reps, rir) VALUES ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000e1', 1, 4, '8-10', 11)$q$);
  PERFORM pg_temp.expect_ok   ('TrainingExercise: 4 series de 8-10, RIR 2',
    $q$INSERT INTO "TrainingExercise"(day_id, exercise_id, position, sets, reps, rir) VALUES ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000e1', 1, 4, '8-10', 2)$q$);

  -- ─── WorkoutLog y WorkoutLogSet ───
  PERFORM pg_temp.expect_ok   ('WorkoutLog: sesión fuera del plan (sin día)',
    $q$INSERT INTO "WorkoutLog"(id, client_id, performed_on) VALUES ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000c1', '2026-11-03')$q$);
  PERFORM pg_temp.expect_error('WorkoutLogSet: serie número 0',
    $q$INSERT INTO "WorkoutLogSet"(workout_log_id, exercise_id, set_number, reps, weight_kg) VALUES ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', 0, 8, 60)$q$);
  PERFORM pg_temp.expect_error('WorkoutLogSet: peso negativo',
    $q$INSERT INTO "WorkoutLogSet"(workout_log_id, exercise_id, set_number, reps, weight_kg) VALUES ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', 1, 8, -5)$q$);
  PERFORM pg_temp.expect_ok   ('WorkoutLogSet: serie 1, 8 reps, 62,5 kg',
    $q$INSERT INTO "WorkoutLogSet"(workout_log_id, exercise_id, set_number, reps, weight_kg) VALUES ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', 1, 8, 62.5)$q$);
  PERFORM pg_temp.expect_error('WorkoutLogSet: misma serie del mismo ejercicio repetida',
    $q$INSERT INTO "WorkoutLogSet"(workout_log_id, exercise_id, set_number, reps, weight_kg) VALUES ('00000000-0000-0000-0000-0000000000b1', '00000000-0000-0000-0000-0000000000e1', 1, 6, 65)$q$);
  PERFORM pg_temp.expect_error('WorkoutLog: cliente que no existe (FK)',
    $q$INSERT INTO "WorkoutLog"(client_id, performed_on) VALUES ('00000000-0000-0000-0000-000000000999', '2026-11-03')$q$);

  -- ─── Borrado en cascada ───
  DELETE FROM "TrainingPlan" WHERE id = '00000000-0000-0000-0000-0000000000f1';
  PERFORM pg_temp.expect_true('Cascada: al borrar el plan se borran sus días y ejercicios',
    $q$SELECT NOT EXISTS (SELECT 1 FROM "TrainingDay" WHERE plan_id = '00000000-0000-0000-0000-0000000000f1')
       AND NOT EXISTS (SELECT 1 FROM "TrainingExercise" WHERE day_id = '00000000-0000-0000-0000-0000000000d1')$q$);
  DELETE FROM "WorkoutLog" WHERE id = '00000000-0000-0000-0000-0000000000b1';
  PERFORM pg_temp.expect_true('Cascada: al borrar la sesión se borran sus series',
    $q$SELECT NOT EXISTS (SELECT 1 FROM "WorkoutLogSet" WHERE workout_log_id = '00000000-0000-0000-0000-0000000000b1')$q$);
END
$test$;

ROLLBACK;
