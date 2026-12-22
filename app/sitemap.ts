import type { MetadataRoute } from "next";
import { COTIZACIONES } from "@/lib/constants/cotizaciones";

/**
 * Sitemap for ArgyMetrics.
 * Next.js 14+ App Router: export from app/sitemap.ts.
 * Accessible at /sitemap.xml
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = "https://argymetrics.vercel.app";

  return [
    {
      url: baseUrl,
      lastModified: new Date(),
      changeFrequency: "hourly",
      priority: 1,
    },
    {
      url: `${baseUrl}/conversor`,
      lastModified: new Date(),
      changeFrequency: "weekly",
      priority: 0.8,
    },
    {
      url: `${baseUrl}/billeteras`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/poder-adquisitivo`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/plazo-fijo`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/insights`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${baseUrl}/comparador`,
      lastModified: new Date(),
      changeFrequency: "daily",
      priority: 0.9,
    },
    ...COTIZACIONES.map(({ path, kind }) => ({
      url: `${baseUrl}/${path}`,
      lastModified: new Date(),
      changeFrequency: "daily" as const,
      priority: kind === "dollar" || kind === "riesgo" || kind === "inflacion" ? 0.9 : 0.7,
    })),
    {
      url: `${baseUrl}/legal`,
      lastModified: new Date(),
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];
}
