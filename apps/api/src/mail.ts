// Envío de correos (P20, por indicación del profesor del 5/12/2026: "que algo tenga envío de correo",
// por ejemplo un aviso de control a los administradores). Usa nodemailer, que es como SmtpClient de .NET.
//
// Configuración (en .env, todas opcionales):
//   SMTP_HOST, SMTP_PORT (587 por defecto; 465 usa TLS directo), SMTP_USER, SMTP_PASS y MAIL_FROM.
// - Con SMTP_HOST, el correo sale por ese servidor (por ejemplo Gmail con una contraseña de aplicación).
// - Sin SMTP_HOST y fuera de producción, se usa una cuenta de prueba de Ethereal (ethereal.email):
//   el correo no llega a nadie, pero la consola de la API muestra un enlace para verlo tal cual.
// - Un correo que falla nunca rompe la operación que lo pidió: solo se anota en la consola.
import nodemailer, { type Transporter } from "nodemailer";
import type { Lead } from "@prisma/client";
import { prisma } from "./db";
import { APP_TIME_ZONE } from "./dates";

type Mailer = { transporter: Transporter; isTest: boolean };

let mailerPromise: Promise<Mailer | null> | null = null;

async function createMailer(): Promise<Mailer | null> {
  const host = process.env.SMTP_HOST;
  if (host) {
    const port = Number(process.env.SMTP_PORT ?? 587);
    const user = process.env.SMTP_USER;
    return {
      transporter: nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: user ? { user, pass: process.env.SMTP_PASS } : undefined,
      }),
      isTest: false,
    };
  }
  if (process.env.NODE_ENV === "production") {
    console.warn("[correo] Falta SMTP_HOST: no se envían correos.");
    return null;
  }
  const account = await nodemailer.createTestAccount();
  console.log(`[correo] Sin SMTP_HOST: se usa la cuenta de prueba de Ethereal ${account.user}.`);
  return {
    transporter: nodemailer.createTransport({
      host: account.smtp.host,
      port: account.smtp.port,
      secure: account.smtp.secure,
      auth: { user: account.user, pass: account.pass },
    }),
    isTest: true,
  };
}

function getMailer() {
  mailerPromise ??= createMailer().catch((error) => {
    console.error("[correo] No se pudo preparar el envío:", error);
    mailerPromise = null; // se reintenta con el próximo correo
    return null;
  });
  return mailerPromise;
}

type Mail = { to: string[]; subject: string; text: string; html: string };

// Envía un correo. Devuelve true si salió; nunca lanza errores.
export async function sendMail(mail: Mail): Promise<boolean> {
  if (mail.to.length === 0) return false;
  const mailer = await getMailer();
  if (!mailer) return false;
  try {
    const info = await mailer.transporter.sendMail({
      from: process.env.MAIL_FROM ?? "Culturismo Natural <no-responder@culturismo-natural.test>",
      ...mail,
    });
    console.log(`[correo] Enviado a ${mail.to.length} destinatario(s): ${mail.subject}`);
    if (mailer.isTest) console.log(`[correo] Vista previa: ${nodemailer.getTestMessageUrl(info)}`);
    return true;
  } catch (error) {
    console.error("[correo] No se pudo enviar:", error);
    return false;
  }
}

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

// Aviso de control a los administradores activos: llegó una solicitud de acceso nueva (RF-02, RF-03).
export async function notifyAdminsNewLead(lead: Lead): Promise<boolean> {
  try {
    const admins = await prisma.profile.findMany({
      where: { role: "ADMIN", isActive: true },
      select: { email: true },
    });
    const webUrl = process.env.WEB_URL ?? "http://localhost:3000";
    const when = lead.createdAt.toLocaleString("es-CR", {
      timeZone: APP_TIME_ZONE,
      dateStyle: "long",
      timeStyle: "short",
    });
    const rows: [string, string][] = [
      ["Nombre", lead.fullName],
      ["Correo", lead.email],
      ["WhatsApp", lead.whatsapp],
      ["Objetivo", lead.goal],
      ["Experiencia", lead.experience],
      ["Disponibilidad", lead.availability],
      ["Lesiones", lead.injuries ?? "—"],
      ["Mensaje", lead.message ?? "—"],
      ["Recibida", when],
    ];
    const link = `${webUrl}/app/admin/solicitudes`;

    return await sendMail({
      to: admins.map((a) => a.email),
      subject: `Nueva solicitud de acceso: ${lead.fullName}`,
      text: [
        "Llegó una solicitud de acceso nueva a Culturismo Natural.",
        "",
        ...rows.map(([label, value]) => `${label}: ${value}`),
        "",
        `Revísala en ${link}`,
      ].join("\n"),
      html: `
        <div style="font-family:Arial,sans-serif;color:#27303B;max-width:560px">
          <h2 style="color:#104E62;margin:0 0 12px">Nueva solicitud de acceso</h2>
          <p>Llegó una solicitud de acceso nueva a Culturismo Natural.</p>
          <table style="border-collapse:collapse;width:100%">
            ${rows
              .map(
                ([label, value]) =>
                  `<tr><td style="padding:6px 8px;border-bottom:1px solid #E3E6EB;font-weight:bold;width:140px">${label}</td>` +
                  `<td style="padding:6px 8px;border-bottom:1px solid #E3E6EB;white-space:pre-line">${escapeHtml(value)}</td></tr>`,
              )
              .join("")}
          </table>
          <p style="margin-top:20px">
            <a href="${link}" style="background:#F2711C;color:#1A2029;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold">Ver solicitudes</a>
          </p>
          <p style="color:#616E7C;font-size:12px;margin-top:24px">Correo automático para los administradores. No respondas a este mensaje.</p>
        </div>`,
    });
  } catch (error) {
    console.error("[correo] No se pudo avisar a los administradores:", error);
    return false;
  }
}
