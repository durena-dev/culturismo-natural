"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/api";
import {
  BriefcaseIcon,
  CardIcon,
  DumbbellIcon,
  HomeIcon,
  NutritionIcon,
  InboxIcon,
  UserIcon,
  UsersIcon,
} from "@/components/icons";

// Menú de /app según el rol. Resalta la sección donde está la persona.
// exact: solo se resalta en esa dirección exacta (las "Inicio" de cada panel).
// Dos presentaciones (diseño del lienzo):
//  - "sidebar": menú lateral en computadora (desde 768 px).
//  - "bottom": barra fija abajo en el celular, al alcance del pulgar.
type NavLink = {
  href: string;
  label: string;
  short?: string; // texto corto para la barra inferior
  Icon: (props: { className?: string }) => React.ReactNode;
  exact?: boolean;
};

const linksByRole: Record<Role, NavLink[]> = {
  CLIENT: [
    { href: "/app/client", label: "Inicio", Icon: HomeIcon, exact: true },
    { href: "/app/client/entrenamiento", label: "Mi entrenamiento", short: "Entreno", Icon: DumbbellIcon },
    { href: "/app/client/nutricion", label: "Mi nutrición", short: "Nutrición", Icon: NutritionIcon },
    { href: "/app/client/perfil", label: "Mi perfil", short: "Perfil", Icon: UserIcon },
    { href: "/app/client/billing", label: "Mi suscripción", short: "Suscripción", Icon: CardIcon },
  ],
  COACH: [{ href: "/app/coach", label: "Mis clientes", Icon: UsersIcon }],
  NUTRITIONIST: [{ href: "/app/nutritionist", label: "Mis clientes", Icon: UsersIcon }],
  ADMIN: [
    { href: "/app/admin", label: "Inicio", Icon: HomeIcon, exact: true },
    { href: "/app/admin/solicitudes", label: "Solicitudes", Icon: InboxIcon },
    { href: "/app/admin/profesionales", label: "Profesionales", Icon: BriefcaseIcon },
    { href: "/app/admin/clientes", label: "Clientes y asignaciones", short: "Clientes", Icon: UsersIcon },
  ],
};

export function AppNav({ role, variant }: { role: Role; variant: "sidebar" | "bottom" }) {
  const pathname = usePathname();
  const links = linksByRole[role];

  const isActive = (link: NavLink) =>
    link.exact
      ? pathname === link.href
      : pathname === link.href || pathname.startsWith(`${link.href}/`);

  if (variant === "sidebar") {
    return (
      <nav aria-label="Menú principal">
        <ul className="flex flex-col gap-1">
          {links.map((link) => {
            const active = isActive(link);
            return (
              <li key={link.href}>
                <Link
                  href={link.href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-3 rounded-lg px-3 ${
                    active
                      ? "bg-primary-600 font-semibold text-white"
                      : "text-primary-100 hover:bg-primary-800 hover:text-white"
                  }`}
                >
                  <link.Icon className="size-5 shrink-0" />
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }

  // Un solo destino no necesita barra inferior (coach y nutricionista, por ahora).
  if (links.length < 2) return null;

  return (
    <nav
      aria-label="Menú principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${links.length}, minmax(0, 1fr))` }}>
        {links.map((link) => {
          const active = isActive(link);
          return (
            <li key={link.href}>
              <Link
                href={link.href}
                aria-current={active ? "page" : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-xs ${
                  active ? "font-bold text-primary-600" : "font-semibold text-neutral-500"
                }`}
              >
                <link.Icon className="size-[22px]" />
                {link.short ?? link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
