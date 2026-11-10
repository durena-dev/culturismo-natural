// Clases de Tailwind de los componentes de docs/guia-estilos.md (sección 5).
// Se combinan con className={ui.btnPrimary} o con plantillas `${ui.card} mt-4`.

const button =
  "inline-flex min-h-10 items-center justify-center rounded-lg px-4 py-2 font-semibold " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary-500 " +
  "disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-400";

export const ui = {
  btnPrimary: `${button} bg-primary-600 text-white hover:bg-primary-700`,
  btnSecondary: `${button} bg-primary-50 text-primary-700 hover:bg-primary-100`,
  btnOutline: `${button} border border-primary-600 text-primary-600 hover:bg-primary-50`,
  // Solo un botón de acento por pantalla (llamado a la acción principal).
  btnAccent: `${button} bg-accent-500 text-neutral-900 hover:bg-accent-400`,
  btnDanger: `${button} bg-danger text-white hover:bg-danger-hover`,

  // Títulos de página y de sección: Barlow Condensed en mayúsculas (estilo del rediseño).
  h1: "font-display text-4xl font-extrabold uppercase leading-none tracking-tight text-primary-700 md:text-5xl",
  h2: "font-display text-3xl font-extrabold uppercase leading-none text-primary-700 md:text-4xl",
  h3: "text-xl font-bold text-primary-700 md:text-2xl",

  // Texto de apoyo debajo del título de la página.
  lead: "mt-2 text-neutral-600",

  // Tarjetas del rediseño: blancas sobre el fondo gris de /app, esquinas de 12 px.
  card: "rounded-xl border border-neutral-200 bg-white p-5 shadow-sm md:p-6",
  cardTitle: "text-lg font-bold text-primary-700 md:text-xl",

  // Filtros en forma de píldora (por ejemplo, estados de las solicitudes).
  chip:
    "inline-flex min-h-10 items-center rounded-full bg-primary-50 px-4 font-semibold text-primary-700 hover:bg-primary-100",
  chipActive: "inline-flex min-h-10 items-center rounded-full bg-primary-600 px-4 font-semibold text-white",

  // Cifra destacada (por ejemplo, "Clientes asignados: 12").
  stat: "font-display text-5xl font-extrabold leading-none text-neutral-800",

  label: "mb-1 block font-semibold text-neutral-700",
  input:
    "min-h-10 w-full rounded-lg border border-neutral-400 bg-white px-3 py-2 text-base " +
    "focus:border-primary-500 focus:outline-2 focus:outline-primary-500",
  inputError: "border-2 border-danger",

  alertDanger: "rounded-lg bg-danger-bg p-3 text-danger",
  alertSuccess: "rounded-lg bg-success-bg p-4 text-success",
};
