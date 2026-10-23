"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/api";

// Menú de /app según el rol. Resalta la sección donde está la persona.
// exact: solo se resalta en esa dirección exacta (las "Inicio" de cada panel).
type NavLink = { href: string; label: string; exact?: boolean };

const linksByRole: Record<Role, NavLink[]> = {
  CLIENT: [
    { href: "/app/client", label: "Inicio", exact: true },
    { href: "/app/client/billing", label: "Mi suscripción" },
  ],
  COACH: [{ href: "/app/coach", label: "Mis clientes" }],
  NUTRITIONIST: [{ href: "/app/nutritionist", label: "Mis clientes" }],
  ADMIN: [
    { href: "/app/admin", label: "Inicio", exact: true },
    { href: "/app/admin/solicitudes", label: "Solicitudes" },
    { href: "/app/admin/profesionales", label: "Profesionales" },
    { href: "/app/admin/clientes", label: "Clientes" },
  ],
};

export function AppNav({ role }: { role: Role }) {
  const pathname = usePathname();

  const isActive = (link: NavLink) =>
    link.exact
      ? pathname === link.href
      : pathname === link.href || pathname.startsWith(`${link.href}/`);

  return (
    <nav aria-label="Menú principal" className="overflow-x-auto">
      <ul className="flex gap-1 whitespace-nowrap">
        {linksByRole[role].map((link) => {
          const active = isActive(link);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`inline-flex min-h-10 items-center rounded-lg px-3 ${
                  active
                    ? "bg-primary-600 font-semibold text-white"
                    : "text-primary-100 hover:bg-primary-700 hover:text-white"
                }`}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
