import { SignUp } from "@clerk/nextjs";

// Registro con Clerk. Temporalmente público: en P4 se restringe al canje de invitación (RF-04).
export default function SignUpPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <SignUp />
    </main>
  );
}
