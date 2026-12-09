"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ui } from "@/components/ui";
import { formatSentAt, MESSAGE_MAX, POLL_MS, type ChatMessage, type ConversationPage } from "@/lib/messages";

// Conversación (RF-26). Mientras está abierta, consulta los mensajes cada pocos segundos
// (decisión del 1/12/2026: sin tiempo real). Habla con la API a través de la ruta de Next
// /api/conversations/..., que agrega el token de la sesión: este componente no importa lib/api.

export function Conversation({ otherId, initial }: { otherId: string; initial: ConversationPage }) {
  const [messages, setMessages] = useState<ChatMessage[]>(initial.messages);
  const [hasMore, setHasMore] = useState(initial.hasMore);
  const [canWrite, setCanWrite] = useState(initial.canWrite);
  const [reason, setReason] = useState(initial.reason);
  const [text, setText] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const url = `/api/conversations/${encodeURIComponent(otherId)}/messages`;

  // Trae los últimos mensajes y conserva los más viejos que ya se cargaron con "Ver anteriores".
  const refresh = useCallback(async () => {
    const res = await fetch(url, { cache: "no-store" });
    if (!res.ok) return;
    const page: ConversationPage = await res.json();
    setCanWrite(page.canWrite);
    setReason(page.reason);
    setMessages((current) => {
      const latestIds = new Set(page.messages.map((m) => m.id));
      const older = current.filter((m) => !latestIds.has(m.id) && (page.messages.length === 0 || m.sentAt < page.messages[0].sentAt));
      return [...older, ...page.messages];
    });
  }, [url]);

  useEffect(() => {
    const timer = setInterval(refresh, POLL_MS);
    return () => clearInterval(timer);
  }, [refresh]);

  // Baja al último mensaje cuando llega uno nuevo.
  const lastId = messages.at(-1)?.id;
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "end" });
  }, [lastId]);

  const loadOlder = async () => {
    const first = messages[0];
    if (!first) return;
    const res = await fetch(`${url}?antes=${encodeURIComponent(first.sentAt)}`, { cache: "no-store" });
    if (!res.ok) return;
    const page: ConversationPage = await res.json();
    setHasMore(page.hasMore);
    setMessages((current) => [...page.messages, ...current]);
  };

  const send = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return; // Enter dos veces seguidas no debe enviar el mensaje dos veces
    if (!text.trim()) {
      setError("Escribe el mensaje");
      return;
    }
    setSending(true);
    setError(null);
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: text }),
    });
    setSending(false);
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.fieldErrors?.body?.[0] ?? data.error ?? "No se pudo enviar el mensaje.");
      return;
    }
    setText("");
    await refresh();
  };

  // "Visto" bajo el último mensaje propio que el otro ya abrió.
  const lastMine = [...messages].reverse().find((m) => m.mine);

  return (
    <div className="mt-4 flex flex-col gap-4">
      <div className={`${ui.card} flex max-h-[60vh] min-h-64 flex-col gap-2 overflow-y-auto`} aria-live="polite">
        {hasMore && (
          <button type="button" onClick={loadOlder} className={`${ui.btnSecondary} self-center`}>
            Ver mensajes anteriores
          </button>
        )}
        {messages.length === 0 && <p className="m-auto text-neutral-500">Todavía no hay mensajes. Escribe el primero.</p>}
        {messages.map((message) => (
          <div key={message.id} className={`flex flex-col ${message.mine ? "items-end" : "items-start"}`}>
            <p
              className={`max-w-[85%] whitespace-pre-line rounded-2xl px-4 py-2 [overflow-wrap:anywhere] ${
                message.mine ? "bg-primary-600 text-white" : "bg-neutral-100 text-neutral-800"
              }`}
            >
              {message.body}
            </p>
            <span className="mt-0.5 text-xs text-neutral-500">
              {formatSentAt(message.sentAt)}
              {message === lastMine && message.readAt && " · Visto"}
            </span>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {canWrite ? (
        <form onSubmit={send} noValidate className="grid gap-2">
          <label htmlFor="message" className="sr-only">
            Mensaje
          </label>
          <textarea
            id="message"
            rows={2}
            maxLength={MESSAGE_MAX}
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => {
              // Enter envía; Shift + Enter hace un salto de línea.
              if (event.key === "Enter" && !event.shiftKey) {
                event.preventDefault();
                event.currentTarget.form?.requestSubmit();
              }
            }}
            placeholder="Escribe tu mensaje"
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? "message-error" : undefined}
            className={`${ui.input} ${error ? ui.inputError : ""}`}
          />
          <div className="flex items-center justify-between gap-3">
            <span id="message-error" className="text-sm text-danger">
              {error}
            </span>
            <button type="submit" disabled={sending} className={ui.btnPrimary}>
              {sending ? "Enviando..." : "Enviar"}
            </button>
          </div>
        </form>
      ) : (
        <p role="status" className="rounded-lg bg-warning-bg p-4 text-warning">
          {reason ?? "No puedes escribir en esta conversación."}
        </p>
      )}
    </div>
  );
}
