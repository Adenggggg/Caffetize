import { useEffect, useMemo } from "react";
import { Form, data, useFetcher, useRevalidator, useSearchParams } from "react-router";
import { ArrowRight, ClipboardList, Clock, LogOut, RefreshCw, Search, Wallet, X } from "lucide-react";
import type { Route } from "./+types/admin";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { requireStaff } from "~/lib/admin-auth.server";
import { listOrders, updateOrderStatus } from "~/lib/orders.server";
import {
  NEXT_STATUS,
  ORDER_STATUSES,
  PAYMENT_LABELS,
  isOrderStatus,
  type Order,
  type OrderStatus,
} from "~/lib/orders";
import { formatPrice } from "~/lib/menu";
import { cn } from "~/lib/utils";

export function meta() {
  return [{ title: "Orders — Caffetize staff" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireStaff(request);
  return { orders: await listOrders() };
}

export async function action({ request }: Route.ActionArgs) {
  await requireStaff(request);
  const form = await request.formData();
  const id = String(form.get("id") ?? "");
  const status = form.get("status");
  if (!id || !isOrderStatus(status)) {
    return data({ error: "Invalid status update" }, { status: 400 });
  }
  const order = await updateOrderStatus(id, status);
  if (!order) return data({ error: "Order not found" }, { status: 404 });
  return { order };
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-butter-light text-espresso",
  preparing: "bg-caramel-light text-caramel-dark",
  ready: "bg-sage-light text-sage",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-red-50 text-red-700",
};

const OPEN_STATUSES: OrderStatus[] = ["new", "preparing", "ready"];

const FILTERS: { id: string; label: string }[] = [
  { id: "open", label: "Open" },
  ...ORDER_STATUSES,
  { id: "all", label: "All" },
];

const REFRESH_MS = 15_000;

/** Re-fetch orders periodically while the tab is visible so new orders appear on their own. */
function useAutoRefresh() {
  const revalidator = useRevalidator();
  useEffect(() => {
    const tick = () => {
      if (document.visibilityState === "visible" && revalidator.state === "idle") revalidator.revalidate();
    };
    const id = setInterval(tick, REFRESH_MS);
    document.addEventListener("visibilitychange", tick);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", tick);
    };
  }, [revalidator]);
  return revalidator;
}

const statusLabel = (s: OrderStatus) => ORDER_STATUSES.find((x) => x.id === s)?.label ?? s;

function isToday(iso: string) {
  return new Date(iso).toDateString() === new Date().toDateString();
}

function timeAgo(iso: string) {
  const mins = Math.round((Date.now() - new Date(iso).getTime()) / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins} min ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} hr ago`;
  return new Date(iso).toLocaleDateString();
}

export default function AdminOrders({ loaderData }: Route.ComponentProps) {
  const { orders } = loaderData;
  const revalidator = useAutoRefresh();
  const [params, setParams] = useSearchParams();
  const filter = params.get("status") ?? "open";
  const q = params.get("q") ?? "";

  const today = orders.filter((o) => isToday(o.createdAt) && o.status !== "cancelled");
  const open = orders.filter((o) => OPEN_STATUSES.includes(o.status));
  const revenue = today.reduce((n, o) => n + o.total, 0);

  const counts = useMemo(() => {
    const c: Record<string, number> = { all: orders.length, open: open.length };
    for (const o of orders) c[o.status] = (c[o.status] ?? 0) + 1;
    return c;
  }, [orders, open.length]);

  const visible = useMemo(() => {
    const needle = q.trim().toLowerCase().replace(/^#/, "");
    return orders.filter((o) => {
      if (filter === "open" ? !OPEN_STATUSES.includes(o.status) : filter !== "all" && o.status !== filter) {
        return false;
      }
      if (!needle) return true;
      return (
        o.number.includes(needle) ||
        o.customerName.toLowerCase().includes(needle) ||
        o.lines.some((l) => l.name.toLowerCase().includes(needle))
      );
    });
  }, [orders, filter, q]);

  const update = (key: string, value: string | null) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(key, value);
        else next.delete(key);
        return next;
      },
      { replace: true, preventScrollReset: true }
    );

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-caramel-dark">Staff</p>
          <h1 className="font-display text-4xl font-semibold">Customer orders</h1>
        </div>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => revalidator.revalidate()}
            disabled={revalidator.state !== "idle"}
          >
            <RefreshCw className={cn("h-4 w-4", revalidator.state !== "idle" && "animate-spin")} aria-hidden />
            Refresh
          </Button>
          <Form method="post" action="/admin/logout">
            <Button variant="outline" size="sm" type="submit">
              <LogOut className="h-4 w-4" aria-hidden /> Sign out
            </Button>
          </Form>
        </div>
      </div>

      <dl className="mb-8 grid gap-3 sm:grid-cols-3">
        <Stat icon={ClipboardList} label="Open orders" value={String(open.length)} />
        <Stat icon={Clock} label="Orders today" value={String(today.length)} />
        <Stat icon={Wallet} label="Sales today" value={formatPrice(revenue)} />
      </dl>

      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div role="tablist" aria-label="Filter by status" className="flex gap-2 overflow-x-auto pb-1">
          {FILTERS.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                role="tab"
                aria-selected={active}
                onClick={() => update("status", f.id === "open" ? null : f.id)}
                className={cn(
                  "flex shrink-0 items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors",
                  active ? "border-espresso bg-espresso text-cream" : "border-input bg-white hover:border-caramel"
                )}
              >
                {f.label}
                <span className={cn("tabular-nums text-xs", active ? "text-cream/70" : "text-muted-foreground")}>
                  {counts[f.id] ?? 0}
                </span>
              </button>
            );
          })}
        </div>
        <div className="relative lg:w-72">
          <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-taupe" aria-hidden />
          <label htmlFor="order-search" className="sr-only">Search orders</label>
          <Input
            id="order-search"
            type="search"
            placeholder="Order #, name or item"
            value={q}
            onChange={(e) => update("q", e.target.value || null)}
            className="pl-10"
          />
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">New orders from the website will show up here.</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold">No matching orders</p>
          <p className="mt-1 text-sm text-muted-foreground">Try a different status or search.</p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {visible.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </ul>
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value }: { icon: typeof Clock; label: string; value: string }) {
  return (
    <div className="flex items-center gap-4 rounded-2xl border border-border bg-white p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-caramel-light text-caramel-dark">
        <Icon className="h-5 w-5" aria-hidden />
      </span>
      <div>
        <dt className="text-sm text-muted-foreground">{label}</dt>
        <dd className="font-display text-2xl font-semibold tabular-nums">{value}</dd>
      </div>
    </div>
  );
}

function OrderCard({ order: o }: { order: Order }) {
  const fetcher = useFetcher<typeof action>();
  // Show the new status straight away while the update is in flight.
  const pending = fetcher.formData?.get("status");
  const status = isOrderStatus(pending) ? pending : o.status;
  const next = NEXT_STATUS[status];
  const closed = status === "completed" || status === "cancelled";

  return (
    <li className="flex flex-col rounded-3xl border border-border bg-white p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-2xl font-semibold">#{o.number}</p>
          <p className="text-sm font-medium">{o.customerName}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", STATUS_STYLE[status])}>
          {statusLabel(status)}
        </span>
      </div>

      <div className="mb-4 flex flex-wrap gap-2 text-xs">
        <Badge>
          <Clock className="h-3 w-3" aria-hidden /> Pickup {o.pickup}
        </Badge>
        <Badge>{PAYMENT_LABELS[o.payment]}</Badge>
        <Badge variant="glass">
          <time dateTime={o.createdAt} title={new Date(o.createdAt).toLocaleString()}>
            {timeAgo(o.createdAt)}
          </time>
        </Badge>
      </div>

      <ul className="mb-4 space-y-2 border-y border-border py-3 text-sm">
        {o.lines.map((l, i) => (
          <li key={i} className="flex justify-between gap-3">
            <span>
              <span className="font-semibold tabular-nums">{l.qty}×</span> {l.name}
              {l.options && <span className="block text-xs text-muted-foreground">{l.options}</span>}
            </span>
            <span className="tabular-nums text-muted-foreground">{formatPrice(l.unitPrice * l.qty)}</span>
          </li>
        ))}
      </ul>

      <div className="mt-auto flex items-baseline justify-between">
        <span className="text-sm text-muted-foreground">
          Total{o.discount > 0 && ` (−${formatPrice(o.discount)} rewards)`}
        </span>
        <span className="font-display text-xl font-semibold tabular-nums">{formatPrice(o.total)}</span>
      </div>

      {!closed && (
        <fetcher.Form method="post" className="mt-4 flex gap-2">
          <input type="hidden" name="id" value={o.id} />
          {next && (
            <Button type="submit" name="status" value={next} variant="dark" size="sm" className="flex-1">
              Mark {statusLabel(next).toLowerCase()} <ArrowRight className="h-4 w-4" aria-hidden />
            </Button>
          )}
          <Button
            type="submit"
            name="status"
            value="cancelled"
            variant="outline"
            size="sm"
            onClick={(e) => {
              if (!confirm(`Cancel order #${o.number} for ${o.customerName}?`)) e.preventDefault();
            }}
          >
            <X className="h-4 w-4" aria-hidden /> Cancel
          </Button>
        </fetcher.Form>
      )}
      {fetcher.data && "error" in fetcher.data && (
        <p className="mt-2 text-sm text-red-700">{fetcher.data.error}</p>
      )}
    </li>
  );
}
