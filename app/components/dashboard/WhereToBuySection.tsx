import { Landmark } from "lucide-react";
import Link from "next/link";
import type { WalletQuote } from "@/lib/types";
import { fetchDollarEntities } from "@/lib/api/dollar-entities";
import { formatARS } from "@/lib/formatters/currency";
import EntityLogo from "@/app/components/ui/EntityLogo";
import SectionShell from "./SectionShell";
import EntityName from "@/app/components/ui/EntityName";
import { getEntityLink } from "@/lib/constants/entity-links";

const TOP = 4;

function CheapestList({ title, quotes }: { title: string; quotes: WalletQuote[] }) {
  if (quotes.length === 0) return null;

  return (
    <div
      className="rounded-xl border p-4"
      style={{ background: "var(--bg-card)", borderColor: "var(--border-primary)", boxShadow: "var(--shadow-card)" }}
    >
      <h3 className="text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        {title}
      </h3>
      <ol className="mt-2">
        {quotes.slice(0, TOP).map(({ id, nombre, logo, precioCompra, nota }) => (
          <li
            key={id}
            className="flex items-center gap-3 border-t py-2.5 first:border-t-0"
            style={{ borderColor: "var(--border-subtle)" }}
          >
            <EntityLogo logo={logo} entidad={nombre} compact />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
                <EntityName nombre={nombre} href={getEntityLink(nombre)} />
              </p>
              <p className="text-[11px]" style={{ color: "var(--text-muted)" }}>
                {nota}
              </p>
            </div>
            <p className="text-base font-bold tabular-nums" style={{ color: "var(--text-primary)" }}>
              {formatARS(precioCompra)}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Cheapest banks and apps to buy the official and MEP dollars. */
export default async function WhereToBuySection() {
  const { oficial, mep } = await fetchDollarEntities();
  if (oficial.length === 0 && mep.length === 0) return null;

  return (
    <SectionShell
      id="donde-comprar"
      title="Dónde comprar dólares"
      icon={Landmark}
      subtitle="Los más baratos entre bancos y billeteras"
      right={
        <Link
          href="/billeteras"
          className="text-xs font-semibold hover:underline"
          style={{ color: "var(--color-accent)" }}
        >
          Ver ranking completo
        </Link>
      }
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <CheapestList title="Dólar oficial" quotes={oficial} />
        <CheapestList title="Dólar MEP" quotes={mep} />
      </div>
    </SectionShell>
  );
}
