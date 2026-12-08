import { useEffect, useState } from "react";
import { Link } from "react-router";
import {
  ArrowRight,
  CheckCircle2,
  Clock,
  CreditCard,
  Gift,
  MapPin,
  ShoppingBag,
  Smartphone,
  Store,
  Coffee,
  Wallet,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { SmartImage } from "~/components/smart-image";
import { QuantityStepper } from "~/components/quantity-stepper";
import { useCart, cartCount, cartSubtotal, VAT_RATE, type CartLine } from "~/lib/cart";
import { formatPrice } from "~/lib/menu";
import { cn } from "~/lib/utils";
import { toast } from "~/lib/toast";
import type { NewOrderInput, Order } from "~/lib/orders";

export function meta() {
  return [{ title: "Your order — Caffetize" }];
}

const PAYMENTS = [
  { id: "gcash", label: "GCash", Icon: Smartphone },
  { id: "maya", label: "Maya", Icon: Wallet },
  { id: "card", label: "Credit / debit card", Icon: CreditCard },
  { id: "cash", label: "Cash at pickup", Icon: Store },
] as const;

const REWARD_DISCOUNT = 50;

function useCartHydrated() {
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    setHydrated(useCart.persist.hasHydrated());
    return useCart.persist.onFinishHydration(() => setHydrated(true));
  }, []);
  return hydrated;
}

function timeSlots() {
  const slots: string[] = [];
  const d = new Date();
  d.setMinutes(Math.ceil((d.getMinutes() + 20) / 15) * 15, 0, 0);
  for (let i = 0; i < 8; i++) {
    slots.push(d.toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }));
    d.setMinutes(d.getMinutes() + 15);
  }
  return slots;
}

function Section({ step, title, children }: { step: number; title: string; children: React.ReactNode }) {
  return (
    <section className="rounded-3xl border border-border bg-white p-5 sm:p-6">
      <h2 className="mb-5 flex items-center gap-3 font-display text-xl font-semibold">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-caramel-light font-sans text-sm font-bold text-caramel-dark">
          {step}
        </span>
        {title}
      </h2>
      {children}
    </section>
  );
}

function ChoiceCard({
  selected,
  onSelect,
  name,
  children,
}: {
  selected: boolean;
  onSelect: () => void;
  name: string;
  children: React.ReactNode;
}) {
  return (
    <label
      className={cn(
        "flex cursor-pointer items-center gap-3 rounded-2xl border px-4 py-3.5 text-sm font-medium transition-all has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring",
        selected ? "border-caramel bg-caramel-light/60 ring-1 ring-caramel" : "border-input hover:border-caramel/60"
      )}
    >
      <input type="radio" name={name} checked={selected} onChange={onSelect} className="sr-only" />
      <span
        className={cn(
          "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
          selected ? "border-caramel" : "border-input"
        )}
        aria-hidden
      >
        {selected && <span className="h-2.5 w-2.5 rounded-full bg-caramel" />}
      </span>
      {children}
    </label>
  );
}

function OrderLine({ line }: { line: CartLine }) {
  const setQty = useCart((s) => s.setQty);
  return (
    <li className="flex gap-4 py-4 first:pt-0 last:pb-0">
      <Link to={`/menu/${line.slug}`} className="shrink-0">
        <SmartImage src={line.img} alt={line.name} className="h-20 w-20 rounded-2xl" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-3">
          <Link to={`/menu/${line.slug}`} className="font-semibold hover:text-caramel-dark">
            {line.name}
          </Link>
          <span className="font-semibold tabular-nums">{formatPrice(line.unitPrice * line.qty)}</span>
        </div>
        <p className="mb-2 truncate text-sm text-muted-foreground">{line.options}</p>
        <div className="mt-auto flex items-center justify-between">
          <QuantityStepper
            size="sm"
            value={line.qty}
            onChange={(n) => setQty(line.id, n)}
            min={0}
            allowRemove
            label={`Quantity of ${line.name}`}
          />
          {line.qty > 1 && (
            <span className="text-xs text-muted-foreground">{formatPrice(line.unitPrice)} each</span>
          )}
        </div>
      </div>
    </li>
  );
}

