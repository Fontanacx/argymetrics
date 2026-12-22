import type { Metadata } from "next";
import ogImage from "@/logo/og-image-white.png";

interface PageMetadata {
  title: string;
  description: string;
  /** Ruta de la página, con la barra inicial. */
  path: string;
  /** Imagen propia de 1200×630; por defecto, la de la marca. */
  image?: string;
}

/**
 * Metadata completa de una página. `openGraph` y `twitter` no se combinan con
 * los del layout: sin esto, al compartir cualquier página salía el título de la
 * home.
 */
export function buildPageMetadata({ title, description, path, image }: PageMetadata): Metadata {
  const images = [
    image
      ? { url: image, width: 1200, height: 630, alt: title }
      : { url: ogImage.src, width: ogImage.width, height: ogImage.height, alt: "ArgyMetrics" },
  ];

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: { title, description, url: path, type: "website", locale: "es_AR", siteName: "ArgyMetrics", images },
    twitter: { card: "summary_large_image", title, description, images },
  };
}
