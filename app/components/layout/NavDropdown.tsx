"use client";

import { useEffect, useId, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import Link from "next/link";
import type { NavGroup } from "./navigation";

/**
 * Desktop group of links behind a button. It closes with Escape, by clicking or
 * tabbing outside, and after choosing a link.
 */
export default function NavDropdown({ group, pathname }: { group: NavGroup; pathname: string }) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const active = group.items.some((item) => item.href === pathname);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (event.target instanceof Node && !containerRef.current?.contains(event.target)) setOpen(false);
    };
    // On the document, because Safari does not focus a clicked button.
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      buttonRef.current?.focus();
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div
      ref={containerRef}
      className="relative"
      onBlur={(event) => {
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(!open)}
        className={`nav-link${active ? " is-active" : ""}`}
      >
        {group.label}
        <ChevronDown
          aria-hidden="true"
          size={15}
          className={`transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>

      <div id={panelId} hidden={!open} className="nav-panel">
        <ul className={`grid gap-1 ${group.items.length > 4 ? "w-[560px] grid-cols-2" : "w-[330px]"}`}>
          {group.items.map(({ href, label, description, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={href === pathname ? "page" : undefined}
                onClick={() => setOpen(false)}
                className="nav-panel-link"
              >
                <span className="nav-panel-icon" aria-hidden="true">
                  <Icon size={17} />
                </span>
                <span>
                  <span className="block text-sm font-semibold">{label}</span>
                  <span className="block text-xs" style={{ color: "var(--text-muted)" }}>
                    {description}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
