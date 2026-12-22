import { ArrowUpRight } from "lucide-react";

/** Bank or wallet name, linked to its official site when there is one. */
export default function EntityName({ nombre, href }: { nombre: string; href?: string }) {
  if (!href) return nombre;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      title={`Ir al sitio oficial de ${nombre}`}
      className="rounded-sm underline-offset-4 hover:underline"
    >
      {nombre}
      <ArrowUpRight aria-hidden="true" size={13} className="ml-0.5 inline-block align-baseline opacity-60" />
      <span className="sr-only"> (abre en otra pestaña)</span>
    </a>
  );
}
