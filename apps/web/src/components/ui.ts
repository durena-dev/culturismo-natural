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

  h1: "text-[28px] font-bold text-primary-700 md:text-4xl",
  h2: "text-2xl font-bold text-primary-700 md:text-[28px]",
  h3: "text-xl font-bold text-primary-700 md:text-2xl",

  card: "rounded-lg border border-neutral-200 bg-white p-4 shadow-sm",

  label: "mb-1 block font-semibold text-neutral-700",
  input:
    "min-h-10 w-full rounded-lg border border-neutral-400 bg-white px-3 py-2 text-base " +
    "focus:border-primary-500 focus:outline-2 focus:outline-primary-500",
  inputError: "border-2 border-danger",

  alertDanger: "rounded-lg bg-danger-bg p-3 text-danger",
  alertSuccess: "rounded-lg bg-success-bg p-4 text-success",
};
