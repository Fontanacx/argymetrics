import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import ShareImage from "@/app/components/cotizacion/ShareImage";
import { fetchCotizacionData } from "@/lib/api/cotizacion";
import { COTIZACIONES, getCotizacionByPath } from "@/lib/constants/cotizaciones";

/**
 * Share image of each detail page: /og/dolar/blue, /og/riesgo-pais...
 * It is a route handler because `opengraph-image` files cannot live inside the
 * catch-all segment of the detail pages.
 */
export const dynamic = "force-static";
export const dynamicParams = false;
export const revalidate = 900;

export function generateStaticParams() {
  return COTIZACIONES.map(({ path }) => ({ slug: path.split("/") }));
}

export async function GET(_request: Request, { params }: { params: Promise<{ slug: string[] }> }) {
  const cotizacion = getCotizacionByPath((await params).slug.join("/"));
  const data = cotizacion && (await fetchCotizacionData(cotizacion));

  // Not cached as a success: the next request tries again.
  if (!cotizacion || !data) return new Response("Imagen no disponible", { status: 503 });

  const logo = await readFile(join(process.cwd(), "logo/icon-128x128.png"), "base64");

  return new ImageResponse(
    <ShareImage cotizacion={cotizacion} data={data} logo={`data:image/png;base64,${logo}`} />,
    {
      width: 1200,
      height: 630,
      // The default is one year; the price changes during the day.
      headers: { "Cache-Control": "public, max-age=900" },
    }
  );
}
