-- Prueba de las restricciones del Módulo D, seguimiento y comunicación (RNF-12).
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

-- Datos base: un cliente y un coach.
INSERT INTO "Profile"(id, clerk_user_id, email, full_name, role) VALUES
  ('00000000-0000-0000-0000-0000000000c1', 'test_c1', 'test.c1@x.com', 'Cliente Prueba', 'CLIENT'),
  ('00000000-0000-0000-0000-0000000000a1', 'test_a1', 'test.a1@x.com', 'Coach Prueba', 'COACH');

DO $test$
BEGIN
  -- ─── WeeklyCheckIn: uno por cliente y semana, la semana empieza en lunes ───
  PERFORM pg_temp.expect_error('Check-in: semana que empieza en martes (3/11/2026)',
    $q$INSERT INTO "WeeklyCheckIn"(client_id, week_start) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-03')$q$);
  PERFORM pg_temp.expect_ok   ('Check-in: semana del lunes 2/11/2026',
    $q$INSERT INTO "WeeklyCheckIn"(id, client_id, week_start, weight_kg, waist_cm, sleep_hours, avg_daily_steps, adherence, mood) VALUES ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000c1', '2026-11-02', 68.4, 74, 7.5, 9500, 90, 4)$q$);
  PERFORM pg_temp.expect_error('Check-in: segundo de la misma semana',
    $q$INSERT INTO "WeeklyCheckIn"(client_id, week_start) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-02')$q$);
  PERFORM pg_temp.expect_error('Check-in: peso 29 kg',
    $q$INSERT INTO "WeeklyCheckIn"(client_id, week_start, weight_kg) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-09', 29)$q$);
  PERFORM pg_temp.expect_error('Check-in: 25 horas de sueño',
    $q$INSERT INTO "WeeklyCheckIn"(client_id, week_start, sleep_hours) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-09', 25)$q$);
  PERFORM pg_temp.expect_error('Check-in: pasos negativos',
    $q$INSERT INTO "WeeklyCheckIn"(client_id, week_start, avg_daily_steps) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-09', -1)$q$);
  PERFORM pg_temp.expect_error('Check-in: adherencia 101 %',
    $q$INSERT INTO "WeeklyCheckIn"(client_id, week_start, adherence) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-09', 101)$q$);
  PERFORM pg_temp.expect_error('Check-in: ánimo 6',
    $q$INSERT INTO "WeeklyCheckIn"(client_id, week_start, mood) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-09', 6)$q$);
  PERFORM pg_temp.expect_error('Check-in: estado que no existe en el enum',
    $q$INSERT INTO "WeeklyCheckIn"(client_id, week_start, status) VALUES ('00000000-0000-0000-0000-0000000000c1', '2026-11-09', 'PENDING')$q$);
  PERFORM pg_temp.expect_ok   ('Check-in: foto de frente',
    $q$INSERT INTO "CheckInPhoto"(check_in_id, storage_key, angle) VALUES ('00000000-0000-0000-0000-0000000000d1', 'checkins/prueba/frente.jpg', 'frente')$q$);
  PERFORM pg_temp.expect_ok   ('Check-in: comentario del coach',
    $q$INSERT INTO "CheckInComment"(check_in_id, author_id, body) VALUES ('00000000-0000-0000-0000-0000000000d1', '00000000-0000-0000-0000-0000000000a1', 'Buen avance esta semana')$q$);

  -- ─── Conversation y Message ───
  PERFORM pg_temp.expect_ok   ('Conversación: cliente y coach',
    $q$INSERT INTO "Conversation"(id, client_id, professional_id) VALUES ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1')$q$);
  PERFORM pg_temp.expect_error('Conversación: la misma pareja dos veces',
    $q$INSERT INTO "Conversation"(client_id, professional_id) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1')$q$);
  PERFORM pg_temp.expect_ok   ('Mensaje: del cliente al coach',
    $q$INSERT INTO "Message"(conversation_id, sender_id, body) VALUES ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000c1', 'Hola, ¿puedo cambiar un ejercicio?')$q$);
  PERFORM pg_temp.expect_error('Mensaje: remitente que no existe (FK)',
    $q$INSERT INTO "Message"(conversation_id, sender_id, body) VALUES ('00000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-000000000999', 'Hola')$q$);

  -- ─── Appointment ───
  PERFORM pg_temp.expect_error('Cita: duración 0 minutos',
    $q$INSERT INTO "Appointment"(client_id, professional_id, starts_at, duration_minutes, type) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', '2026-12-01 10:00-06', 0, 'TRAINING')$q$);
  PERFORM pg_temp.expect_error('Cita: tipo que no existe en el enum',
    $q$INSERT INTO "Appointment"(client_id, professional_id, starts_at, type) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', '2026-12-01 10:00-06', 'YOGA')$q$);
  PERFORM pg_temp.expect_ok   ('Cita: seguimiento de 30 minutos (valores por defecto)',
    $q$INSERT INTO "Appointment"(client_id, professional_id, starts_at, type) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', '2026-12-01 10:00-06', 'FOLLOW_UP')$q$);

  -- ─── Borrado en cascada ───
  DELETE FROM "WeeklyCheckIn" WHERE id = '00000000-0000-0000-0000-0000000000d1';
  PERFORM pg_temp.expect_true('Cascada: al borrar el check-in se borran sus fotos y comentarios',
    $q$SELECT NOT EXISTS (SELECT 1 FROM "CheckInPhoto" WHERE check_in_id = '00000000-0000-0000-0000-0000000000d1')
       AND NOT EXISTS (SELECT 1 FROM "CheckInComment" WHERE check_in_id = '00000000-0000-0000-0000-0000000000d1')$q$);
  DELETE FROM "Conversation" WHERE id = '00000000-0000-0000-0000-0000000000e1';
  PERFORM pg_temp.expect_true('Cascada: al borrar la conversación se borran sus mensajes',
    $q$SELECT NOT EXISTS (SELECT 1 FROM "Message" WHERE conversation_id = '00000000-0000-0000-0000-0000000000e1')$q$);
END
$test$;

ROLLBACK;
