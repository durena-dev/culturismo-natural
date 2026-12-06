// Logo de Culturismo Natural (P19, diseño original): hexágono azul petróleo con una mancuerna
// blanca y una hoja naranja que nace de la barra ("natural"). Colores de docs/guia-estilos.md.
// El mismo dibujo, con los colores escritos, está en app/icon.svg (ícono de la pestaña).

type Props = { className?: string };

export function LogoMark({ className }: Props) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden="true" className={className}>
      <path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z" className="fill-primary-600" />
      <path d="M24 3 42 13.5v21L24 45 6 34.5v-21Z" fill="none" strokeWidth="2" className="stroke-primary-400" />
      {/* Hoja: el crecimiento natural */}
      <path d="M24 25c-7-3-7-12 0-16 7 4 7 13 0 16Z" className="fill-accent-500" />
      <path d="M24 24V13" fill="none" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
      {/* Mancuerna */}
      <rect x="15.5" y="26" width="17" height="3" rx="1" fill="white" />
      <rect x="11.5" y="19" width="4" height="17" rx="1.2" fill="white" />
      <rect x="32.5" y="19" width="4" height="17" rx="1.2" fill="white" />
      <rect x="8" y="22.5" width="3" height="10" rx="1" fill="white" />
      <rect x="37" y="22.5" width="3" height="10" rx="1" fill="white" />
    </svg>
  );
}

// Logo completo: el símbolo y el nombre. El color del nombre lo pone quien lo usa (text-white, etc.).
export function Logo({
  className,
  markClassName = "size-8 shrink-0",
  textClassName = "text-xl min-[400px]:text-2xl md:text-[26px]",
}: Props & { markClassName?: string; textClassName?: string }) {
  return (
    <span className={`flex items-center gap-2 ${className ?? ""}`}>
      <LogoMark className={markClassName} />
      <span className={`font-display font-extrabold uppercase leading-none ${textClassName}`}>
        Culturismo Natural
      </span>
    </span>
  );
}
