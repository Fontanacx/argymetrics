import {
  Activity,
  ArrowLeftRight,
  Banknote,
  BarChart3,
  Bitcoin,
  Calculator,
  ChartLine,
  DollarSign,
  Globe,
  Landmark,
  PiggyBank,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  description: string;
  icon: LucideIcon;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

/** Grouped links: dropdowns on desktop, sections of the menu on phones. */
export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Cotizaciones",
    items: [
      { href: "/#divisas", label: "Dólar, euro y real", description: "Oficial, blue, MEP, CCL y más", icon: DollarSign },
      { href: "/#reales", label: "Real en billeteras", description: "Para pagar en Brasil con PIX", icon: Banknote },
      { href: "/#otras-monedas", label: "Monedas de la región", description: "Chile, Uruguay, México y otras", icon: Globe },
      { href: "/#indicadores", label: "Indicadores", description: "Riesgo país, inflación y reservas", icon: Activity },
      { href: "/#economia-real", label: "Economía real", description: "Salarios, actividad y pobreza", icon: Landmark },
      { href: "/#acciones", label: "Acciones", description: "Argentinas e internacionales", icon: TrendingUp },
      { href: "/#indices", label: "Índices", description: "Merval, S&P 500 y Nasdaq", icon: BarChart3 },
      { href: "/#cripto", label: "Criptomonedas", description: "Bitcoin y Ethereum", icon: Bitcoin },
    ],
  },
  {
    label: "Herramientas",
    items: [
      { href: "/conversor", label: "Conversor", description: "De pesos a otras monedas y al revés", icon: ArrowLeftRight },
      { href: "/poder-adquisitivo", label: "Calculadora de inflación", description: "Cuánto vale hoy tu plata de antes", icon: Calculator },
      { href: "/plazo-fijo", label: "Plazo fijo", description: "Tasas por banco y qué rindió más", icon: PiggyBank },
      { href: "/comparador", label: "Comparador histórico", description: "Dólar, riesgo país e inflación", icon: ChartLine },
    ],
  },
];

/** Direct links, always visible on desktop. */
export const NAV_LINKS = [
  { href: "/billeteras", label: "Dónde comprar" },
  { href: "/insights", label: "Resumen del día" },
];
