import { Form } from "react-router";
import { ClipboardList, Clock, LogOut, Wallet } from "lucide-react";
import type { Route } from "./+types/admin";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { requireStaff } from "~/lib/admin-auth.server";
import { listOrders } from "~/lib/orders.server";
import { ORDER_STATUSES, PAYMENT_LABELS, type Order, type OrderStatus } from "~/lib/orders";
import { formatPrice } from "~/lib/menu";
import { cn } from "~/lib/utils";

export function meta() {
  return [{ title: "Orders — Caffetize staff" }, { name: "robots", content: "noindex" }];
}

export async function loader({ request }: Route.LoaderArgs) {
  await requireStaff(request);
  return { orders: await listOrders() };
}

const STATUS_STYLE: Record<OrderStatus, string> = {
  new: "bg-butter-light text-espresso",
  preparing: "bg-caramel-light text-caramel-dark",
  ready: "bg-sage-light text-sage",
  completed: "bg-muted text-muted-foreground",
  cancelled: "bg-red-50 text-red-700",
};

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
  const today = orders.filter((o) => isToday(o.createdAt) && o.status !== "cancelled");
  const open = orders.filter((o) => o.status === "new" || o.status === "preparing" || o.status === "ready");
  const revenue = today.reduce((n, o) => n + o.total, 0);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-caramel-dark">Staff</p>
          <h1 className="font-display text-4xl font-semibold">Customer orders</h1>
        </div>
        <Form method="post" action="/admin/logout">
          <Button variant="outline" size="sm" type="submit">
            <LogOut className="h-4 w-4" aria-hidden /> Sign out
          </Button>
        </Form>
      </div>

      <dl className="mb-8 grid gap-3 sm:grid-cols-3">
        <Stat icon={ClipboardList} label="Open orders" value={String(open.length)} />
        <Stat icon={Clock} label="Orders today" value={String(today.length)} />
        <Stat icon={Wallet} label="Sales today" value={formatPrice(revenue)} />
      </dl>

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-white px-6 py-16 text-center">
          <p className="font-display text-xl font-semibold">No orders yet</p>
          <p className="mt-1 text-sm text-muted-foreground">New orders from the website will show up here.</p>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2">
          {orders.map((o) => (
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
  return (
    <li className="flex flex-col rounded-3xl border border-border bg-white p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div>
          <p className="font-display text-2xl font-semibold">#{o.number}</p>
          <p className="text-sm font-medium">{o.customerName}</p>
        </div>
        <span className={cn("rounded-full px-2.5 py-1 text-xs font-semibold", STATUS_STYLE[o.status])}>
          {statusLabel(o.status)}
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
    </li>
  );
}
