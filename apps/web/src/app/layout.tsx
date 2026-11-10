import type { Metadata } from "next";
import { Barlow_Condensed, Geist_Mono, Inter } from "next/font/google";
import { ClerkProvider } from "@clerk/nextjs";
import { esES } from "@clerk/localizations";
import "./globals.css";

// Texto: Inter. Títulos: Barlow Condensed (docs/guia-estilos.md, sección 6).
const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const barlowCondensed = Barlow_Condensed({
  variable: "--font-barlow-condensed",
  subsets: ["latin"],
  weight: ["600", "700", "800"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Culturismo Natural",
  description: "Asesoría personalizada en entrenamiento y nutrición",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ClerkProvider
      localization={esES}
      signInUrl="/sign-in"
      signUpUrl="/sign-up"
      signInFallbackRedirectUrl="/app"
      signUpFallbackRedirectUrl="/app"
      afterSignOutUrl="/"
      appearance={{
        // Formularios de Clerk con la guía de estilos (colores, fuente y esquinas).
        variables: {
          colorPrimary: "#17627A", // petróleo 600
          colorPrimaryForeground: "#FFFFFF",
          colorForeground: "#27303B", // neutro 800
          colorMutedForeground: "#616E7C", // neutro 500
          colorDanger: "#A3262F",
          colorSuccess: "#1E6B45",
          colorWarning: "#7A4E08",
          colorInput: "#FFFFFF",
          colorInputForeground: "#27303B",
          colorBorder: "#848F9C", // neutro 400, borde de campos
          colorRing: "#2A7A90", // petróleo 500, foco
          fontFamily: "var(--font-inter), ui-sans-serif, system-ui, sans-serif",
          borderRadius: "0.5rem",
        },
        elements: {
          headerTitle: {
            fontFamily: "var(--font-barlow-condensed), sans-serif",
            fontWeight: 800,
            textTransform: "uppercase",
            fontSize: "1.75rem",
            color: "#104E62", // petróleo 700
          },
        },
      }}
    >
      <html lang="es">
        <body
          className={`${inter.variable} ${barlowCondensed.variable} ${geistMono.variable} antialiased`}
        >
          {children}
        </body>
      </html>
    </ClerkProvider>
  );
}
