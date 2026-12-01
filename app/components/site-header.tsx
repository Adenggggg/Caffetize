import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { Coffee, Menu as MenuIcon, ShoppingBag, X } from "lucide-react";
import { useCart, cartCount } from "~/lib/cart";
import { cn } from "~/lib/utils";

const NAV = [
  { label: "Home", href: "/" },
  { label: "Menu", href: "/menu" },
  { label: "Our Story", href: "/#story" },
  { label: "Visit", href: "/#visit" },
];

function isActive(href: string, pathname: string, hash: string) {
  const [path, h] = href.split("#");
  if (h) return pathname === path && hash === `#${h}`;
  if (path === "/") return pathname === "/" && !hash;
  return pathname.startsWith(path);
}

export function SiteHeader() {
  const { pathname, hash } = useLocation();
  const count = useCart(cartCount);
  const [open, setOpen] = useState(false);

  // Close the mobile menu whenever the route changes.
  useEffect(() => setOpen(false), [pathname, hash]);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-cream/85 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2.5 font-display text-xl font-semibold">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-caramel text-white shadow-sm shadow-caramel/30">
            <Coffee className="h-5 w-5" aria-hidden />
          </span>
          Caffetize
        </Link>

        <nav className="hidden md:flex items-center gap-1 text-sm font-medium" aria-label="Main">
          {NAV.map((item) => {
            const active = isActive(item.href, pathname, hash);
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-2 transition-colors",
                  active ? "bg-caramel-light text-caramel-dark" : "text-espresso/75 hover:bg-muted hover:text-ink"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/checkout"
            className="relative flex items-center gap-2 rounded-full bg-espresso px-4 h-10 text-sm font-semibold text-cream transition-colors hover:bg-ink"
            aria-label={`View order, ${count} ${count === 1 ? "item" : "items"}`}
          >
            <ShoppingBag className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">Order</span>
            <span
              className={cn(
                "flex h-5 min-w-5 items-center justify-center rounded-full px-1.5 text-[11px] font-bold tabular-nums",
                count > 0 ? "bg-butter text-ink" : "bg-white/15 text-cream/80"
              )}
            >
              {count}
            </span>
          </Link>
          <button
            className="md:hidden flex h-10 w-10 items-center justify-center rounded-full hover:bg-muted"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          id="mobile-nav"
          aria-label="Mobile"
          className="md:hidden border-t border-border bg-cream px-4 pb-4 pt-2 animate-fade-up"
        >
          {NAV.map((item) => {
            const active = isActive(item.href, pathname, hash);
            return (
              <Link
                key={item.href}
                to={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "block rounded-xl px-4 py-3 text-base font-medium",
                  active ? "bg-caramel-light text-caramel-dark" : "text-espresso hover:bg-muted"
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
