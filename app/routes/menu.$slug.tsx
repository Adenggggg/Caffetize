import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { ChevronLeft, ChevronRight, Clock, ShoppingBag, Check, Flame, Snowflake } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Badge } from "~/components/ui/badge";
import { SmartImage } from "~/components/smart-image";
import { QuantityStepper } from "~/components/quantity-stepper";
import { ProductCard } from "~/components/product-card";
import { useCart } from "~/lib/cart";
import { toast } from "~/lib/toast";
import {
  ADDONS,
  CATEGORIES,
  DIETS,
  GRINDS,
  MENU,
  MILKS,
  SIZES,
  SWEETNESS,
  TEMPS,
  formatPrice,
  getItem,
} from "~/lib/menu";
import { cn } from "~/lib/utils";
import type { Route } from "./+types/menu.$slug";

export function loader({ params }: Route.LoaderArgs) {
  const item = getItem(params.slug);
  if (!item) throw new Response("Not Found", { status: 404, statusText: "We couldn't find that item" });
  return { item };
}

export function meta({ data }: Route.MetaArgs) {
  return [{ title: data ? `${data.item.name} — Caffetize` : "Menu — Caffetize" }];
}

/* ---------- small option controls ---------- */

function OptionGroup({ title, hint, children }: { title: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset className="mb-6">
      <legend className="mb-3 flex w-full items-baseline justify-between text-sm font-semibold">
        {title}
        {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
      </legend>
      {children}
    </fieldset>
  );
}

function Pill({
  selected,
  onClick,
  children,
  extra,
  className,
}: {
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  extra?: number;
  className?: string;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex items-center justify-center gap-1.5 rounded-xl border px-3.5 py-2.5 text-sm font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        selected
          ? "border-caramel bg-caramel-light text-caramel-dark ring-1 ring-caramel"
          : "border-input bg-white text-espresso hover:border-caramel/60",
        className
      )}
    >
      {selected && <Check className="h-3.5 w-3.5" aria-hidden />}
      {children}
      {extra ? <span className="text-xs opacity-70">+{formatPrice(extra)}</span> : null}
    </button>
  );
}

/* ---------- page ---------- */

export default function ProductDetail({ loaderData }: Route.ComponentProps) {
  const { item } = loaderData;
  // Remount state when navigating between products.
  return <ProductView key={item.slug} item={item} />;
}

