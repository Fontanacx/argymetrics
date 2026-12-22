"use client";

import { useEffect, useId, useState } from "react";
import { Menu, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "../ThemeToggle";
import CardStylePicker from "../dashboard/CardStylePicker";
import BrandLogo from "./BrandLogo";
import MobileMenu from "./MobileMenu";
import NavDropdown from "./NavDropdown";
import { NAV_GROUPS, NAV_LINKS } from "./navigation";

/**
 * Sticky navbar: brand, grouped navigation and display preferences.
 *
 * `isHome` is explicit instead of read from `usePathname`: when Vercel
 * regenerates the static home, the server pathname is not "/" and the card
 * style picker was missing from the HTML (hydration mismatch). The pathname
 * only marks the current link.
 */
export default function Navbar({ isHome = false }: { isHome?: boolean }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const pathname = usePathname();
  const menuId = useId();

  useEffect(() => {
    if (!isMenuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      // An open dialog (card style picker) handles its own Escape.
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) setIsMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [isMenuOpen]);

  return (
    <nav aria-label="Principal" className="navbar">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-6 px-4 sm:px-6">
        <Link href="/" className="navbar-brand" aria-label="ArgyMetrics, inicio">
          <span className="navbar-brand-mark">
            <BrandLogo variant="mark" alt="" priority className="h-full w-full object-contain" sizes="28px" />
          </span>
          <span>
            Argy<span className="navbar-brand-accent">Metrics</span>
          </span>
        </Link>

        <div className="hidden flex-1 items-center gap-1 lg:flex">
          {NAV_GROUPS.map((group) => (
            <NavDropdown key={group.label} group={group} pathname={pathname} />
          ))}
          {NAV_LINKS.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={href === pathname ? "page" : undefined}
              className={`nav-link${href === pathname ? " is-active" : ""}`}
            >
              {label}
            </Link>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-1">
          {isHome && (
            <div className="hidden lg:block">
              <CardStylePicker />
            </div>
          )}
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-expanded={isMenuOpen}
            aria-controls={menuId}
            aria-label={isMenuOpen ? "Cerrar menú" : "Abrir menú"}
            className="nav-icon-button flex lg:hidden"
          >
            {isMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <MobileMenu
          id={menuId}
          pathname={pathname}
          isHome={isHome}
          onNavigate={() => setIsMenuOpen(false)}
        />
      )}
    </nav>
  );
}
