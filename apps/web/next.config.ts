import type { NextConfig } from "next";

// El .env de la raíz se carga en los scripts de package.json con dotenv-cli.

const nextConfig: NextConfig = {
  // Solo en desarrollo: el círculo «N» de Next.js tapaba la cuenta y «Cerrar sesión» del menú lateral.
  devIndicators: { position: "bottom-right" },
};

export default nextConfig;
