// Ilustraciones originales en SVG (P19): banner de /servicios, galería y novedades de la portada.
// Dibujadas para el proyecto con la paleta de docs/guia-estilos.md (clases fill-/stroke- de Tailwind).
// Son decorativas: quien las usa pone el texto (pie de foto o título) al lado.

type Props = { className?: string };

const frame = { viewBox: "0 0 320 200", "aria-hidden": true as const };

// Banner ancho: barras que suben, línea de progreso naranja, mancuerna y hoja.
export function ServicesBanner({ className }: Props) {
  const bars = [60, 85, 75, 110, 100, 135, 150, 175];
  return (
    <svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" aria-hidden="true" className={className}>
      <rect width="1200" height="300" className="fill-primary-900" />
      <circle cx="1050" cy="40" r="180" className="fill-primary-800" />
      <circle cx="140" cy="320" r="160" className="fill-primary-800" />
      {bars.map((h, i) => (
        <rect key={i} x={560 + i * 70} y={260 - h} width="44" height={h} rx="6" className={i % 2 ? "fill-primary-600" : "fill-primary-700"} />
      ))}
      <polyline
        points="582,190 652,168 722,178 792,140 862,150 932,115 1002,100 1072,72"
        fill="none"
        strokeWidth="6"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-accent-500"
      />
      {[[582, 190], [792, 140], [1072, 72]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="10" strokeWidth="5" className="fill-primary-900 stroke-accent-500" />
      ))}
      <g transform="translate(150 120)">
        <rect x="40" y="52" width="200" height="16" rx="5" className="fill-primary-200" />
        <rect x="18" y="14" width="26" height="92" rx="6" className="fill-primary-100" />
        <rect x="236" y="14" width="26" height="92" rx="6" className="fill-primary-100" />
        <rect x="0" y="32" width="18" height="56" rx="5" className="fill-primary-300" />
        <rect x="262" y="32" width="18" height="56" rx="5" className="fill-primary-300" />
        <path d="M140 52c-26-10-28-46 0-64 28 18 26 54 0 64Z" className="fill-accent-500" />
        <path d="M140 48V2" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-primary-900" />
      </g>
    </svg>
  );
}

function Floor() {
  return <rect x="0" y="170" width="320" height="30" className="fill-primary-100" />;
}

// 1. Fuerza: barra con discos sobre el soporte.
export function StrengthScene({ className }: Props) {
  return (
    <svg {...frame} className={className}>
      <rect width="320" height="200" className="fill-primary-50" />
      <Floor />
      <rect x="70" y="60" width="12" height="110" rx="3" className="fill-primary-700" />
      <rect x="238" y="60" width="12" height="110" rx="3" className="fill-primary-700" />
      <rect x="62" y="96" width="28" height="8" rx="2" className="fill-primary-700" />
      <rect x="230" y="96" width="28" height="8" rx="2" className="fill-primary-700" />
      <rect x="30" y="86" width="260" height="8" rx="4" className="fill-neutral-400" />
      <rect x="40" y="58" width="16" height="64" rx="4" className="fill-accent-500" />
      <rect x="264" y="58" width="16" height="64" rx="4" className="fill-accent-500" />
      <rect x="24" y="68" width="14" height="44" rx="4" className="fill-primary-500" />
      <rect x="282" y="68" width="14" height="44" rx="4" className="fill-primary-500" />
      <rect x="130" y="150" width="60" height="20" rx="4" className="fill-primary-300" />
    </svg>
  );
}

// 2. Plato: proporciones de un plato balanceado y cubiertos.
export function PlateScene({ className }: Props) {
  return (
    <svg {...frame} className={className}>
      <rect width="320" height="200" className="fill-accent-50" />
      <circle cx="160" cy="100" r="76" className="fill-white" />
      <circle cx="160" cy="100" r="76" fill="none" strokeWidth="3" className="stroke-neutral-200" />
      <path d="M160 100V38a62 62 0 0 1 0 124Z" className="fill-primary-300" />
      <path d="M160 100v62a62 62 0 0 1-53.7-93Z" className="fill-accent-300" />
      <path d="M160 100 106.3 69A62 62 0 0 1 160 38Z" className="fill-primary-600" />
      <rect x="54" y="40" width="8" height="120" rx="4" className="fill-neutral-400" />
      <path d="M48 40v30a10 10 0 0 0 20 0V40" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-neutral-400" />
      <path d="M262 40c14 10 14 40 0 52v68" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-neutral-400" />
    </svg>
  );
}

