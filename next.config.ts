import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // App familiar con datos que cambian a cada rato entre personas: se renderiza
  // siempre con datos frescos (modelo clásico, sin Cache Components).
  cacheComponents: false,
  // Imagen de Docker mínima para el homelab.
  output: "standalone",
  experimental: {
    // Fotos ya comprimidas en el teléfono (~300 KB c/u, máx. 4).
    serverActions: { bodySizeLimit: "10mb" },
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
