import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  poweredByHeader: false,

  images: {
    // Formatos modernos: AVIF ~50% más liviano que JPEG, WebP ~30%
    formats: ["image/avif", "image/webp"],
    // Tamaños de pantalla que Next.js pre-genera
    deviceSizes: [640, 768, 1024, 1280, 1536],
    imageSizes: [64, 128, 256, 384],
    // Mínimo tiempo de cache para imágenes optimizadas (1 semana)
    minimumCacheTTL: 604800,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "**.onrender.com",
      },
      {
        protocol: "https",
        hostname: "**.amazonaws.com",
      },
      {
        protocol: "http",
        hostname: "localhost",
        port: "9000",
      },
    ],
  },

  // Headers de cache para assets estáticos
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
        ],
      },
    ]
  },

  experimental: {
    optimizePackageImports: ["@medusajs/js-sdk"],
  },
}

export default nextConfig
