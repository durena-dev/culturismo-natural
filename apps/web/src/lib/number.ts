// Estándar de números de la app (docs/guia-estilos.md, sección 6.1):
// punto para miles, coma para decimales y siempre 2 decimales: 1234.5 → "1.234,50".
// Sin dependencias del servidor: lo pueden usar páginas y componentes "use client".
//
// Intl con "es-CR" separa los miles con espacio; aquí se cambia ese separador por punto
// (formatToParts devuelve cada pieza del número por separado).

function format(options: Intl.NumberFormatOptions, value: number) {
  return new Intl.NumberFormat("es-CR", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
    ...options,
  })
    .formatToParts(value)
    .map((part) =>
      part.type === "group" ? "." : part.type === "decimal" ? "," : part.value,
    )
    .join("");
}

// 62.5 → "62,50"; 2500 → "2.500,00".
export function formatNumber(value: number) {
  return format({}, value);
}

// Monto en centavos → "USD 1.250,50".
export function formatMoney(cents: number, currency: string) {
  return format({ style: "currency", currency }, cents / 100);
}

// Campo numérico mientras se escribe: pone solo los puntos de miles y deja una sola coma.
// "120052" → "120.052"; "1200,52" → "1.200,52"; "62,.5" → "62,5". No corta decimales: la API
// redondea a 2 al guardar ("62,555" → 62,56) y el formulario muestra el valor guardado.
// Quien escribe nunca teclea los puntos de miles. Por eso, si teclea un punto y todavía no hay
// coma, se toma como coma decimal (los teclados del celular en inglés solo tienen punto).
// caret: posición del cursor; se devuelve la nueva para que no salte al final al editar.
export function formatNumberInput(raw: string, caret: number) {
  let text = raw;
  if (text[caret - 1] === "." && !text.includes(",")) {
    text = `${text.slice(0, caret - 1)},${text.slice(caret)}`;
  }

  // Cuántas cifras y comas hay antes del cursor (los puntos se recalculan).
  const significant = (s: string) => s.replace(/[^\d,]/g, "").length;
  const before = significant(text.slice(0, caret));

  const clean = text.replace(/[^\d,]/g, "");
  const comma = clean.indexOf(",");
  const integer = comma < 0 ? clean : clean.slice(0, comma);
  const decimals = comma < 0 ? "" : clean.slice(comma + 1).replace(/,/g, "");
  const grouped = integer.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const value = comma < 0 ? grouped : `${grouped},${decimals}`;

  // Nuevo cursor: después de la misma cantidad de cifras y comas que antes.
  let position = 0;
  for (let count = 0; position < value.length && count < before; position++) {
    if (value[position] !== ".") count++;
  }
  return { value, caret: position };
}
