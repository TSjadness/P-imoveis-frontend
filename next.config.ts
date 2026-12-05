import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    qualities: [60, 75, 85],
    remotePatterns: [{ protocol: "https", hostname: "images.unsplash.com", pathname: "/**" }],
    localPatterns: [
      { pathname: "/api/media/**", search: "" },
      { pathname: "/images/**", search: "" },
    ],
  },
  experimental: {
    serverActions: {
      // Formulário "Anuncie": até 6 fotos de 8 MB.
      bodySizeLimit: "50mb",
    },
  },
};

export default nextConfig;
