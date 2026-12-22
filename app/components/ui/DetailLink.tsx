import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import Link from "next/link";

/**
 * Card title that links to its detail page (chart and history).
 * Prefetch is off: the dashboard shows dozens of these at once.
 */
export default function DetailLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      href={href}
      prefetch={false}
      title="Ver gráfico e histórico"
      className="inline-flex items-center gap-0.5 rounded-sm underline-offset-4 hover:underline"
    >
      {children}
      <ChevronRight aria-hidden="true" size={14} className="shrink-0 opacity-60" />
    </Link>
  );
}
