import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar, Footer } from "@/app/components/layout";
import { CotizacionDetail } from "@/app/components/cotizacion";
import { fetchCotizacionData } from "@/lib/api/cotizacion";
import { COTIZACIONES, getCotizacionByPath, getCotizacionTitle } from "@/lib/constants/cotizaciones";
import { todayBuenosAiresISO } from "@/lib/utils/bandas";
import { buildPageMetadata } from "@/lib/utils/metadata";

/** Every page comes from the COTIZACIONES registry; any other path is a 404. */
export const dynamicParams = false;
export const revalidate = 60;

interface PageProps {
  params: Promise<{ slug: string[] }>;
}

export function generateStaticParams() {
  return COTIZACIONES.map(({ path }) => ({ slug: path.split("/") }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const cotizacion = getCotizacionByPath((await params).slug.join("/"));
  if (!cotizacion) return {};

  const { path } = cotizacion;
  const heading = getCotizacionTitle(cotizacion);
  const title = `${heading}: valor, gráfico e histórico — ArgyMetrics`;
  const description = `${heading}: valor actualizado, variación, gráfico interactivo y tabla con los últimos datos.`;

  // The date in the URL makes social networks fetch a new image every day.
  const image = `/og/${path}?v=${todayBuenosAiresISO()}`;
  return buildPageMetadata({ title, description, path: `/${path}`, image });
}

export default async function CotizacionPage({ params }: PageProps) {
  const cotizacion = getCotizacionByPath((await params).slug.join("/"));
  if (!cotizacion) notFound();

  const data = await fetchCotizacionData(cotizacion);

  return (
    <div className="flex min-h-screen flex-col" style={{ background: "var(--bg-primary)" }}>
      <Navbar />
      <main id="main-content" className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <CotizacionDetail cotizacion={cotizacion} data={data} />
      </main>
      <Footer />
    </div>
  );
}
