"use client";

import { useState } from "react";
import { ui } from "@/components/ui";

// Campo de formulario según docs/guia-estilos.md: etiqueta arriba, error debajo en texto
// (el color no es el único indicador) y contador en los textos largos.
export function FormField({
  name,
  id = name,
  label,
  max,
  hint,
  error,
  defaultValue = "",
  type = "text",
  inputMode,
  sanitize,
  multiline = false,
  required = false,
}: {
  name: string;
  // Único en la página; si hay varios formularios iguales, cada uno necesita el suyo.
  id?: string;
  label: string;
  max: number;
  hint?: string;
  error?: string;
  defaultValue?: string;
  type?: string;
  // Teclado del celular; por ejemplo "decimal" para pesos y medidas.
  inputMode?: React.HTMLAttributes<HTMLInputElement>["inputMode"];
  // Da formato a lo que se escribe (por ejemplo, puntos de miles en el peso) y dice dónde
  // queda el cursor. Es comodidad: la validación real la hace la API.
  // inserted: lo que se acaba de escribir o pegar (InputEvent.data), o null al borrar.
  sanitize?: (value: string, caret: number, inserted?: string | null) => { value: string; caret: number };
  multiline?: boolean;
  required?: boolean;
}) {
  const [length, setLength] = useState(defaultValue.length);
  const errorId = `${id}-error`;
  const hintId = `${id}-hint`;

  const common = {
    id,
    name,
    maxLength: max,
    defaultValue,
    onChange: (
      event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
    ) => {
      const input = event.target;
      if (sanitize) {
        const inserted = (event.nativeEvent as InputEvent).data ?? null;
        const result = sanitize(input.value, input.selectionStart ?? input.value.length, inserted);
        if (result.value !== input.value) {
          input.value = result.value;
          input.setSelectionRange(result.caret, result.caret);
        }
      }
      setLength(input.value.length);
    },
    "aria-invalid": error ? true : undefined,
    "aria-describedby": error ? errorId : hint ? hintId : undefined,
    className: `${ui.input} ${error ? ui.inputError : ""}`,
  };

  return (
    <div>
      <label htmlFor={id} className={ui.label}>
        {label}
        {required ? " *" : " (opcional)"}:
      </label>
      {multiline ? (
        <textarea rows={3} {...common} />
      ) : (
        <input type={type} inputMode={inputMode} {...common} />
      )}
      <div className="mt-1 flex justify-between gap-2 text-sm">
        <span>
          {error ? (
            <span id={errorId} className="text-danger">
              {error}
            </span>
          ) : (
            hint && (
              <span id={hintId} className="text-neutral-500">
                {hint}
              </span>
            )
          )}
        </span>
        {multiline && (
          <span className="shrink-0 text-neutral-500">
            {length}/{max}
          </span>
        )}
      </div>
    </div>
  );
}
