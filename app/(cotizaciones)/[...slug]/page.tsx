import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar, Footer } from "@/app/components/layout";
import { CotizacionDetail } from "@/app/components/cotizacion";
import { fetchCotizacionData } from "@/lib/api/cotizacion";
import { COTIZACIONES, getCotizacionByPath, getCotizacionTitle } from "@/lib/constants/cotizaciones";
import ogImage from "@/logo/og-image-white.png";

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

  return {
    title,
    description,
    alternates: { canonical: `/${path}` },
    openGraph: {
      title,
      description,
      type: "website",
      locale: "es_AR",
      siteName: "ArgyMetrics",
      url: `/${path}`,
      images: [{ url: ogImage.src, width: ogImage.width, height: ogImage.height, alt: "ArgyMetrics" }],
    },
    twitter: { card: "summary_large_image", title, description, images: [ogImage.src] },
  };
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
