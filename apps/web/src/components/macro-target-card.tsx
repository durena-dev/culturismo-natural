import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { NutritionIcon } from "@/components/icons";
import { MacroCoherenceNote, MacroTargetFigures } from "@/components/macro-target-view";
import { dateFormat } from "@/lib/subscription";
import type { MacroTarget } from "@/lib/macro-target";

// Tarjeta "Meta diaria" del detalle del cliente (RF-17). El nutricionista la puede cambiar
// (editHref); el coach solo la ve. Si la API niega el acceso, no se muestra nada.
export async function MacroTargetCard({ clientId, editHref }: { clientId: string; editHref?: string }) {
  const res = await apiFetch(`/professional/clients/${encodeURIComponent(clientId)}/macro-target`);
  if (!res.ok) return null;
  const target: MacroTarget | null = await res.json();

  return (
    <section className={ui.card}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h2 className={`${ui.cardTitle} flex items-center gap-2`}>
          <NutritionIcon className="size-5 shrink-0" />
          Meta diaria
        </h2>
        {editHref && (
          <Link href={editHref} className={ui.btnPrimary}>
            {target ? "Cambiar meta" : "Definir meta"}
          </Link>
        )}
      </div>
      {target ? (
        <>
          <MacroTargetFigures target={target} />
          <MacroCoherenceNote target={target} />
          <p className="mt-3 text-sm text-neutral-500">
            Definida por {target.nutritionistName} el {dateFormat.format(new Date(target.createdAt))}.
          </p>
        </>
      ) : (
        <p className="mt-3 text-neutral-600">Todavía no tiene una meta de macronutrientes.</p>
      )}
    </section>
  );
}
