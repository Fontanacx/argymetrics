import Link from "next/link";
import CardStylePicker from "../dashboard/CardStylePicker";
import { NAV_GROUPS, NAV_LINKS } from "./navigation";

interface MobileMenuProps {
  id: string;
  pathname: string;
  isHome: boolean;
  onNavigate: () => void;
}

/** Full-width menu for phones and tablets, with the links grouped by topic. */
export default function MobileMenu({ id, pathname, isHome, onNavigate }: MobileMenuProps) {
  return (
    <div id={id} className="nav-mobile lg:hidden">
      <ul className="grid grid-cols-2 gap-2">
        {NAV_LINKS.map(({ href, label }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={href === pathname ? "page" : undefined}
              onClick={onNavigate}
              className="nav-mobile-highlight"
            >
              {label}
            </Link>
          </li>
        ))}
      </ul>

      {NAV_GROUPS.map((group) => (
        <section key={group.label} className="mt-5">
          <h2 className="px-2 text-xs font-semibold" style={{ color: "var(--text-muted)" }}>
            {group.label}
          </h2>
          <ul className="mt-1 grid grid-cols-1 sm:grid-cols-2">
            {group.items.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={href === pathname ? "page" : undefined}
                  onClick={onNavigate}
                  className="nav-panel-link items-center py-2"
                >
                  <span className="nav-panel-icon" aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <span className="text-sm font-medium">{label}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}

      {isHome && (
        <div className="mt-4 border-t pt-3" style={{ borderColor: "var(--border-subtle)" }}>
          <CardStylePicker showLabel />
        </div>
      )}
    </div>
  );
}
