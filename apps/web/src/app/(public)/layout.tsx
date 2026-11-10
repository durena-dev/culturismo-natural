import { PublicShell } from "@/components/public-shell";

// Páginas públicas (RF-01, RF-02): no requieren sesión.
// El paréntesis de (public) agrupa las páginas sin agregar nada a la URL.
// La portada (page.tsx) ocupa todo el ancho; las demás páginas usan el layout de (con-margen).
export default function PublicLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <PublicShell>{children}</PublicShell>;
}
