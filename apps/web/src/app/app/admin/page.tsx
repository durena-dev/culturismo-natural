import Link from "next/link";
import { ui } from "@/components/ui";

export default function AdminPage() {
  return (
    <>
      <h1 className={ui.h1}>Panel de administración</h1>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        <li className={ui.card}>
          <h2 className="font-bold text-primary-700">Solicitudes de acceso</h2>
          <p className="mt-2 text-neutral-600">
            Revisa, aprueba o rechaza a quienes aplicaron.
          </p>
          <Link href="/app/admin/solicitudes" className={`${ui.btnPrimary} mt-4`}>
            Ver solicitudes
          </Link>
        </li>
      </ul>
    </>
  );
}
