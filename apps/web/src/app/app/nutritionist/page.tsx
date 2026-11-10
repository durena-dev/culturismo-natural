import { ui } from "@/components/ui";
import { MyClients } from "@/components/my-clients";

export default function NutritionistPage() {
  return (
    <>
      <h1 className={ui.h1}>Mis clientes</h1>
      <p className={ui.lead}>Solo ves a los clientes que tienes asignados.</p>
      <MyClients basePath="/app/nutritionist" />
    </>
  );
}
