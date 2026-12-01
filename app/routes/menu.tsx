import { useMemo } from "react";
import { useSearchParams } from "react-router";
import { Search, X, Check, SearchX } from "lucide-react";
import { Input } from "~/components/ui/input";
import { Button } from "~/components/ui/button";
import { ProductCard } from "~/components/product-card";
import { CATEGORIES, DIETS, MENU, type Category, type Diet } from "~/lib/menu";
import { cn } from "~/lib/utils";

export function meta() {
  return [{ title: "Menu — Caffetize" }];
}

export default function Menu() {
  const [params, setParams] = useSearchParams();
  const category = (params.get("category") as Category | null) ?? "all";
  const q = params.get("q") ?? "";
  const diets = (params.get("diet")?.split(",").filter(Boolean) ?? []) as Diet[];

  const update = (key: string, value: string | null) => {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true }
    );
  };

  const toggleDiet = (d: Diet) => {
    const next = diets.includes(d) ? diets.filter((x) => x !== d) : [...diets, d];
    update("diet", next.join(",") || null);
  };

  const results = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return MENU.filter(
      (i) =>
        (category === "all" || i.category === category) &&
        diets.every((d) => i.diet.includes(d)) &&
        (!needle || `${i.name} ${i.desc} ${i.tag ?? ""}`.toLowerCase().includes(needle))
    );
  }, [category, q, diets.join(",")]);

  const current = CATEGORIES.find((c) => c.id === category);
  const hasFilters = q || diets.length > 0 || category !== "all";

  const tabs = [{ id: "all", label: "All" }, ...CATEGORIES] as const;

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <header className="mb-8">
        <h1 className="mb-2 font-display text-4xl font-semibold sm:text-5xl">
          {current?.label ?? "Our menu"}
        </h1>
        <p className="max-w-xl text-muted-foreground">
          {current?.blurb ?? "Everything we brew and bake, made fresh every day. Tap any item to customize it."}
        </p>
      </header>

      {/* Controls */}
      <div className="sticky top-16 z-30 -mx-4 mb-8 space-y-3 border-b border-border bg-cream/90 px-4 py-3 backdrop-blur-md sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/80 sm:p-4">
        <div role="tablist" aria-label="Categories" className="no-scrollbar -mx-1 flex gap-1.5 overflow-x-auto px-1">
          {tabs.map((t) => {
            const active = category === t.id;
            return (
              <button
                key={t.id}
                role="tab"
                aria-selected={active}
                onClick={() => update("category", t.id === "all" ? null : t.id)}
                className={cn(
                  "shrink-0 rounded-full px-4 py-2 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "bg-espresso text-cream"
                    : "text-espresso/75 hover:bg-caramel-light hover:text-caramel-dark"
                )}
              >
                {t.label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="relative w-full sm:max-w-xs">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe" aria-hidden />
            <label htmlFor="menu-search" className="sr-only">Search the menu</label>
            <Input
              id="menu-search"
              type="search"
              placeholder="Search drinks, pastries…"
              value={q}
              onChange={(e) => update("q", e.target.value || null)}
              className="pl-10 pr-10 [&::-webkit-search-cancel-button]:hidden"
            />
            {q && (
              <button
                onClick={() => update("q", null)}
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-taupe hover:bg-muted hover:text-ink"
                aria-label="Clear search"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div className="no-scrollbar flex gap-2 overflow-x-auto" aria-label="Dietary filters">
            {DIETS.map((d) => {
              const on = diets.includes(d.id);
              return (
                <button
                  key={d.id}
                  aria-pressed={on}
                  onClick={() => toggleDiet(d.id)}
                  className={cn(
                    "flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                    on
                      ? "border-sage bg-sage text-white"
                      : "border-input bg-white text-espresso hover:border-sage hover:text-sage"
                  )}
                >
                  {on && <Check className="h-3.5 w-3.5" aria-hidden />}
                  {d.label}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
        {results.length} {results.length === 1 ? "item" : "items"}
        {hasFilters && (
          <>
            {" · "}
            <button onClick={() => setParams({}, { replace: true })} className="font-semibold text-caramel-dark hover:underline">
              Clear all filters
            </button>
          </>
        )}
      </p>

      {results.length > 0 ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => (
            <ProductCard key={item.slug} item={item} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center rounded-3xl border border-dashed border-input bg-white/60 px-6 py-16 text-center">
          <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-caramel-light text-caramel">
            <SearchX className="h-6 w-6" />
          </span>
          <h2 className="mb-1 font-display text-xl font-semibold">Nothing matches that</h2>
          <p className="mb-5 max-w-sm text-sm text-muted-foreground">
            Try a different search or remove a filter — there's plenty more on the menu.
          </p>
          <Button variant="outline" onClick={() => setParams({}, { replace: true })}>
            Show everything
          </Button>
        </div>
      )}
    </div>
  );
}
