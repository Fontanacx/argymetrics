/** Nombre comercial de cada entidad, según la denominación que informa el BCRA. */
export const BANK_NAMES: Record<string, string> = {
  "BANCO DE LA NACION ARGENTINA": "Banco Nación",
  "BANCO DE GALICIA Y BUENOS AIRES S.A.": "Banco Galicia",
  "BANCO BBVA ARGENTINA S.A.": "BBVA",
  "BANCO SANTANDER ARGENTINA S.A.": "Santander",
  "BANCO DE LA PROVINCIA DE BUENOS AIRES": "Banco Provincia",
  "BANCO MACRO S.A.": "Banco Macro",
  "INDUSTRIAL AND COMMERCIAL BANK OF CHINA (ARGENTINA) S.A.U.": "ICBC",
  "BANCO DE LA CIUDAD DE BUENOS AIRES": "Banco Ciudad",
  "BANCO PATAGONIA S.A.": "Banco Patagonia",
  "BANCO CREDICOOP COOPERATIVO LIMITADO": "Credicoop",
  "BANCO BICA S.A.": "Banco Bica",
  "BANCO CMF S.A.": "Banco CMF",
  "BANCO COMAFI SOCIEDAD ANONIMA": "Banco Comafi",
  "BANCO DE COMERCIO S.A.": "Banco de Comercio",
  "BANCO DE FORMOSA S.A.": "Banco de Formosa",
  "BANCO DE LA PROVINCIA DE CORDOBA S.A.": "Bancor (Córdoba)",
  "BANCO DEL CHUBUT S.A.": "Banco del Chubut",
  "BANCO DEL SOL S.A.": "Banco del Sol",
  "BANCO DINO S.A.": "Banco Dino",
  "BANCO HIPOTECARIO S.A.": "Banco Hipotecario",
  "BANCO JULIO SOCIEDAD ANONIMA": "Banco Julio",
  "BANCO MARIVA S.A.": "Banco Mariva",
  "BANCO MASVENTAS S.A.": "Banco Masventas",
  "BANCO MERIDIAN S.A.": "Banco Meridian",
  "BANCO PROVINCIA DE TIERRA DEL FUEGO": "Banco Tierra del Fuego",
  "BANCO VOII S.A.": "Banco Voii",
  "BIBANK S.A.": "Bibank",
  "CRÉDITO REGIONAL COMPAÑÍA FINANCIERA S.A.U.": "Crédito Regional",
  "REBA COMPAÑIA FINANCIERA S.A.": "Reba",
  UALA: "Ualá",
};

/**
 * Orígenes permitidos para los logos: los que informa la API de tasas. También
 * los usa `next.config.ts` para el optimizador de imágenes.
 */
export const BANK_LOGO_SOURCES = [
  { hostname: "www.bcra.gob.ar", path: "/archivos/Imagenes/logosbancos/" },
  { hostname: "api.argentinadatos.com", path: "/static/logos/" },
  { hostname: "www.tuplazofijo.com.ar", path: "/img/bancos/" },
];

/** Logos que reemplazan una dirección caída de la API. */
export const BANK_LOGO_OVERRIDES: Record<string, string> = {
  UALA: "https://api.argentinadatos.com/static/logos/uala.png",
};
