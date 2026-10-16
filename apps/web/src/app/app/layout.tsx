import { redirect } from "next/navigation";
import { UserButton } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";

// RF-06 y RNF-01: todo lo que cuelga de /app exige sesión.
// Se revisa en el servidor, antes de mostrar cualquier página privada.
export default async function AppLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const { userId } = await auth();
  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div className="min-h-screen">
      <header className="flex items-center justify-between border-b p-4">
        <span className="font-semibold">Culturismo Natural</span>
        <UserButton />
      </header>
      <main className="p-4">{children}</main>
    </div>
  );
}
