/**
 * Sitios oficiales de bancos y billeteras, por nombre visible.
 *
 * Son una lista propia y verificada a mano. Las APIs también informan enlaces,
 * pero no se usan: traen códigos de referido, alguno apunta a otra entidad y, en
 * un sitio financiero, un enlace cambiado por un tercero sería un riesgo de
 * phishing. Si una entidad no está acá, se muestra sin enlace.
 */
const ENTITY_LINKS: Record<string, string> = {
  // Bancos
  "Banco Nación": "https://www.bna.com.ar/Personas",
  "Banco Galicia": "https://www.galicia.ar/personas",
  BBVA: "https://www.bbva.com.ar/",
  Santander: "https://www.santander.com.ar/personas",
  "Banco Provincia": "https://www.bancoprovincia.com.ar/",
  "Banco Macro": "https://www.macro.com.ar/",
  ICBC: "https://www.icbc.com.ar/personas",
  "Banco Ciudad": "https://bancociudad.com.ar/institucional/",
  "Banco Patagonia": "https://www.bancopatagonia.com.ar/personas/index.php",
  Bancor: "https://www.bancor.com.ar/",
  "Bancor (Córdoba)": "https://www.bancor.com.ar/",
  "Banco del Chubut": "https://www.bancochubut.com.ar/",
  "Banco del Sol": "https://www.bancodelsol.com/",
  "Banco Hipotecario": "https://www.hipotecario.com.ar/",
  "Banco Julio": "https://www.bancojulio.com.ar/",
  "Banco Masventas": "https://www.bancomasventas.com.ar/",
  "Banco Piano": "https://www.bancopiano.com.ar/",
  "Banco Santa Cruz": "https://www.bancosantacruz.com/personas",
  "Banco Tierra del Fuego": "https://www.btf.com.ar/",
  Brubank: "https://www.brubank.com/",
  "Cocos Bank": "https://www.voii.com.ar/",
  Reba: "https://www.reba.com.ar/",
  // Billeteras y brókers
  AstroPay: "https://www.astropay.com/es",
  Balanz: "https://balanz.com/",
  Belo: "https://www.belo.app/",
  Cocos: "https://cocos.capital/",
  "Cocos Crypto": "https://cocos.capital/",
  Decrypto: "https://www.decrypto.la/",
  Fiwind: "https://www.fiwind.io/",
  "Lemon Cash": "https://www.lemon.me/",
  Letsbit: "https://lbfinanzas.com/",
  Nexo: "https://nexo.com/es-ar",
  Plus: "https://plus.com.ar/",
  "Plus Inversiones": "https://plus.com.ar/inversiones/home",
  Ripio: "https://www.ripio.com/es",
  Saldo: "https://saldoar.com/",
  SatoshiTango: "https://www.satoshitango.com/",
  Takenos: "https://takenos.com/",
  "Tienda Dólar": "https://tiendadolar.com.ar/",
  TiendaCrypto: "https://www.tiendacrypto.com/",
  Ualá: "https://www.uala.com.ar/inversiones/comprar-vender-dolares",
  "Vita Wallet": "https://vitawallet.io/ar",
  Wallbit: "https://www.wallbit.io/",
};

/** Páginas de plazo fijo, cuando la entidad tiene una propia. */
const DEPOSIT_LINKS: Record<string, string> = {
  BBVA: "https://www.bbva.com.ar/personas/productos/inversiones/plazos-fijos.html",
  "Banco Provincia": "https://www.bancoprovincia.com.ar/inverti",
  "Banco Macro": "https://www.macro.com.ar/personas/inversiones/plazo-fijo",
  Credicoop: "https://www.bancocredicoop.coop/personas/solicitud-de-plazo-fijo",
  "Banco Bica": "https://plazofijo.bancobica.com.ar/",
  "Banco CMF": "https://www.bancocmf.com.ar/plazo-fijo-web-2/",
  "Banco Comafi": "https://plazofijodigital.comafi.com.ar/",
  "Banco de Comercio": "https://bancodecomercio.com.ar/plazo-fijo-web",
  "Banco de Formosa": "https://www.bancoformosa.com.ar/simulador-plazo-fijo.aspx",
  "Bancor (Córdoba)": "https://www.bancor.com.ar/737_plazofijovirtual",
  "Banco Mariva": "https://pfweb.mariva.com.ar/",
  "Banco Masventas": "https://www.bancomasventas.com.ar/personas/inversiones/plazo-fijo-web",
  "Banco Meridian": "https://www.bancomeridian.com.ar/OnlineTermDeposit/Simulation",
  "Banco Voii": "https://www.voii.com.ar/plazo-fijo-web/",
  Bibank: "https://bibank.com.ar/plazo-fijo-personas/",
  "Crédito Regional": "https://www.creditoregional.com.ar/solplazofijoweb.html",
  Reba: "https://www.reba.com.ar/plazo-fijo/",
  Ualá: "https://www.uala.com.ar/inversiones/plazo-fijo",
};

export function getEntityLink(nombre: string): string | undefined {
  return ENTITY_LINKS[nombre];
}

export function getDepositLink(nombre: string): string | undefined {
  return DEPOSIT_LINKS[nombre] ?? ENTITY_LINKS[nombre];
}
