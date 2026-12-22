import type { BriefingInput } from "@/lib/types";
import { formatARS, formatPercent, formatPercentUnsigned } from "@/lib/formatters/currency";

export function generateBriefingText(data: BriefingInput): string {
  // 1. Mercado cambiario
  const brecha = data.brechaBlueOficial;
  const dayStr = data.date.split(/[\s,]/)[0] || "día"; // "lunes, 16 de marzo..." → "lunes"
  
  let s1 = "";
  if (brecha < 5) {
    s1 = `El mercado cambiario opera tranquilo este ${dayStr}, con una brecha Blue-Oficial del ${formatPercent(brecha)}.`;
  } else if (brecha <= 15) {
    s1 = `El mercado cambiario muestra tensión moderada este ${dayStr}, con una brecha Blue-Oficial del ${formatPercent(brecha)} entre el dólar blue a ${formatARS(data.blue.value)} y el oficial a ${formatARS(data.oficial.value)}.`;
  } else {
    s1 = `El mercado cambiario presenta tensión elevada este ${dayStr}: la brecha Blue-Oficial alcanza el ${formatPercent(brecha)}, con el blue a ${formatARS(data.blue.value)} frente al oficial a ${formatARS(data.oficial.value)}.`;
  }

  // 2. Indicadores macro
  let s2 = `El Riesgo País se ubica en ${Math.round(data.riesgoPais.value)} puntos y la inflación mensual más reciente fue del ${formatPercent(data.inflacion.value)} (${data.inflacion.date}).`;
  if (data.gold.variation !== null && Math.abs(data.gold.variation) > 1) {
    s2 += ` El oro ${data.gold.variation > 0 ? "sube" : "baja"} un ${formatPercentUnsigned(Math.abs(data.gold.variation))} en el mercado internacional.`;
  }

  // 3. BYMA
  const verde = data.stocksEnVerde;
  const rojo = data.stocksEnRojo;
  const sortedStocks = [...data.stocks].sort((a, b) => (b.variation || 0) - (a.variation || 0));
  const topGainer = sortedStocks[0];
  const topLoser = sortedStocks[sortedStocks.length - 1];
  const gainerName = topGainer?.symbol.replace(".BA", "");
  const loserName = topLoser?.symbol.replace(".BA", "");
  const totalStocks = data.stocks.length > 0 ? data.stocks.length : verde + rojo;

  let s3 = "";
  if (verde === 0 && rojo === 0) {
    s3 = `En el mercado bursátil, la jornada finaliza sin variaciones, típicamente debido a un feriado o inactividad local.`;
  } else if (verde >= 7) {
    const leader = topGainer
      ? `, con ${gainerName} liderando las subidas con ${formatPercent(topGainer.variation || 0)}`
      : "";
    s3 = `En el mercado bursátil, ${verde} de ${totalStocks} acciones cierran en verde${leader}.`;
  } else if (verde <= 3) {
    const worst = topLoser
      ? `, con ${loserName} registrando la mayor caída (${formatPercent(topLoser.variation || 0)})`
      : "";
    s3 = `En el mercado bursátil, la jornada es negativa: ${rojo} de ${totalStocks} acciones operan en rojo${worst}.`;
  } else if (topGainer && topLoser) {
    s3 = `En el mercado bursátil, la jornada es mixta: ${gainerName} sube ${formatPercent(topGainer.variation || 0)} mientras que ${loserName} retrocede ${formatPercent(topLoser.variation || 0)}.`;
  } else {
    s3 = `En el mercado bursátil, la jornada es mixta: ${verde} acciones en verde y ${rojo} en rojo.`;
  }

  // 4. Wallets & Crypto Market
  let s4 = "";
  const bestWallet = data.wallets && data.wallets.length > 0 
      ? data.wallets.reduce((prev, curr) => curr.compra > prev.compra ? curr : prev)
      : null;
      
  const hasStrongBtc = data.btc.variation !== null && Math.abs(data.btc.variation) > 1.5;
  const verbBtc = data.btc.variation && data.btc.variation > 0 ? "avanzando" : "retrocediendo";
  
  if (hasStrongBtc && bestWallet) {
     s4 = `En la esfera digital, Bitcoin opera con fuerte volatilidad ${verbBtc} un ${Math.abs(data.btc.variation!).toFixed(1)}%, mientras que la mejor cotización para liquidar dólares a moneda local la ofrece ${bestWallet.name} comprando a ${formatARS(bestWallet.compra)}.`;
  } else if (bestWallet) {
     s4 = `A nivel de pagos digitales, la mejor cotización para liquidar saldo corre por cuenta de la billetera ${bestWallet.name} a ${formatARS(bestWallet.compra)}.`;
  } else if (hasStrongBtc) {
     s4 = `En la esfera digital, Bitcoin opera con fuerte volatilidad, ${verbBtc} un ${Math.abs(data.btc.variation!).toFixed(1)}% rondando los US$ ${data.btc.value.toLocaleString('es-AR')}.`;
  } else {
     s4 = `En el ecosistema criptográfico y de billeteras virtuales, las cotizaciones digitales operan de manera lateral sin disrupciones marcadas.`;
  }

  return `${s1} ${s2} ${s3} ${s4}`;
}
