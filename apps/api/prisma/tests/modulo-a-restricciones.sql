-- Prueba de las restricciones del Módulo A (RNF-12).
-- Todo corre dentro de una transacción que termina en ROLLBACK: no deja datos en la base.
-- Cada caso imprime "OK" si la base se comportó como se espera y "FALLA" si no.
--
-- Uso, desde la raíz del repo: pnpm db:test

BEGIN;

-- El INSERT debe ser aceptado.
CREATE FUNCTION pg_temp.expect_ok(label text, stmt text) RETURNS void AS $$
BEGIN
  EXECUTE stmt;
  RAISE NOTICE 'OK     %', label;
EXCEPTION WHEN OTHERS THEN
  RAISE NOTICE 'FALLA  % (se rechazó un dato válido: %)', label, SQLERRM;
END $$ LANGUAGE plpgsql;

-- El INSERT debe ser rechazado por una restricción.
CREATE FUNCTION pg_temp.expect_error(label text, stmt text) RETURNS void AS $$
BEGIN
  EXECUTE stmt;
  RAISE NOTICE 'FALLA  % (se aceptó un dato inválido)', label;
EXCEPTION
  WHEN unique_violation OR check_violation OR foreign_key_violation
    OR not_null_violation OR invalid_text_representation THEN
    RAISE NOTICE 'OK     % -> rechazado: %', label, SQLERRM;
END $$ LANGUAGE plpgsql;