function ProductView({ item }: { item: NonNullable<ReturnType<typeof getItem>> }) {
  const add = useCart((s) => s.add);
  const navigate = useNavigate();
  const category = CATEGORIES.find((c) => c.id === item.category)!;

  const isDrink = item.kind === "drink";
  const hasMilk = isDrink && item.diet.includes("oat");
  const hasTemp = isDrink && item.temp === "Hot";
  const hasAddons = isDrink && (item.category === "espresso" || item.category === "pinoy");

  const [size, setSize] = useState(0);
  const [milk, setMilk] = useState(0);
  const [sweet, setSweet] = useState("None");
  const [temp, setTemp] = useState("Standard");
  const [addons, setAddons] = useState<number[]>([]);
  const [grind, setGrind] = useState(GRINDS[0]);
  const [warm, setWarm] = useState(true);
  const [qty, setQty] = useState(1);

  const unitPrice =
    item.price +
    (isDrink ? SIZES[size].extra : 0) +
    (hasMilk ? MILKS[milk].extra : 0) +
    (hasAddons ? addons.reduce((n, i) => n + ADDONS[i].extra, 0) : 0);
  const total = unitPrice * qty;

  const summary = (() => {
    if (item.kind === "beans") return grind;
    if (item.kind === "food") return warm ? "Warmed" : "Room temp";
    const parts = [SIZES[size].label.split(" · ")[0]];
    if (hasMilk) parts.push(MILKS[milk].label === "None" ? "No milk" : `${MILKS[milk].label} milk`);
    if (sweet !== "None") parts.push(`${sweet} sweet`);
    if (hasTemp && temp !== "Standard") parts.push(temp);
    addons.forEach((i) => parts.push(ADDONS[i].label));
    return parts.join(" · ");
  })();

  const addToCart = (goToCheckout = false) => {
    add({ slug: item.slug, name: item.name, img: item.img, unitPrice, options: summary }, qty);
    if (goToCheckout) {
      navigate("/checkout");
      return;
    }
    toast({
      title: `${qty} × ${item.name} added`,
      description: summary,
      action: { label: "View order", href: "/checkout" },
    });
  };

  const related = MENU.filter((i) => i.category === item.category && i.slug !== item.slug).slice(0, 3);

  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-6 sm:px-6 md:pb-16">
      <nav aria-label="Breadcrumb" className="mb-6 flex items-center gap-1 text-sm text-muted-foreground">
        <Link to="/menu" className="flex items-center gap-1 rounded-full py-1 pr-2 hover:text-caramel-dark">
          <ChevronLeft className="h-4 w-4" /> Menu
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-50" aria-hidden />
        <Link to={`/menu?category=${category.id}`} className="hover:text-caramel-dark">
          {category.label}
        </Link>
        <ChevronRight className="h-3.5 w-3.5 opacity-50" aria-hidden />
        <span className="truncate font-medium text-ink" aria-current="page">{item.name}</span>
      </nav>

      <div className="grid gap-8 md:grid-cols-2 md:gap-12">
        <div className="md:sticky md:top-24 md:self-start">
          <SmartImage src={item.img} alt={item.name} className="aspect-square rounded-3xl md:aspect-[4/5]" />
        </div>

        <div>
          <div className="mb-3 flex flex-wrap gap-2">
            {item.temp && (
              <Badge variant={item.temp === "Iced" ? "default" : "caramel"}>
                {item.temp === "Iced" ? <Snowflake className="h-3 w-3" /> : <Flame className="h-3 w-3" />}
                {item.temp}
              </Badge>
            )}
            {item.tag && <Badge variant="butter">{item.tag}</Badge>}
            {DIETS.filter((d) => item.diet.includes(d.id)).map((d) => (
              <Badge key={d.id} variant="accent">{d.label}</Badge>
            ))}
          </div>

          <h1 className="mb-3 font-display text-4xl font-semibold sm:text-5xl">{item.name}</h1>
          <p className="mb-4 leading-relaxed text-muted-foreground">{item.long ?? item.desc}</p>
          <p className="mb-8 flex items-center gap-2 text-sm text-sage">
            <Clock className="h-4 w-4" /> Ready for pickup in about 5 minutes
          </p>

          <div className="rounded-3xl border border-border bg-white p-5 sm:p-6">
            {isDrink && (
              <OptionGroup title="Size">
                <div role="radiogroup" aria-label="Size" className="grid grid-cols-3 gap-2">
                  {SIZES.map((s, i) => (
                    <Pill key={s.label} selected={size === i} onClick={() => setSize(i)} className="flex-col gap-0 py-3">
                      <span className="font-semibold">{s.label.split(" · ")[0]}</span>
                      <span className="text-xs opacity-70">
                        {s.label.split(" · ")[1]}
                        {s.extra ? ` · +${formatPrice(s.extra)}` : ""}
                      </span>
                    </Pill>
                  ))}
                </div>
              </OptionGroup>
            )}

            {hasMilk && (
              <OptionGroup title="Milk">
                <div role="radiogroup" aria-label="Milk" className="flex flex-wrap gap-2">
                  {MILKS.map((m, i) => (
                    <Pill key={m.label} selected={milk === i} onClick={() => setMilk(i)} extra={m.extra}>
                      {m.label}
                    </Pill>
                  ))}
                </div>
              </OptionGroup>
            )}

            {isDrink && (
              <OptionGroup title="Sweetness">
                <div role="radiogroup" aria-label="Sweetness" className="grid grid-cols-4 gap-2">
                  {SWEETNESS.map((s) => (
                    <Pill key={s} selected={sweet === s} onClick={() => setSweet(s)} className="px-2">
                      {s}
                    </Pill>
                  ))}
                </div>
              </OptionGroup>
            )}

            {hasTemp && (
              <OptionGroup title="Temperature">
                <div role="radiogroup" aria-label="Temperature" className="grid grid-cols-3 gap-2">
                  {TEMPS.map((t) => (
                    <Pill key={t} selected={temp === t} onClick={() => setTemp(t)} className="px-2">
                      {t}
                    </Pill>
                  ))}
                </div>
              </OptionGroup>
            )}

            {hasAddons && (
              <OptionGroup title="Extras" hint="Optional">
                <div className="flex flex-col gap-2">
                  {ADDONS.map((a, i) => {
                    const on = addons.includes(i);
                    return (
                      <label
                        key={a.label}
                        className={cn(
                          "flex cursor-pointer items-center justify-between rounded-xl border px-4 py-3 text-sm transition-colors",
                          on ? "border-caramel bg-caramel-light/60" : "border-input hover:border-caramel/60"
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={on}
                            onChange={() => setAddons(on ? addons.filter((x) => x !== i) : [...addons, i])}
                            className="h-4 w-4 accent-caramel"
                          />
                          {a.label}
                        </span>
                        <span className="font-medium text-muted-foreground">+{formatPrice(a.extra)}</span>
                      </label>
                    );
                  })}
                </div>
              </OptionGroup>
            )}

            {item.kind === "beans" && (
              <OptionGroup title="Grind" hint="We grind fresh when you order">
                <div role="radiogroup" aria-label="Grind" className="grid grid-cols-2 gap-2">
                  {GRINDS.map((g) => (
                    <Pill key={g} selected={grind === g} onClick={() => setGrind(g)}>
                      {g}
                    </Pill>
                  ))}
                </div>
              </OptionGroup>
            )}

            {item.kind === "food" && (
              <OptionGroup title="Serving">
                <div role="radiogroup" aria-label="Serving" className="grid grid-cols-2 gap-2">
                  <Pill selected={warm} onClick={() => setWarm(true)}>Warmed</Pill>
                  <Pill selected={!warm} onClick={() => setWarm(false)}>Room temp</Pill>
                </div>
              </OptionGroup>
            )}

            <div className="flex items-center justify-between border-t border-border pt-5">
              <QuantityStepper value={qty} onChange={setQty} />
              <div className="text-right">
                <p className="text-xs text-muted-foreground">Total</p>
                <p className="font-display text-3xl font-semibold tabular-nums">{formatPrice(total)}</p>
              </div>
            </div>

            <div className="mt-5 hidden gap-3 md:flex">
              <Button size="lg" className="flex-1" onClick={() => addToCart()}>
                <ShoppingBag className="h-4 w-4" /> Add to order
              </Button>
              <Button size="lg" variant="outline" onClick={() => addToCart(true)}>
                Buy now
              </Button>
            </div>
          </div>
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-16">
          <h2 className="mb-6 font-display text-2xl font-semibold">Pairs well with</h2>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((r) => (
              <ProductCard key={r.slug} item={r} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile sticky add bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-cream/95 p-4 backdrop-blur-md md:hidden">
        <Button size="lg" className="w-full justify-between" onClick={() => addToCart()}>
          <span className="flex items-center gap-2">
            <ShoppingBag className="h-4 w-4" /> Add {qty > 1 ? `${qty} ` : ""}to order
          </span>
          <span className="tabular-nums">{formatPrice(total)}</span>
        </Button>
      </div>
    </div>
  );
}
