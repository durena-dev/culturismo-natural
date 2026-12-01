import { formatNumber } from "@/lib/number";
import { macroCoherence, type MacroTarget } from "@/lib/macro-target";

// Cifras de la meta diaria (RF-17, RF-19). La usan el nutricionista, el coach y el cliente.
// Calorías sin decimales; gramos con el estándar de números (2 decimales).
export function MacroTargetFigures({ target }: { target: MacroTarget }) {
  const items = [
    { label: "Calorías", value: formatNumber(target.calories).replace(/,00$/, ""), unit: "kcal" },
    { label: "Proteína", value: formatNumber(target.proteinG), unit: "g" },
    { label: "Carbohidratos", value: formatNumber(target.carbsG), unit: "g" },
    { label: "Grasas", value: formatNumber(target.fatG), unit: "g" },
  ];
  return (
    <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
      {items.map((item) => (
        <div key={item.label} className="rounded-lg bg-primary-50 p-3">
          <dt className="text-sm text-neutral-600">{item.label}</dt>
          <dd className="font-display text-2xl font-extrabold leading-tight text-primary-700">
            {item.value} <span className="text-base font-semibold">{item.unit}</span>
          </dd>
        </div>
      ))}
    </dl>
  );
}

// Aviso que no bloquea: los macros suman más o menos de lo que dice la meta de calorías.
export function MacroCoherenceNote({ target }: { target: MacroTarget }) {
  const { fromMacros, differs } = macroCoherence(target);
  if (!differs) return null;
  return (
    <p className="mt-3 text-sm text-neutral-600">
      <strong>Ojo:</strong> los macros suman unas {formatNumber(fromMacros).replace(/,00$/, "")} kcal
      (4 por gramo de proteína y de carbohidrato, 9 por gramo de grasa), más de un 10 % distinto de
      la meta de calorías.
    </p>
  );
}
