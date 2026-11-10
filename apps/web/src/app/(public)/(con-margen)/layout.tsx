// Páginas públicas de contenido (servicios, aplicar, registro): columna centrada con margen.
// El paréntesis de (con-margen) agrupa las páginas sin agregar nada a la URL.
export default function ConMargenLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <div className="mx-auto w-full max-w-5xl px-4 py-8">{children}</div>;
}
