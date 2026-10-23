"use client";

import { useActionState } from "react";
import { ui } from "@/components/ui";
import { startCheckout, type CheckoutState } from "./actions";

export function SubscribeButton({ planId }: { planId: string }) {
  const [state, formAction, pending] = useActionState(
    startCheckout.bind(null, planId),
    {} as CheckoutState,
  );

  return (
    <form action={formAction} className="mt-4">
      <button type="submit" disabled={pending} className={ui.btnAccent}>
        {pending ? "Abriendo Stripe..." : "Suscribirme"}
      </button>
      {state.error && (
        <p role="alert" className={`${ui.alertDanger} mt-3`}>
          <strong>Error:</strong> {state.error}
        </p>
      )}
    </form>
  );
}