export default function Checkout() {
  const hydrated = useCartHydrated();
  const lines = useCart((s) => s.lines);
  const count = useCart(cartCount);
  const subtotal = useCart(cartSubtotal);
  const clear = useCart((s) => s.clear);

  const [when, setWhen] = useState<"asap" | "later">("asap");
  const [slot, setSlot] = useState("");
  const [slots, setSlots] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [payment, setPayment] = useState<(typeof PAYMENTS)[number]["id"]>("gcash");
  const [useRewards, setUseRewards] = useState(false);
  const [error, setError] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [placed, setPlaced] = useState<null | { number: string; pickup: string; total: number; name: string }>(null);

  // Time slots depend on the clock, so compute them on the client only.
  useEffect(() => {
    const s = timeSlots();
    setSlots(s);
    setSlot(s[0]);
  }, []);

  const discount = useRewards ? Math.min(REWARD_DISCOUNT, subtotal) : 0;
  const total = subtotal - discount;
  // Prices are VAT-inclusive; show the VAT portion for transparency.
  const vat = total - total / (1 + VAT_RATE);

  const placeOrder = async () => {
    if (submitting) return;
    if (!name.trim()) {
      setError(true);
      document.getElementById("order-name")?.focus();
      return;
    }
    const pickup = when === "asap" ? "in about 10 minutes" : `at ${slot}`;
    const payload: NewOrderInput = {
      customerName: name.trim(),
      pickup,
      payment,
      useRewards,
      lines: lines.map(({ slug, name, options, unitPrice, qty }) => ({ slug, name, options, unitPrice, qty })),
    };

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const body = (await res.json().catch(() => ({}))) as { order?: Order; error?: string };
      if (!res.ok || !body.order) throw new Error(body.error ?? "We couldn't place your order.");

      setPlaced({
        number: body.order.number,
        pickup,
        total: body.order.total,
        name: body.order.customerName,
      });
      clear();
      window.scrollTo({ top: 0 });
    } catch (err) {
      toast({
        title: "Order not placed",
        description: err instanceof Error ? err.message : "Please try again in a moment.",
      });
    } finally {
      setSubmitting(false);
    }
  };

  /* ---------- confirmation ---------- */
  if (placed) {
    return (
      <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-20 text-center animate-fade-up">
        <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-sage-light text-sage">
          <CheckCircle2 className="h-10 w-10" />
        </span>
        <h1 className="mb-2 font-display text-4xl font-semibold">Thanks, {placed.name}!</h1>
        <p className="mb-8 text-muted-foreground">
          Your order is being prepared and will be ready {placed.pickup}.
        </p>
        <div className="mb-8 w-full rounded-3xl border border-border bg-white p-6 text-left">
          <div className="mb-4 flex justify-between">
            <span className="text-sm text-muted-foreground">Order number</span>
            <span className="font-display text-2xl font-semibold">#{placed.number}</span>
          </div>
          <div className="mb-4 flex items-start gap-3 text-sm">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-caramel" />
            <span>88 Maginhawa St., Quezon City — pick up at the counter</span>
          </div>
          <div className="flex justify-between border-t border-border pt-4 text-sm">
            <span className="text-muted-foreground">Total paid</span>
            <span className="font-semibold">{formatPrice(placed.total)}</span>
          </div>
        </div>
        <Button asChild size="lg">
          <Link to="/menu">Order something else</Link>
        </Button>
      </div>
    );
  }

  /* ---------- loading / empty ---------- */
  if (!hydrated) {
    return (
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6" aria-busy>
        <div className="mb-8 h-10 w-56 animate-pulse rounded-full bg-muted" />
        <div className="h-64 animate-pulse rounded-3xl bg-muted" />
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="mx-auto flex max-w-md flex-col items-center px-4 py-24 text-center">
        <span className="mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-caramel-light text-caramel">
          <ShoppingBag className="h-9 w-9" />
        </span>
        <h1 className="mb-2 font-display text-3xl font-semibold">Your order is empty</h1>
        <p className="mb-8 text-muted-foreground">
          Find something warm (or iced) on the menu — it'll be ready in minutes.
        </p>
        <Button asChild size="lg">
          <Link to="/menu">
            Browse the menu <ArrowRight className="h-4 w-4" />
          </Link>
        </Button>
      </div>
    );
  }

  /* ---------- checkout ---------- */
  return (
    <div className="mx-auto max-w-6xl px-4 pb-32 pt-10 sm:px-6 lg:pb-16">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-2">
        <h1 className="font-display text-4xl font-semibold">Checkout</h1>
        <Link to="/menu" className="text-sm font-semibold text-caramel-dark hover:underline">
          + Add more items
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
        <div className="space-y-6">
          <Section step={1} title={`Your order (${count})`}>
            <ul className="divide-y divide-border">
              {lines.map((l) => (
                <OrderLine key={l.id} line={l} />
              ))}
            </ul>
          </Section>

          <Section step={2} title="Pickup">
            <div className="mb-5 flex items-start gap-3 rounded-2xl bg-muted px-4 py-3.5">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-caramel" aria-hidden />
              <div className="text-sm">
                <p className="font-semibold">88 Maginhawa St.</p>
                <p className="text-muted-foreground">Teachers Village, Quezon City · 1.2 km away</p>
              </div>
            </div>

            <p className="mb-2 text-sm font-semibold">When?</p>
            <div className="mb-3 grid gap-2 sm:grid-cols-2">
              <ChoiceCard name="when" selected={when === "asap"} onSelect={() => setWhen("asap")}>
                <span>
                  As soon as possible
                  <span className="block text-xs font-normal text-muted-foreground">About 10 minutes</span>
                </span>
              </ChoiceCard>
              <ChoiceCard name="when" selected={when === "later"} onSelect={() => setWhen("later")}>
                <span>
                  Schedule for later
                  <span className="block text-xs font-normal text-muted-foreground">Pick a time today</span>
                </span>
              </ChoiceCard>
            </div>
            {when === "later" && slots.length > 0 && (
              <div className="no-scrollbar mb-5 flex gap-2 overflow-x-auto animate-fade-up" role="radiogroup" aria-label="Pickup time">
                {slots.map((s) => (
                  <button
                    key={s}
                    role="radio"
                    aria-checked={slot === s}
                    onClick={() => setSlot(s)}
                    className={cn(
                      "flex shrink-0 items-center gap-1.5 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                      slot === s
                        ? "border-espresso bg-espresso text-cream"
                        : "border-input bg-white hover:border-caramel"
                    )}
                  >
                    <Clock className="h-3.5 w-3.5" aria-hidden /> {s}
                  </button>
                ))}
              </div>
            )}

            <label htmlFor="order-name" className="mb-2 mt-5 block text-sm font-semibold">
              Name for the order
            </label>
            <Input
              id="order-name"
              placeholder="So we can call you when it's ready"
              value={name}
              autoComplete="given-name"
              onChange={(e) => {
                setName(e.target.value);
                if (error) setError(false);
              }}
              aria-invalid={error}
              aria-describedby={error ? "order-name-error" : undefined}
              className="rounded-xl"
            />
            {error && (
              <p id="order-name-error" className="mt-2 text-sm text-red-700">
                Please add a name so we know whose order it is.
              </p>
            )}
          </Section>

          <Section step={3} title="Payment">
            <div className="grid gap-2 sm:grid-cols-2">
              {PAYMENTS.map(({ id, label, Icon }) => (
                <ChoiceCard key={id} name="payment" selected={payment === id} onSelect={() => setPayment(id)}>
                  <Icon className="h-4 w-4 text-espresso/70" aria-hidden />
                  {label}
                </ChoiceCard>
              ))}
            </div>
          </Section>
        </div>

        {/* Summary */}
        <aside className="space-y-4 lg:sticky lg:top-24">
          <div className="rounded-3xl border border-border bg-white p-6">
            <h2 className="mb-5 font-display text-xl font-semibold">Summary</h2>

            <label className="mb-5 flex cursor-pointer items-center justify-between gap-3 rounded-2xl bg-butter-light px-4 py-3">
              <span className="flex items-center gap-3 text-sm">
                <Gift className="h-5 w-5 shrink-0 text-caramel" aria-hidden />
                <span>
                  Use 150 points
                  <span className="block text-xs text-muted-foreground">Save {formatPrice(REWARD_DISCOUNT)} on this order</span>
                </span>
              </span>
              <input type="checkbox" checked={useRewards} onChange={(e) => setUseRewards(e.target.checked)} className="peer sr-only" />
              <span
                aria-hidden
                className="relative h-6 w-11 shrink-0 rounded-full bg-ink/15 transition-colors peer-checked:bg-caramel peer-focus-visible:ring-2 peer-focus-visible:ring-ring after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5"
              />
            </label>

            <dl className="space-y-2 text-sm">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Subtotal</dt>
                <dd className="tabular-nums">{formatPrice(subtotal)}</dd>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-sage font-medium">
                  <dt>Rewards</dt>
                  <dd className="tabular-nums">−{formatPrice(discount)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">VAT (12%, included)</dt>
                <dd className="tabular-nums text-muted-foreground">{formatPrice(vat)}</dd>
              </div>
              <div className="flex items-baseline justify-between border-t border-border pt-4">
                <dt className="font-display text-lg">Total</dt>
                <dd className="font-display text-3xl font-semibold tabular-nums">{formatPrice(total)}</dd>
              </div>
            </dl>

            <Button size="lg" className="mt-6 hidden w-full justify-between lg:flex" onClick={placeOrder} disabled={submitting}>
              {submitting ? "Placing order…" : "Place order"}
              <span className="flex items-center gap-2 tabular-nums">
                {formatPrice(total)} <ArrowRight className="h-4 w-4" />
              </span>
            </Button>
          </div>
          <p className="flex items-center justify-center gap-2 text-center text-xs text-muted-foreground">
            <Coffee className="h-3.5 w-3.5" aria-hidden /> You'll get a text when your order is ready.
          </p>
        </aside>
      </div>

      {/* Mobile sticky place-order bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-cream/95 p-4 backdrop-blur-md lg:hidden">
        <Button size="lg" className="w-full justify-between" onClick={placeOrder} disabled={submitting}>
          {submitting ? "Placing order…" : "Place order"}
          <span className="flex items-center gap-2 tabular-nums">
            {formatPrice(total)} <ArrowRight className="h-4 w-4" />
          </span>
        </Button>
      </div>
    </div>
  );
}