// 3. Check-in: tabla con lista marcada y cinta métrica.
export function CheckInScene({ className }: Props) {
  return (
    <svg {...frame} className={className}>
      <rect width="320" height="200" className="fill-primary-50" />
      <rect x="92" y="24" width="120" height="156" rx="10" className="fill-primary-700" />
      <rect x="102" y="40" width="100" height="132" rx="4" className="fill-white" />
      <rect x="130" y="16" width="44" height="18" rx="6" className="fill-primary-400" />
      {[62, 94, 126].map((y) => (
        <g key={y}>
          <rect x="112" y={y - 10} width="18" height="18" rx="4" className="fill-primary-100" />
          <path d={`M115 ${y} l5 5 8-10`} fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-accent-500" />
          <rect x="138" y={y - 4} width="54" height="7" rx="3" className="fill-neutral-200" />
        </g>
      ))}
      <circle cx="248" cy="138" r="34" className="fill-accent-400" />
      <circle cx="248" cy="138" r="14" className="fill-accent-100" />
      <path d="M248 172h48v14h-48Z" className="fill-accent-400" />
      {[256, 266, 276, 286].map((x) => (
        <path key={x} d={`M${x} 172v6`} strokeWidth="2" className="stroke-accent-800" />
      ))}
    </svg>
  );
}

// 4. Progreso: gráfico que sube.
export function ProgressScene({ className }: Props) {
  return (
    <svg {...frame} className={className}>
      <rect width="320" height="200" className="fill-white" />
      <path d="M50 30v140h240" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-neutral-300" />
      {[70, 110, 150].map((y) => (
        <path key={y} d={`M54 ${y}h232`} strokeWidth="1.5" strokeDasharray="6 6" className="stroke-neutral-200" />
      ))}
      <path d="M60 150 100 136l40 8 40-34 40 6 40-42 26-10v86H60Z" className="fill-primary-100" />
      <polyline
        points="60,150 100,136 140,144 180,110 220,116 260,74 286,64"
        fill="none"
        strokeWidth="5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="stroke-primary-600"
      />
      {[[100, 136], [180, 110], [260, 74]].map(([x, y]) => (
        <circle key={x} cx={x} cy={y} r="7" strokeWidth="4" className="fill-white stroke-accent-500" />
      ))}
    </svg>
  );
}

// 5. Mensajes: conversación con el coach.
export function MessagesScene({ className }: Props) {
  return (
    <svg {...frame} className={className}>
      <rect width="320" height="200" className="fill-primary-50" />
      <path d="M40 40h150a12 12 0 0 1 12 12v44a12 12 0 0 1-12 12H76l-22 18v-18H40a12 12 0 0 1-12-12V52a12 12 0 0 1 12-12Z" className="fill-white" />
      <rect x="44" y="60" width="120" height="8" rx="4" className="fill-neutral-300" />
      <rect x="44" y="78" width="84" height="8" rx="4" className="fill-neutral-300" />
      <path d="M280 96H130a12 12 0 0 0-12 12v40a12 12 0 0 0 12 12h114l22 18v-18h14a12 12 0 0 0 12-12v-40a12 12 0 0 0-12-12Z" className="fill-primary-600" />
      <rect x="134" y="116" width="120" height="8" rx="4" className="fill-primary-200" />
      <rect x="134" y="134" width="70" height="8" rx="4" className="fill-primary-200" />
      <path d="m248 168 6 6 10-12" fill="none" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="stroke-accent-300" />
    </svg>
  );
}

// 6. Citas: calendario con un día marcado.
export function CalendarScene({ className }: Props) {
  const days = Array.from({ length: 15 }, (_, i) => i);
  return (
    <svg {...frame} className={className}>
      <rect width="320" height="200" className="fill-accent-50" />
      <rect x="70" y="28" width="180" height="150" rx="12" className="fill-white" />
      <path d="M70 40a12 12 0 0 1 12-12h156a12 12 0 0 1 12 12v24H70Z" className="fill-primary-600" />
      <rect x="100" y="18" width="10" height="24" rx="5" className="fill-primary-800" />
      <rect x="210" y="18" width="10" height="24" rx="5" className="fill-primary-800" />
      {days.map((i) => {
        const x = 86 + (i % 5) * 32;
        const y = 76 + Math.floor(i / 5) * 32;
        const marked = i === 8;
        return (
          <rect key={i} x={x} y={y} width="24" height="24" rx="6" className={marked ? "fill-accent-500" : "fill-primary-100"} />
        );
      })}
    </svg>
  );
}

// 7. Descanso: luna y estrellas (el sueño también es parte del plan).
export function RestScene({ className }: Props) {
  return (
    <svg {...frame} className={className}>
      <rect width="320" height="200" className="fill-primary-800" />
      <path d="M190 44a62 62 0 1 0 54 86 50 50 0 0 1-54-86Z" className="fill-accent-200" />
      {[[70, 50], [110, 30], [262, 52], [280, 96], [60, 120]].map(([x, y]) => (
        <path key={`${x}-${y}`} d={`M${x} ${y - 7}v14M${x - 7} ${y}h14`} strokeWidth="3" strokeLinecap="round" className="stroke-primary-200" />
      ))}
      <rect x="40" y="160" width="240" height="20" rx="8" className="fill-primary-600" />
      <rect x="54" y="146" width="64" height="18" rx="8" className="fill-primary-300" />
    </svg>
  );
}
