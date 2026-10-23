import Link from "next/link";
import { ui } from "@/components/ui";

const sections = [
  {
    title: "Solicitudes de acceso",
    text: "Revisa, aprueba o rechaza a quienes aplicaron.",
    href: "/app/admin/solicitudes",
    action: "Ver solicitudes",
  },
  {
    title: "Profesionales",
    text: "Registra y edita coaches y nutricionistas.",
    href: "/app/admin/profesionales",
    action: "Ver profesionales",
  },
  {
    title: "Clientes y asignaciones",
    text: "Asigna a cada cliente su coach y su nutricionista.",
    href: "/app/admin/clientes",
    action: "Ver clientes",
  },
];

export default function AdminPage() {
  return (
    <>
      <h1 className={ui.h1}>Panel de administración</h1>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {sections.map((section) => (
          <li key={section.href} className={ui.card}>
            <h2 className="font-bold text-primary-700">{section.title}</h2>
            <p className="mt-2 text-neutral-600">{section.text}</p>
            <Link href={section.href} className={`${ui.btnPrimary} mt-4`}>
              {section.action}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
