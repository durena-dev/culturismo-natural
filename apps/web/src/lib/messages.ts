// Mensajes (RF-26). Tipos y formatos compartidos.
// Archivo sin dependencias del servidor: lo importan Server Components y la conversación ("use client").

export type ChatMessage = { id: string; body: string; sentAt: string; readAt: string | null; mine: boolean };

export type Participant = { id: string; fullName: string; role: string };

// GET /conversations
export type ConversationRow = {
  other: Participant;
  assigned: boolean;
  unread: number;
  lastMessage: ChatMessage | null;
};

// GET /conversations/:otherId/messages
export type ConversationPage = {
  other: Participant;
  canWrite: boolean;
  reason: string | null;
  hasMore: boolean;
  messages: ChatMessage[];
};

export const MESSAGE_MAX = 2000;
export const POLL_MS = 5000; // decisión del 1/12/2026: sin tiempo real, se consulta cada pocos segundos

export const participantRole: Record<string, string> = {
  CLIENT: "Cliente",
  COACH: "Coach",
  NUTRITIONIST: "Nutricionista",
};

const time = new Intl.DateTimeFormat("es-CR", { hour: "numeric", minute: "2-digit", timeZone: "America/Costa_Rica" });
const dayTime = new Intl.DateTimeFormat("es-CR", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", timeZone: "America/Costa_Rica" });

// Hora en Costa Rica: "1:45 p. m." si es de hoy, "30 nov., 1:45 p. m." si no.
export function formatSentAt(iso: string, now = new Date()) {
  const date = new Date(iso);
  const sameDay =
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Costa_Rica" }).format(date) ===
    new Intl.DateTimeFormat("en-CA", { timeZone: "America/Costa_Rica" }).format(now);
  return sameDay ? time.format(date) : dayTime.format(date);
}
