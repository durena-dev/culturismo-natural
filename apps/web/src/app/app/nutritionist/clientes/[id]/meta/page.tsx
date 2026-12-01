import Link from "next/link";
import { apiFetch } from "@/lib/api";
import { ui } from "@/components/ui";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { formatNumber } from "@/lib/number";
import type { MacroTarget } from "@/lib/macro-target";
import { MetaForm } from "./meta-form";

// RF-17: el nutricionista define la meta diaria de calorías y macros de un cliente suyo.
// La nueva reemplaza a la anterior. La API responde 403 si el cliente no es suyo.
export default async function NutritionistMetaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const clientPath = `/professional/clients/${encodeURIComponent(id)}`;
  const [clientRes, targetRes] = await Promise.all([apiFetch(clientPath), apiFetch(`${clientPath}/macro-target`)]);

  if (!clientRes.ok || !targetRes.ok) {
    return (
      <section>
        <h1 className={ui.h1}>Acceso denegado</h1>
        <p className="mt-2 text-neutral-600">Este cliente no está asignado a ti.</p>
        <Link href="/app/nutritionist" className={`${ui.btnOutline} mt-4`}>
          Volver a mis clientes
        </Link>
      </section>
    );
  }

  const client: { id: string; fullName: string } = await clientRes.json();
  const target: MacroTarget | null = await targetRes.json();
  const clientHref = `/app/nutritionist/clientes/${client.id}`;
  // El formulario parte de la meta vigente para cambiar solo lo necesario.
  const initialValues: Record<string, string> = target
    ? {
        calories: formatNumber(target.calories).replace(/,00$/, ""),
        proteinG: formatNumber(target.proteinG),
        carbsG: formatNumber(target.carbsG),
        fatG: formatNumber(target.fatG),
      }
    : {};

  return (
    <section>
      <Breadcrumbs
        items={[
          { label: "Mis clientes", href: "/app/nutritionist" },
          { label: client.fullName, href: clientHref },
          { label: "Meta diaria" },
        ]}
      />
      <h1 className={ui.h1}>{target ? "Cambiar meta" : "Definir meta"}</h1>
      <p className={ui.lead}>
        Meta diaria de <strong>{client.fullName}</strong>. Al guardar, reemplaza a la anterior.
      </p>
      <div className={`${ui.card} mt-6 max-w-2xl`}>
        <MetaForm clientId={client.id} cancelHref={clientHref} initialValues={initialValues} />
      </div>
    </section>
  );
}
