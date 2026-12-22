"use client";

import { useState } from "react";
import Image from "next/image";

/**
 * Bank logo on a white plate, since most of them are drawn for light
 * backgrounds. Decorative: the name is always next to it. If the image is
 * missing or fails, the plate shows the bank's initial.
 */
export default function BankLogo({ logo, entidad }: { logo: string | null; entidad: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <span
      aria-hidden="true"
      className="flex h-8 w-[68px] shrink-0 sm:h-11 sm:w-24 items-center justify-center overflow-hidden rounded-md border bg-white p-1 text-sm font-bold"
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
