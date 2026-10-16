"use client";

import { useState, useTransition } from "react";
import { ui } from "@/components/ui";
import type { LeadStatus } from "@/components/status-pill";
import { changeLeadStatus } from "./actions";

// Botones según las transiciones permitidas. APPROVED y REJECTED son finales.
export function LeadActions({
  id,
  status,
  inviteToken,
}: {
  id: string;
  status: LeadStatus;
  inviteToken: string | null;
}) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  function run(target: "CONTACTED" | "APPROVED" | "REJECTED", question?: string) {
    if (question && !window.confirm(question)) return;
    startTransition(async () => {
      const result = await changeLeadStatus(id, target);
      setError(result.error);
    });
  }

  const open = status === "NEW" || status === "CONTACTED";

  return (
    <div className="mt-4">
      {open && (
        <div className="flex flex-wrap gap-2">
          {status === "NEW" && (
            <button
              type="button"
              disabled={pending}
              onClick={() => run("CONTACTED")}
              className={ui.btnSecondary}
            >
              Marcar contactado
            </button>
          )}
          <button
            type="button"
            disabled={pending}
            onClick={() => run("APPROVED", "¿Aprobar esta solicitud y generar la invitación?")}
            className={ui.btnPrimary}
          >
            Aprobar
          </button>
          <button
            type="button"
            disabled={pending}
            onClick={() => run("REJECTED", "¿Rechazar esta solicitud? No se puede deshacer.")}
            className={ui.btnDanger}
          >
            Rechazar
          </button>
        </div>
      )}

      {inviteToken && <InviteLink token={inviteToken} />}

      {error && (
        <p role="alert" className={`${ui.alertDanger} mt-3`}>
          <strong>Error:</strong> {error}
        </p>
      )}
    </div>
  );
}

function InviteLink({ token }: { token: string }) {
  const [copied, setCopied] = useState(false);
  const path = `/registro?token=${token}`;

  // window solo existe en el navegador: la URL completa se arma al hacer clic.
  async function copy() {
    await navigator.clipboard.writeText(`${window.location.origin}${path}`);
    setCopied(true);
  }

  return (
    <div className="rounded-lg bg-primary-50 p-3">
      <p className="font-semibold text-primary-700">Enlace de invitación (un solo uso):</p>
      <p className="mt-1 break-all font-mono text-sm">{path}</p>
      <button type="button" onClick={copy} className={`${ui.btnOutline} mt-2`}>
        {copied ? "Copiado" : "Copiar enlace"}
      </button>
    </div>
  );
}
