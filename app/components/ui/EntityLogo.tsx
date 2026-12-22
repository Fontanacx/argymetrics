"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * Logo of a bank or wallet on a white plate, since most of them are drawn for light
 * backgrounds. Decorative: the name is always next to it. If the image is
 * missing or fails, the plate shows the entity's initial.
 */
export default function EntityLogo({
  logo,
  entidad,
  compact = false,
}: {
  logo: string | null;
  entidad: string;
  /** Square plate, for icon-shaped logos. */
  compact?: boolean;
}) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      aria-hidden="true"
      className={`flex h-8 shrink-0 ${compact ? "w-8 sm:h-10 sm:w-10" : "w-[68px] sm:h-11 sm:w-24"} items-center justify-center overflow-hidden rounded-md border bg-white p-1 text-sm font-bold`}
      style={{ borderColor: "var(--border-subtle)", color: "var(--brand-navy)" }}
    >
      {logo && !failed ? (
        <Image
          src={logo}
          alt=""
          width={88}
          height={36}
          className="h-full w-full object-contain"
          onError={() => setFailed(true)}
        />
      ) : (
        entidad.replace(/^Banco (de |del )?/, "").charAt(0)
      )}
    </span>
  );
}
