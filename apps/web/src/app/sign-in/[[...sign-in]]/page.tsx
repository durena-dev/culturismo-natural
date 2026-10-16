import { SignIn } from "@clerk/nextjs";

// RF-05: inicio de sesión con el formulario de Clerk.
export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center p-4">
      <SignIn />
    </main>
  );
}
