import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  async redirects() {
    return [
      {
        source: "/dashboard",
        destination: "/dashboard/home",
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pem-reports-storage.sfo2.cdn.digitaloceanspaces.com", // Cambia esto con tu Space
      },
      {
        protocol: "https",
        hostname: "oinkmygod.com", // Cambia esto con tu Space
      },
      {
        protocol: "http",
        hostname: "localhost", // Cambia esto con tu Space
      },
    ],
    domains: [
      "pem-reports-storage.sfo2.cdn.digitaloceanspaces.com",
      "publicidadenmovimiento.com.gt",
      "localhost",
    ],
  },
};

export default nextConfig;
