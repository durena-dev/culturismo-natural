import { ui } from "@/components/ui";
import { MyClients } from "@/components/my-clients";

export default function CoachPage() {
  return (
    <>
      <h1 className={ui.h1}>Panel del coach</h1>
      <MyClients basePath="/app/coach" />
    </>
  );
}
