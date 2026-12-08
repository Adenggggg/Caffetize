import { promises as fs } from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { MENU } from "~/lib/menu";
import type { NewOrderInput, Order, OrderStatus } from "~/lib/orders";

/**
 * A tiny file-backed order store. Good enough for a single café server;
 * swap for a real database when running more than one instance.
 */
const DATA_FILE = process.env.ORDERS_FILE ?? path.join(process.cwd(), "data", "orders.json");

/** Must match the checkout page's reward discount. */
export const REWARD_DISCOUNT = 50;

let cache: Order[] | null = null;
// Serialise writes so concurrent requests can't clobber each other.
let queue: Promise<unknown> = Promise.resolve();

async function load(): Promise<Order[]> {
  if (cache) return cache;
  try {
    cache = JSON.parse(await fs.readFile(DATA_FILE, "utf8")) as Order[];
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== "ENOENT") throw err;
    cache = [];
  }
  return cache;
}

async function save(orders: Order[]) {
  await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
  const tmp = `${DATA_FILE}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(orders, null, 2));
  await fs.rename(tmp, DATA_FILE);
  cache = orders;
}

function withLock<T>(fn: () => Promise<T>): Promise<T> {
  const run = queue.then(fn, fn);
  queue = run.catch(() => undefined);
  return run;
}

export async function listOrders(): Promise<Order[]> {
  const orders = await load();
  return [...orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export class OrderValidationError extends Error {}

export function createOrder(input: NewOrderInput): Promise<Order> {
  return withLock(async () => {
    const name = input.customerName.trim().slice(0, 60);
    if (!name) throw new OrderValidationError("Please add a name for the order.");
    if (!input.lines.length) throw new OrderValidationError("Your order is empty.");

    // Never trust client prices: re-price each line from the menu.
    const lines = input.lines.map((l) => {
      const item = MENU.find((m) => m.slug === l.slug);
      if (!item) throw new OrderValidationError(`Unknown item: ${l.slug}`);
      const qty = Math.max(1, Math.min(99, Math.floor(Number(l.qty) || 0)));
      // Options can add to the base price (size, extra shots), so keep the
      // client's unit price only when it's not below the menu price.
      const unitPrice = Math.max(item.price, Number(l.unitPrice) || 0);
      return { slug: item.slug, name: item.name, options: String(l.options ?? "").slice(0, 200), unitPrice, qty };
    });

    const subtotal = lines.reduce((n, l) => n + l.unitPrice * l.qty, 0);
    const discount = input.useRewards ? Math.min(REWARD_DISCOUNT, subtotal) : 0;
    const now = new Date().toISOString();
    const orders = await load();

    const order: Order = {
      id: randomUUID(),
      number: nextNumber(orders),
      customerName: name,
      pickup: input.pickup.slice(0, 60),
      payment: input.payment,
      lines,
      subtotal,
      discount,
      total: subtotal - discount,
      status: "new",
      createdAt: now,
      updatedAt: now,
    };
    await save([...orders, order]);
    return order;
  });
}

export function updateOrderStatus(id: string, status: OrderStatus): Promise<Order | null> {
  return withLock(async () => {
    const orders = await load();
    const existing = orders.find((o) => o.id === id);
    if (!existing) return null;
    const updated = { ...existing, status, updatedAt: new Date().toISOString() };
    await save(orders.map((o) => (o.id === id ? updated : o)));
    return updated;
  });
}

/** Counter numbers run 100–999 and wrap, skipping any still-open order. */
function nextNumber(orders: Order[]) {
  const open = new Set(
    orders.filter((o) => o.status !== "completed" && o.status !== "cancelled").map((o) => o.number)
  );
  const last = Number(orders.at(-1)?.number ?? 99);
  for (let i = 1; i <= 900; i++) {
    const n = String(((last - 100 + i) % 900) + 100);
    if (!open.has(n)) return n;
  }
  return String(Math.floor(100 + Math.random() * 900));
}
