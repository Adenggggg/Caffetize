import { data } from "react-router";
import type { Route } from "./+types/api.orders";
import { createOrder, OrderValidationError } from "~/lib/orders.server";
import { isPaymentMethod, type NewOrderInput } from "~/lib/orders";

/** POST /api/orders — called by the checkout page to place an order. */
export async function action({ request }: Route.ActionArgs) {
  if (request.method !== "POST") {
    return data({ error: "Method not allowed" }, { status: 405 });
  }

  let body: Partial<NewOrderInput>;
  try {
    body = await request.json();
  } catch {
    return data({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (
    typeof body.customerName !== "string" ||
    typeof body.pickup !== "string" ||
    !isPaymentMethod(body.payment) ||
    !Array.isArray(body.lines)
  ) {
    return data({ error: "Missing or invalid order fields" }, { status: 400 });
  }

  try {
    const order = await createOrder({
      customerName: body.customerName,
      pickup: body.pickup,
      payment: body.payment,
      lines: body.lines,
      useRewards: Boolean(body.useRewards),
    });
    return data({ order }, { status: 201 });
  } catch (err) {
    if (err instanceof OrderValidationError) {
      return data({ error: err.message }, { status: 400 });
    }
    throw err;
  }
}
