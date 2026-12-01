import { Link } from "react-router";
import { CheckCircle2, X } from "lucide-react";
import { useToast } from "~/lib/toast";

export function Toaster() {
  const { toasts, dismiss } = useToast();

  return (
    <div
      aria-live="polite"
      className="pointer-events-none fixed inset-x-4 bottom-24 z-50 flex flex-col items-center gap-2 sm:inset-x-auto sm:right-6 sm:bottom-6 sm:items-end"
    >
      {toasts.map((t) => (
        <div
          key={t.id}
          role="status"
          className="pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-2xl bg-espresso px-4 py-3.5 text-cream shadow-xl shadow-espresso/30 animate-toast-in"
        >
          <CheckCircle2 className="mt-0.5 w-5 h-5 shrink-0 text-butter" aria-hidden />
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">{t.title}</p>
            {t.description && <p className="text-xs text-cream/70 truncate">{t.description}</p>}
          </div>
          {t.action && (
            <Link
              to={t.action.href}
              onClick={() => dismiss(t.id)}
              className="shrink-0 self-center rounded-full bg-butter px-3 py-1.5 text-xs font-bold text-ink hover:bg-white"
            >
              {t.action.label}
            </Link>
          )}
          <button
            onClick={() => dismiss(t.id)}
            className="shrink-0 self-center rounded-full p-1 text-cream/60 hover:bg-white/10 hover:text-cream"
            aria-label="Dismiss notification"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
