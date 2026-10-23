import Link from "next/link";

// Ruta de la página dentro de la app ("Panel › Mis clientes › Ana Pérez").
// El último elemento es la página actual. "Volver" lleva a la vista de arriba,
// sin importar cómo se llegó (no usa el historial del navegador).
// En móvil solo se muestra "← Volver" para ahorrar espacio.
export type Crumb = { label: string; href?: string };

export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const parent = [...items].reverse().find((item) => item.href);

  return (
    <nav aria-label="Ruta" className="mb-4 text-sm">
      {parent?.href && (
        <Link
          href={parent.href}
          className="inline-flex min-h-10 items-center font-semibold text-primary-600 hover:underline sm:hidden"
        >
          ← Volver a {parent.label}
        </Link>
      )}
      <ol className="hidden flex-wrap items-center gap-1 sm:flex">
        {items.map((item, index) => {
          const last = index === items.length - 1;
          return (
            <li key={`${item.label}-${index}`} className="flex items-center gap-1">
              {item.href && !last ? (
                <Link href={item.href} className="text-primary-600 hover:underline">
                  {item.label}
                </Link>
              ) : (
                <span aria-current={last ? "page" : undefined} className="text-neutral-600">
                  {item.label}
                </span>
              )}
              {!last && (
                <span aria-hidden="true" className="text-neutral-400">
                  ›
                </span>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
