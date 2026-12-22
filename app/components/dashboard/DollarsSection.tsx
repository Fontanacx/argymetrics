import { Clock, DollarSign, Wallet } from "lucide-react";
import Link from "next/link";
import { fetchDollarsWithHistory, fetchFullDollarHistory } from "@/lib/api/historical";
import { fetchWalletDollars } from "@/lib/api/wallets";
import { formatTime } from "@/lib/formatters/date";
import { getLatestUpdateTimestamp } from "@/lib/utils/rates";
import { DollarGrid, SectionShell } from "@/app/components/dashboard";
import { DollarGridSkeleton } from "@/app/components/ui";

const WALLET_HISTORY_KEYS = [
  "astropay",
  "cocos",
  "lemoncash",
  "belo",
  "buenbit",
  "ripio",
  "fiwind",
  "satoshitango",
  "decrypto",
  "takenos",
  "wallbit",
] as const;

export function DollarsSectionSkeleton() {
  return (
    <SectionShell id="divisas" title="Divisas" icon={DollarSign}>
      <DollarGridSkeleton />
    </SectionShell>
  );
}

/**
 * "Divisas" + "Dólares Billeteras Virtuales" sections.
 * Self-fetches all dollar data so it can stream independently
 * of the rest of the dashboard.
 */
export default async function DollarsSection() {
  const [dollars, walletDollars, fullCriptoHistory] = await Promise.all([
    fetchDollarsWithHistory(),
    fetchWalletDollars(),
    fetchFullDollarHistory("cripto"),
  ]);

  const latestUpdate = getLatestUpdateTimestamp(dollars.map((d) => d.rate));
  const updateTime = latestUpdate ? formatTime(latestUpdate) : null;

  // Wallet rates have no variation of their own: reuse the Cripto dollar
  // sparkline and variation for their cards and modals.
  const criptoDollar = dollars.find((d) => d.rate.casa === "cripto");
  const criptoHistory = criptoDollar?.history ?? [];
  const criptoVariacion = criptoDollar?.variacion ?? null;

  const enrichedWalletDollars = walletDollars.map((w) => ({
    ...w,
    history: criptoHistory,
    variacion: criptoVariacion,
  }));

  return (
    <>
      <SectionShell
        id="divisas"
        title="Divisas"
        icon={DollarSign}
        right={
          updateTime && (
            <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
              <Clock size={12} />
              <span>Actualizado: {updateTime}</span>
            </div>
          )
        }
      >
        <DollarGrid dollars={dollars} />
      </SectionShell>

      {enrichedWalletDollars.length > 0 && (
        <SectionShell
          id="billeteras"
          title="Dólares Billeteras Virtuales"
          icon={Wallet}
          subtitle="ARS por USDT · Comisión incluida"
          right={
            <Link
              href="/billeteras"
              className="text-xs font-semibold hover:underline"
              style={{ color: "var(--color-accent)" }}
            >
              ¿Dónde conviene? Ver ranking
            </Link>
          }
        >
          <DollarGrid
            dollars={enrichedWalletDollars}
            histories={Object.fromEntries(
              WALLET_HISTORY_KEYS.map((key) => [key, fullCriptoHistory])
            )}
          />
        </SectionShell>
      )}
    </>
  );
}