DO $test$
BEGIN
  -- ─── Lead ───
  PERFORM pg_temp.expect_ok   ('Lead: solicitud NEW de ana@x.com',
    $q$INSERT INTO "Lead"(full_name, email, whatsapp, goal, experience, availability) VALUES ('Ana', 'ana@x.com', '8888', 'Ganar masa', 'Media', 'Tardes')$q$);
  PERFORM pg_temp.expect_error('Lead: segunda solicitud NEW con el mismo correo',
    $q$INSERT INTO "Lead"(full_name, email, whatsapp, goal, experience, availability) VALUES ('Ana', 'ana@x.com', '8888', 'Ganar masa', 'Media', 'Tardes')$q$);
  PERFORM pg_temp.expect_error('Lead: solicitud CONTACTED con el mismo correo',
    $q$INSERT INTO "Lead"(full_name, email, whatsapp, goal, experience, availability, status) VALUES ('Ana', 'ana@x.com', '8888', 'Ganar masa', 'Media', 'Tardes', 'CONTACTED')$q$);
  PERFORM pg_temp.expect_ok   ('Lead: solicitud REJECTED con el mismo correo (cerrada)',
    $q$INSERT INTO "Lead"(full_name, email, whatsapp, goal, experience, availability, status) VALUES ('Ana', 'ana@x.com', '8888', 'Ganar masa', 'Media', 'Tardes', 'REJECTED')$q$);
  PERFORM pg_temp.expect_error('Lead: estado que no existe en el enum',
    $q$INSERT INTO "Lead"(full_name, email, whatsapp, goal, experience, availability, status) VALUES ('Beto', 'beto@x.com', '8888', 'Bajar grasa', 'Baja', 'Mañanas', 'PENDING')$q$);
  PERFORM pg_temp.expect_ok   ('Lead: invite_token nuevo',
    $q$INSERT INTO "Lead"(full_name, email, whatsapp, goal, experience, availability, status, invite_token) VALUES ('Carla', 'carla@x.com', '8888', 'Fuerza', 'Alta', 'Noches', 'APPROVED', 'tok_123')$q$);
  PERFORM pg_temp.expect_error('Lead: invite_token repetido',
    $q$INSERT INTO "Lead"(full_name, email, whatsapp, goal, experience, availability, status, invite_token) VALUES ('Dani', 'dani@x.com', '8888', 'Fuerza', 'Alta', 'Noches', 'APPROVED', 'tok_123')$q$);

  -- ─── Profile ───
  PERFORM pg_temp.expect_ok   ('Profile: cliente c1',
    $q$INSERT INTO "Profile"(id, clerk_user_id, email, full_name, role) VALUES ('00000000-0000-0000-0000-0000000000c1', 'user_c1', 'c1@x.com', 'Cliente Uno', 'CLIENT')$q$);
  PERFORM pg_temp.expect_ok   ('Profile: coach a1',
    $q$INSERT INTO "Profile"(id, clerk_user_id, email, full_name, role) VALUES ('00000000-0000-0000-0000-0000000000a1', 'user_a1', 'a1@x.com', 'Coach Uno', 'COACH')$q$);
  PERFORM pg_temp.expect_ok   ('Profile: coach a2',
    $q$INSERT INTO "Profile"(id, clerk_user_id, email, full_name, role) VALUES ('00000000-0000-0000-0000-0000000000a2', 'user_a2', 'a2@x.com', 'Coach Dos', 'COACH')$q$);
  PERFORM pg_temp.expect_ok   ('Profile: nutricionista b1',
    $q$INSERT INTO "Profile"(id, clerk_user_id, email, full_name, role) VALUES ('00000000-0000-0000-0000-0000000000b1', 'user_b1', 'b1@x.com', 'Nutri Uno', 'NUTRITIONIST')$q$);
  PERFORM pg_temp.expect_error('Profile: correo repetido',
    $q$INSERT INTO "Profile"(clerk_user_id, email, full_name, role) VALUES ('user_zz', 'c1@x.com', 'Otro', 'CLIENT')$q$);
  PERFORM pg_temp.expect_error('Profile: clerk_user_id repetido',
    $q$INSERT INTO "Profile"(clerk_user_id, email, full_name, role) VALUES ('user_c1', 'otro@x.com', 'Otro', 'CLIENT')$q$);
  PERFORM pg_temp.expect_error('Profile: rol que no existe en el enum',
    $q$INSERT INTO "Profile"(clerk_user_id, email, full_name, role) VALUES ('user_yy', 'yy@x.com', 'Otro', 'SUPERADMIN')$q$);

  -- ─── ProfessionalAssignment ───
  PERFORM pg_temp.expect_ok   ('Asignación: coach a1 vigente para c1',
    $q$INSERT INTO "ProfessionalAssignment"(client_id, professional_id, professional_role) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a1', 'COACH')$q$);
  PERFORM pg_temp.expect_error('Asignación: segundo coach vigente para c1',
    $q$INSERT INTO "ProfessionalAssignment"(client_id, professional_id, professional_role) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a2', 'COACH')$q$);
  PERFORM pg_temp.expect_ok   ('Asignación: nutricionista b1 vigente para c1',
    $q$INSERT INTO "ProfessionalAssignment"(client_id, professional_id, professional_role) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000b1', 'NUTRITIONIST')$q$);
  PERFORM pg_temp.expect_ok   ('Asignación: coach a2 ya terminado (historial)',
    $q$INSERT INTO "ProfessionalAssignment"(client_id, professional_id, professional_role, ended_at) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a2', 'COACH', now())$q$);
  PERFORM pg_temp.expect_error('Asignación: professional_role CLIENT',
    $q$INSERT INTO "ProfessionalAssignment"(client_id, professional_id, professional_role) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000a2', 'CLIENT')$q$);
  PERFORM pg_temp.expect_error('Asignación: cliente que no existe (FK)',
    $q$INSERT INTO "ProfessionalAssignment"(client_id, professional_id, professional_role) VALUES ('00000000-0000-0000-0000-000000000999', '00000000-0000-0000-0000-0000000000a1', 'COACH')$q$);

  -- ─── Plan ───
  PERFORM pg_temp.expect_ok   ('Plan: precio 2500 centavos',
    $q$INSERT INTO "Plan"(name, price_cents, stripe_price_id) VALUES ('Mensual', 2500, 'price_test_1')$q$);
  PERFORM pg_temp.expect_error('Plan: precio 0',
    $q$INSERT INTO "Plan"(name, price_cents, stripe_price_id) VALUES ('Gratis', 0, 'price_test_2')$q$);
  PERFORM pg_temp.expect_error('Plan: precio negativo',
    $q$INSERT INTO "Plan"(name, price_cents, stripe_price_id) VALUES ('Negativo', -100, 'price_test_3')$q$);
  PERFORM pg_temp.expect_error('Plan: stripe_price_id repetido',
    $q$INSERT INTO "Plan"(name, price_cents, stripe_price_id) VALUES ('Mensual 2', 3000, 'price_test_1')$q$);

  -- ─── Subscription ───
  PERFORM pg_temp.expect_error('Suscripción: plan que no existe (FK)',
    $q$INSERT INTO "Subscription"(client_id, plan_id, stripe_customer_id, stripe_subscription_id, status, current_period_end) VALUES ('00000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-000000000999', 'cus_1', 'sub_1', 'ACTIVE', now() + interval '30 days')$q$);

  -- ─── StripeEvent ───
  PERFORM pg_temp.expect_ok   ('StripeEvent: evento evt_1',
    $q$INSERT INTO "StripeEvent"(id, type) VALUES ('evt_1', 'checkout.session.completed')$q$);
  PERFORM pg_temp.expect_error('StripeEvent: evt_1 procesado dos veces',
    $q$INSERT INTO "StripeEvent"(id, type) VALUES ('evt_1', 'checkout.session.completed')$q$);
END
$test$;

ROLLBACK;
