import Link from "next/link";
import { ui } from "@/components/ui";
import { BriefcaseIcon, InboxIcon, UsersIcon } from "@/components/icons";

const sections = [
  {
    title: "Solicitudes de acceso",
    text: "Revisa, aprueba o rechaza a quienes aplicaron.",
    href: "/app/admin/solicitudes",
    action: "Ver solicitudes",
    Icon: InboxIcon,
  },
  {
    title: "Profesionales",
    text: "Registra y edita coaches y nutricionistas.",
    href: "/app/admin/profesionales",
    action: "Ver profesionales",
    Icon: BriefcaseIcon,
  },
  {
    title: "Clientes y asignaciones",
    text: "Asigna a cada cliente su coach y su nutricionista.",
    href: "/app/admin/clientes",
    action: "Ver clientes",
    Icon: UsersIcon,
  },
];

export default function AdminPage() {
  return (
    <>
      <h1 className={ui.h1}>Panel de administración</h1>
      <p className={ui.lead}>Elige qué quieres gestionar.</p>
      <ul className="mt-6 grid gap-4 md:grid-cols-3">
        {sections.map(({ title, text, href, action, Icon }) => (
          <li key={href} className={`${ui.card} flex flex-col`}>
            <span className="flex size-12 items-center justify-center rounded-full bg-primary-50">
              <Icon className="size-6 text-primary-600" />
            </span>
            <h2 className={`${ui.cardTitle} mt-4`}>{title}</h2>
            <p className="mt-2 flex-1 text-neutral-600">{text}</p>
            <Link href={href} className={`${ui.btnPrimary} mt-5 self-start`}>
              {action}
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
}
