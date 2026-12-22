import FavoritesPanel from "@/app/components/favorites/FavoritesPanel";
import { fetchCotizacionSummaries } from "@/lib/api/cotizacion";

/** Current value of every cotización, for the client to pick the saved ones. */
export default async function FavoritesSection() {
  return <FavoritesPanel items={await fetchCotizacionSummaries()} />;
}
