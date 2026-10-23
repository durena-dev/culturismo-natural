import { ui } from "@/components/ui";
import { MyClients } from "@/components/my-clients";

export default function NutritionistPage() {
  return (
    <>
      <h1 className={ui.h1}>Panel del nutricionista</h1>
      <MyClients basePath="/app/nutritionist" />
    </>
  );
}
