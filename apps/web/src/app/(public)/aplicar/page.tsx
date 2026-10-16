import { ui } from "@/components/ui";
import { ApplyForm } from "./apply-form";

// RF-02: formulario de solicitud de acceso. Público.
export default function ApplyPage() {
  return (
    <section className="mx-auto max-w-2xl">
      <h1 className={ui.h1}>Aplicar</h1>
      <p className="mt-2 mb-6 text-neutral-600">
        Cuéntanos sobre ti. Los campos con * son obligatorios.
      </p>
      <div className={`${ui.card} p-6`}>
        <ApplyForm />
      </div>
    </section>
  );
}
