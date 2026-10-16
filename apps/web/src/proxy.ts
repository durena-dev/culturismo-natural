import { clerkMiddleware } from "@clerk/nextjs/server";

// Next 16 llama "proxy" a lo que antes era "middleware".
// clerkMiddleware lee la sesión de Clerk en cada solicitud para que auth() funcione
// en páginas y layouts. La protección de /app se hace en src/app/app/layout.tsx.
export default clerkMiddleware();

export const config = {
  matcher: [
    // Todo menos los archivos internos de Next y los estáticos.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    "/(api|trpc)(.*)",
  ],
};
