/** Shared order types — safe to import from both client and server code. */

export type OrderStatus = "new" | "preparing" | "ready" | "completed" | "cancelled";

export const ORDER_STATUSES: { id: OrderStatus; label: string }[] = [
  { id: "new", label: "New" },
  { id: "preparing", label: "Preparing" },
  { id: "ready", label: "Ready for pickup" },
  { id: "completed", label: "Completed" },
  { id: "cancelled", label: "Cancelled" },
];

/** The status a staff member would usually move an order to next. */
export const NEXT_STATUS: Partial<Record<OrderStatus, OrderStatus>> = {
  new: "preparing",
  preparing: "ready",
  ready: "completed",
};

export type PaymentMethod = "gcash" | "maya" | "card" | "cash";

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  gcash: "GCash",
  maya: "Maya",
  card: "Card",
  cash: "Cash at pickup",
};

export interface OrderLine {
  slug: string;
  name: string;
  options: string;
  unitPrice: number;
  qty: number;
}

export interface Order {
  id: string;
  /** Short number called out at the counter, e.g. "142" */
  number: string;
  customerName: string;
  pickup: string;
  payment: PaymentMethod;
  lines: OrderLine[];
  subtotal: number;
  discount: number;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
}

/** What the checkout page sends when placing an order. */
export interface NewOrderInput {
  customerName: string;
  pickup: string;
  payment: PaymentMethod;
  lines: OrderLine[];
  useRewards: boolean;
}

export function isOrderStatus(v: unknown): v is OrderStatus {
  return typeof v === "string" && ORDER_STATUSES.some((s) => s.id === v);
}

export function isPaymentMethod(v: unknown): v is PaymentMethod {
  return typeof v === "string" && v in PAYMENT_LABELS;
}
