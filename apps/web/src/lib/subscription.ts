import { apiFetch } from "@/lib/api";
import { formatMoney } from "@/lib/number";
import type { SubscriptionStatus } from "@/components/status-pill";

// Respuesta de GET /client/subscription (RF-08).
export type SubscriptionInfo = {
  hasAccess: boolean;
  subscription: {
    status: SubscriptionStatus;
    planName: string;
    currentPeriodEnd: string;
    cancelAtPeriodEnd: boolean;
  } | null;
  plans: {
    id: string;
    name: string;
    description: string | null;
    priceCents: number;
    currency: string;
    billingInterval: string;
  }[];
};

export async function getSubscriptionInfo(): Promise<SubscriptionInfo | null> {
  const res = await apiFetch("/client/subscription");
  return res.ok ? res.json() : null;
}

export const dateFormat = new Intl.DateTimeFormat("es-CR", { dateStyle: "long" });

// Estándar de números (docs/guia-estilos.md, 6.1): "USD 25,00".
export function formatPrice(cents: number, currency: string) {
  return formatMoney(cents, currency);
}

const intervalLabel: Record<string, string> = {
  day: "día",
  week: "semana",
  month: "mes",
  year: "año",
};

export function formatInterval(interval: string) {
  return intervalLabel[interval] ?? interval;
}
