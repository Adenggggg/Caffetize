import { Link } from "react-router";
import { Coffee, ExternalLink } from "lucide-react";

/** Slim header for staff pages, in place of the customer-facing site header. */
export function AdminHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-espresso text-cream">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/admin" className="flex items-center gap-2 font-display text-lg font-semibold">
          <Coffee className="h-5 w-5 text-butter" aria-hidden />
          Caffetize <span className="font-sans text-sm font-medium text-cream/60">Staff</span>
        </Link>
        <Link
          to="/"
          className="flex items-center gap-1.5 text-sm font-medium text-cream/70 transition-colors hover:text-cream"
        >
          View site <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </header>
  );
}
