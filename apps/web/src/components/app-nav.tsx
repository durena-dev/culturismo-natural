"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Role } from "@/lib/api";
import {
  BriefcaseIcon,
  CalendarIcon,
  CardIcon,
  CheckIcon,
  DumbbellIcon,
  HomeIcon,
  NutritionIcon,
  InboxIcon,
  MessageIcon,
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
  // false: solo en el menú lateral. La barra inferior del celular tiene lugar para 5 enlaces;
  // lo demás se alcanza desde el inicio (P16-2: check-ins del cliente).
  bottom?: false;
};

const linksByRole: Record<Role, NavLink[]> = {
  CLIENT: [
    { href: "/app/client", label: "Inicio", Icon: HomeIcon, exact: true },
    { href: "/app/client/entrenamiento", label: "Mi entrenamiento", short: "Entreno", Icon: DumbbellIcon },
    { href: "/app/client/nutricion", label: "Mi nutrición", short: "Nutrición", Icon: NutritionIcon },
    { href: "/app/client/check-ins", label: "Mis check-ins", Icon: CheckIcon, bottom: false },
    { href: "/app/client/perfil", label: "Mi perfil", short: "Perfil", Icon: UserIcon },
    { href: "/app/mensajes", label: "Mensajes", Icon: MessageIcon },
    { href: "/app/citas", label: "Citas", Icon: CalendarIcon, bottom: false },
    // La suscripción se alcanza en el celular desde la tarjeta del inicio (la barra tiene 5 lugares).
    { href: "/app/client/billing", label: "Mi suscripción", short: "Suscripción", Icon: CardIcon, bottom: false },
  ],
  COACH: [
    { href: "/app/coach", label: "Mis clientes", short: "Clientes", Icon: UsersIcon },
    { href: "/app/coach/check-ins", label: "Check-ins por revisar", short: "Check-ins", Icon: CheckIcon },
    { href: "/app/mensajes", label: "Mensajes", Icon: MessageIcon },
    { href: "/app/citas", label: "Citas", Icon: CalendarIcon },
  ],
  NUTRITIONIST: [
    { href: "/app/nutritionist", label: "Mis clientes", short: "Clientes", Icon: UsersIcon },
    { href: "/app/nutritionist/check-ins", label: "Check-ins por revisar", short: "Check-ins", Icon: CheckIcon },
    { href: "/app/mensajes", label: "Mensajes", Icon: MessageIcon },
    { href: "/app/citas", label: "Citas", Icon: CalendarIcon },
  ],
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

  // Resalta el enlace que mejor coincide con la dirección: el de ruta más larga. Así
  // "/app/coach/check-ins" resalta "Check-ins" y no "Mis clientes" ("/app/coach").
  const matches = (link: NavLink) =>
    link.exact ? pathname === link.href : pathname === link.href || pathname.startsWith(`${link.href}/`);
  const best = links.filter(matches).sort((a, b) => b.href.length - a.href.length)[0];
  const isActive = (link: NavLink) => link === best;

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

  // En la barra inferior solo los enlaces que caben (bottom !== false).
  const bottomLinks = links.filter((link) => link.bottom !== false);
  if (bottomLinks.length < 2) return null;

  return (
    <nav
      aria-label="Menú principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-neutral-200 bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      <ul className="grid" style={{ gridTemplateColumns: `repeat(${bottomLinks.length}, minmax(0, 1fr))` }}>
        {bottomLinks.map((link) => {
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
