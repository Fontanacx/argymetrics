/**
 * Short financial definitions for each indicator shown in the info modal.
 */

export const INDICATOR_DEFINITIONS: Record<string, string> = {
  mayorista:
    "El Dólar Mayorista es el tipo de cambio operado en el mercado interbancario para transacciones de gran volumen entre el BCRA, bancos y grandes empresas exportadoras e importadoras. Es la cotización oficial más cercana al precio de mercado dentro del sistema regulado y sirve de referencia para calcular el tipo de cambio real multilateral (TCRM). No está disponible para el público general ni para operaciones minoristas.",

  blue:
    "El dólar blue es la cotización informal del dólar estadounidense en Argentina. " +
    "Opera fuera del mercado regulado y refleja la oferta y demanda real sin restricciones cambiarias. " +
    "Es ampliamente utilizado como referencia por comercios y ahorristas.",

  oficial:
    "El dólar oficial es la cotización regulada por el Banco Central (BCRA). " +
    "Es el tipo de cambio utilizado para operaciones formales, comercio exterior y liquidación de exportaciones. " +
    "Sujeto a controles cambiarios y bandas de flotación.",

  bolsa:
    "El dólar MEP (Mercado Electrónico de Pagos) es un tipo de cambio que se obtiene comprando " +
    "bonos en pesos y vendiéndolos en dólares dentro del mercado bursátil argentino. " +
    "Es una operación legal y regulada por la CNV.",

  contadoconliqui:
    "El dólar CCL (Contado con Liquidación) funciona de forma similar al MEP, pero la " +
    "liquidación se realiza en una cuenta en el exterior. Permite transferir divisas fuera del país " +
    "de forma legal a través del mercado de capitales.",

  cripto:
    "El dólar cripto refleja el valor del dólar implícito en el precio de stablecoins como USDT " +
    "(Tether) en exchanges argentinos. Opera 24/7 sin restricciones y se ha convertido en una " +
    "alternativa popular para el ahorro en dólares.",

  tarjeta:
    "El Dólar Tarjeta es el tipo de cambio que se aplica a los consumos en moneda extranjera con tarjetas de crédito o débito argentinas. " +
    "Resulta de sumarle al dólar oficial la percepción a cuenta del Impuesto a las Ganancias o Bienes Personales.",

  riesgoPais:
    "El riesgo país (EMBI+ Argentina) mide la diferencia entre la tasa de interés que paga Argentina " +
    "por su deuda y la tasa de los bonos del Tesoro de EE.UU. Un valor alto indica mayor percepción " +
    "de riesgo crediticio y encarece el financiamiento del país.",

  inflacion:
    "La inflación mensual es la variación porcentual del Índice de Precios al Consumidor (IPC) " +
    "publicado por el INDEC. Mide el aumento general de precios de bienes y servicios en Argentina. " +
    "Los datos se publican con aproximadamente 6 semanas de retraso.",

  oro:
    "El Oro (Gold Futures) es un activo refugio global tradicional y uno de los metales preciosos más cotizados. " +
    "Su precio varía según la política monetaria global, la inflación y la aversión al riesgo en los mercados internacionales.",

  petroleo:
    "El Petróleo Brent es la principal referencia del mercado petrolero global, basado en la extracción del Mar del Norte. " +
    "Influye en los costos de energía y logística a nivel mundial, impactando directamente en la inflación y finanzas globales.",

  bandas:
    "Las Bandas Cambiarias son los límites de flotación del dólar mayorista definidos por el Banco Central (BCRA). " +
    "Desde enero de 2026, el piso (banda inferior) y el techo (banda superior) se ajustan cada mes según el último dato de inflación mensual del INDEC (con dos meses de rezago), aplicado en forma diaria. " +
    "Cuando el dólar mayorista toca el piso, el BCRA compra divisas; cuando toca el techo, vende. " +
    "Este mecanismo busca dar previsibilidad al mercado cambiario reduciendo la volatilidad.",

  btc:
    "Bitcoin (BTC) es la primera y más importante criptomoneda del mundo, descentralizada y con un suministro limitado a 21 millones de monedas. " +
    "Funciona como una reserva de valor digital ('oro digital') y es el principal indicador del mercado cripto global.",

  eth:
    "Ethereum (ETH) es la segunda criptomoneda más grande por capitalización. Su blockchain permite la creación de contratos inteligentes (smart contracts) " +
    "y aplicaciones descentralizadas (dApps), siendo la base técnica de gran parte del ecosistema web3 y DeFi (Finanzas Descentralizadas).",

  astropay:
    "El Dólar AstroPay es la cotización implícita al comprar o vender criptomonedas (usualmente USDT o USDC) " +
    "dentro de la billetera virtual AstroPay. Es una vía rápida y 24/7 para dolarizar saldos utilizando pesos argentinos sin cepo cambiario.",

  cocos:
    "El Dólar Cocos refleja el tipo de cambio para adquirir criptomonedas estables (USDT/USDC) a través de la plataforma Cocos Crypto. " +
    "Se alinea con el valor del dólar cripto general y permite una exposición directa al dólar de forma digital e inmediata.",

  lemoncash:
    "El Dólar Lemon es el valor de conversión al operar USDT o USDC directamente desde la app Lemon Cash. " +
    "Es una de las referencias más populares en Argentina para el dólar cripto minorista.",

  belo:
    "El Dólar Belo representa el tipo de cambio obtenido al intercambiar pesos por criptoactivos estables en la billetera Belo. " +
    "Se utiliza frecuentemente para proteger ingresos o saldo en la tarjeta frente a la devaluación.",

  buenbit:
    "La cotización de Buenbit refleja el precio de compra/venta de dólares digitales (criptomonedas atadas al dólar) en su plataforma. " +
    "Es un indicador de referencia para el ecosistema de finanzas descentralizadas local.",

  ripio:
    "El Dólar Ripio es la cotización de compra/venta de USDT u otros activos digitales atados al dólar dentro de la app Ripio. " +
    "Es una referencia del dólar cripto minorista y permite operar sin pasar por el mercado bancario tradicional.",

  fiwind:
    "El Dólar Fiwind refleja el tipo de cambio implícito al operar stablecoins en Fiwind. " +
    "La plataforma está orientada a pagos internacionales y a la conversión entre pesos y dólares digitales.",

  satoshitango:
    "El Dólar SatoshiTango es la cotización de compra/venta de stablecoins (USDT/USDC) en una de las plataformas cripto más antiguas de Argentina. " +
    "Se usa como referencia del dólar cripto y de la liquidez del mercado local.",

  decrypto:
    "El Dólar Decrypto es el precio implícito de las stablecoins en Decrypto. " +
    "Refleja una alternativa de dólar digital operada por un exchange local y suele moverse junto al dólar cripto general.",

  takenos:
    "El Dólar Takenos es la cotización de dólares digitales dentro de Takenos, una billetera enfocada en cobros y pagos internacionales. " +
    "Es una referencia para freelancers que cobran en el exterior y convierten a pesos.",

  wallbit:
    "El Dólar Wallbit refleja la cotización de dólares digitales en Wallbit, una cuenta internacional para cobrar y mantener saldos en moneda extranjera. " +
    "Se usa como referencia para ingresos del exterior y conversión a pesos.",

  euro:
    "El Euro Oficial es la cotización de la moneda europea regulada por el Banco Central (BCRA). " +
    "Se utiliza principalmente para operaciones de comercio exterior formal que involucran a la Unión Europea.",

  eurotarjeta:
    "El Euro Tarjeta es el tipo de cambio aplicado a los consumos en euros realizados con tarjetas de crédito o débito argentinas. " +
    "Incluye la percepción de Ganancias aplicada sobre el Euro Oficial (factor derivado de la relación Dólar Tarjeta / Dólar Oficial).",

  euroblue:
    "El Euro Blue es la cotización informal del euro en Argentina, intercambiado fuera del mercado bancario regulado. " +
    "Al igual que el dólar blue, su valor se rige estrictamente por la oferta y la demanda del mercado paralelo.",

  reservas:
    "Las Reservas Internacionales del BCRA son los activos en moneda extranjera (divisas, oro y DEG) que posee el Banco Central de la República Argentina. " +
    "Constituyen el principal respaldo externo del país y permiten intervenir en el mercado cambiario para estabilizar el tipo de cambio, " +
    "garantizar el pago de obligaciones internacionales y sostener la política monetaria. Se expresan en millones de dólares estadounidenses.",

  gas:
    "El Gas Natural (Henry Hub Futures) es la principal referencia del mercado de gas en Norteamérica. " +
    "Su precio es un indicador clave de los costos energéticos globales, influyendo fuertemente en la industria y la economía a nivel internacional.",

  salarioReal:
    "El salario real mide la evolución del poder de compra de los salarios: compara la variación del Índice de Salarios del INDEC " +
    "contra la inflación (IPC) del mismo período. Un valor positivo significa que los salarios crecieron por encima de los precios; " +
    "uno negativo, que perdieron poder de compra. Es un dato mensual y se publica con las mismas demoras que el IPC.",

  actividad:
    "El Estimador Mensual de Actividad Económica (EMAE) es un indicador provisorio del nivel de actividad de la economía argentina, " +
    "publicado por el INDEC. La variación interanual compara el mes contra el mismo mes del año anterior y permite ver si la economía " +
    "se expande o se contrae. Es un dato mensual, con aproximadamente seis semanas de demora.",

  canasta:
    "La Canasta Básica Alimentaria (CBA) y la Canasta Básica Total (CBT) valorizan los bienes y servicios mínimos para cubrir las " +
    "necesidades de un hogar. La CBT incluye alimentos y bienes/servicios no alimentarios. Mostramos el Hogar 2 del INDEC, compuesto por " +
    "cuatro integrantes, en el Gran Buenos Aires. Es la referencia oficial para medir la línea de pobreza.",

  pobreza:
    "La tasa de pobreza mide el porcentaje de personas cuyos ingresos están por debajo de la línea de pobreza. El dato del INDEC " +
    "corresponde al total de 31 aglomerados urbanos y se publica con frecuencia semestral. La indigencia aplica la línea de la CBA. " +
    "No es una medición del total del país: excluye áreas rurales y algunos aglomerados.",

  ipcRegional:
    "El IPC por región muestra la variación de precios en las seis regiones estadísticas que publica el INDEC: GBA, Pampeana, Noreste, " +
    "Noroeste, Cuyo y Patagonia. La API oficial no tiene apertura por provincia; cada región agrupa varias provincias. " +
    "Sirve para comparar la inflación local con el promedio nacional.",

  realblue:
    "El Real Blue es la cotización del real brasileño en el mercado informal argentino. " +
    "Se calcula tomando como referencia el Dólar Blue y la paridad internacional del real frente al dólar.",

  real:
    "El Real Oficial es la cotización del real brasileño regulada por el Banco Central (BCRA). " +
    "Es el tipo de cambio utilizado para operaciones formales de comercio bilateral entre Argentina y Brasil.",

  realtarjeta:
    "El Real Tarjeta es el tipo de cambio aplicado a consumos en reales realizados con tarjetas argentinas. " +
    "Incluye la percepción de Ganancias aplicada sobre el Real Oficial (factor derivado de la relación Dólar Tarjeta / Dólar Oficial).",

  // BYMA Stocks
  "ggal.ba":
    "Grupo Financiero Galicia (GGAL) es uno de los principales bancos privados de la República Argentina. Ofrece servicios financieros estructurados a individuos y empresas.",
  "ypfd.ba":
    "YPF (Yacimientos Petrolíferos Fiscales) es la empresa de energía más grande de Argentina, dedicada a la exploración, producción, refinación y venta de petróleo y gas.",
  "pamp.ba":
    "Pampa Energía (PAMP) es una de las mayores empresas integradas de electricidad en Argentina, participando en la generación, transmisión y distribución de energía eléctrica.",
  "bma.ba":
    "Banco Macro (BMA) es un banco de capitales privados argentinos que opera con una extensa red de sucursales en todo el país, enfocado en el interior de Argentina.",
  "cepu.ba":
    "Central Puerto (CEPU) es una de las mayores empresas de generación eléctrica del país, operando plantas térmicas, hidroeléctricas y parques eólicos.",
  "txar.ba":
    "Ternium Argentina (TXAR), ex Siderar, es el mayor fabricante de aceros planos de Argentina, fundamental para la industria automotriz, la construcción y el agro.",
  "alua.ba":
    "Aluar (ALUA) es la única empresa productora de aluminio primario en Argentina, exportando gran parte de su producción a mercados internacionales.",
  "cres.ba":
    "Cresud (CRES) es una de las principales empresas agropecuarias de Argentina, con extensas tierras dedicadas a la producción agrícola y ganadera.",
  "tgsu2.ba":
    "Transportadora de Gas del Sur (TGSU2) es la mayor transportadora de gas natural de Argentina, operando el sistema de gasoductos más extenso del país.",
  "loma.ba":
    "Loma Negra (LOMA) es la empresa cementera líder en Argentina, siendo un termómetro directo del sector de la construcción y la obra pública.",
  "meli.ba":
    "Mercado Libre (MELI) es la empresa de tecnología más valiosa de América Latina, líder en comercio electrónico y fintech. Opera el marketplace más grande de la región y su ecosistema de pagos Mercado Pago, siendo un referente del sector tech argentino a nivel global.",

  // Market Indices
  "^768692-ars-strd":
    "El Merval es el principal índice de la bolsa argentina: sigue a las acciones más negociadas en BYMA. " +
    "Desde el 19 de octubre de 2026 lo calcula MSCI y se llama MSCI Merval, en reemplazo del S&P Merval. " +
    "Usa otra escala (partió de 100.000 puntos el 16 de octubre de 2026), así que sus valores no se comparan con los del índice anterior.",

  "^gspc":
    "El S&P 500 es el índice bursátil más importante del mundo, compuesto por las 500 empresas de mayor capitalización " +
    "listadas en las bolsas de Estados Unidos. Es considerado el mejor indicador individual del mercado de renta variable " +
    "estadounidense y sirve como referencia global para medir el rendimiento del mercado.",

  "^ixic":
    "El Nasdaq Composite es un índice que incluye a todas las empresas listadas en la bolsa Nasdaq, " +
    "con fuerte predominancia del sector tecnológico. Incluye gigantes como Apple, Microsoft, Amazon, Google y Meta. " +
    "Es el principal referente mundial para medir el desempeño del sector tech y de innovación.",

  "^dji":
    "El Dow Jones Industrial Average (DJIA) es el índice bursátil más antiguo y reconocido de Estados Unidos, creado en 1896. " +
    "Está compuesto por 30 de las empresas más grandes e influyentes de la economía norteamericana. " +
    "A diferencia del S&P 500, es un índice ponderado por precio, no por capitalización.",

  // International Stocks (NASDAQ / KRX)
  "aapl":
    "Apple Inc. (AAPL) es la empresa de tecnología más valiosa del mundo por capitalización bursátil. Diseña y fabrica el iPhone, Mac, iPad, Apple Watch y servicios como App Store, iCloud, Apple Music y Apple Pay. Cotiza en el NASDAQ y forma parte del Dow Jones y el S&P 500.",
  "nvda":
    "Nvidia Corporation (NVDA) es líder mundial en unidades de procesamiento gráfico (GPU) y computación acelerada. Sus chips impulsan la inteligencia artificial, los data centers, los videojuegos y los vehículos autónomos. Es una de las empresas de semiconductores más valiosas del mundo, cotizante del NASDAQ y componente del S&P 500.",
  "msft":
    "Microsoft Corporation (MSFT) es una de las mayores empresas de software del mundo. Desarrolla Windows, Office 365, Azure (nube), Xbox, LinkedIn y lidera la carrera de inteligencia artificial junto a OpenAI. Cotiza en el NASDAQ y forma parte del Dow Jones y del S&P 500.",
  "005930.ks":
    "Samsung Electronics Co., Ltd. (005930.KS) es la mayor empresa de Corea del Sur y líder global en semiconductores, smartphones (Galaxy), televisores y electrodomésticos. Sus chips de memoria son un termómetro clave de la industria tecnológica mundial. Cotiza en la Bolsa de Corea (KRX) y representa una parte significativa del índice KOSPI.",
  "tsla":
    "Tesla, Inc. (TSLA) es el principal fabricante mundial de vehículos eléctricos y sistemas de energía solar. Liderada por Elon Musk, produce los modelos S, 3, X, Y, el Cybertruck y baterías Powerwall. Cotiza en el NASDAQ y forma parte del S&P 500, siendo una de las acciones más operadas del mundo.",
  "spcx":
    "Space Exploration Technologies Corp. (SPCX) es la empresa aeroespacial fundada por Elon Musk en 2002. Diseña, fabrica y opera cohetes reutilizables (Falcon 9, Falcon Heavy, Starship) y la constelación de satélites Starlink para internet global. En 2026 salió a bolsa en el NASDAQ tras adquirir xAI (Grok) y X (Twitter), integrando sus verticales de Space, Connectivity y AI bajo una misma compañía.",
  "mu":
    "Micron Technology, Inc. (MU) es uno de los mayores fabricantes de semiconductores del mundo, especializado en chips de memoria DRAM, NAND flash y almacenamiento de alta velocidad. Sus productos son esenciales para data centers, inteligencia artificial, smartphones, PCs y vehículos autónomos. Cotiza en el NASDAQ y es un referente del sector de semiconductores junto a Nvidia, AMD e Intel.",
};
