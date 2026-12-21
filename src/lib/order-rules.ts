import { isValidPhone, normalizePhone } from "@/lib/phone";

/**
 * The rules for an order placed from the Hideaway app, with no database or
 * network: what a guest may send, and what it costs. src/lib/orders.ts applies
 * them against the live menu; order-rules.test.ts covers them.
 */

export const FULFILMENTS = ["room", "table", "pickup", "delivery"] as const;
export const PAYMENTS = ["mpesa", "on_delivery", "room_bill"] as const;
export const ORDER_STATUSES = ["received", "preparing", "ready", "on_the_way", "completed", "cancelled"] as const;
export const PAYMENT_STATUSES = ["unpaid", "pending", "paid", "failed"] as const;

export type Fulfilment = (typeof FULFILMENTS)[number];
export type Payment = (typeof PAYMENTS)[number];
export type OrderStatus = (typeof ORDER_STATUSES)[number];

/** Flat fee for delivery outside the resort, in KSh. Staff call the guest if the address is far. */
export const DELIVERY_FEE = Number(process.env.ORDER_DELIVERY_FEE) || 300;
export const MAX_LINES = 30;
export const MAX_QUANTITY = 20;

export const FULFILMENT_LABELS: Record<Fulfilment, string> = {
  room: "To my room",
  table: "At my table",
  pickup: "Pickup",
  delivery: "Delivery",
};

export const PAYMENT_LABELS: Record<Payment, string> = {
  mpesa: "M-Pesa",
  on_delivery: "Pay on delivery",
  room_bill: "Bill to my room",
};

export const STATUS_LABELS: Record<OrderStatus, string> = {
  received: "Received",
  preparing: "Preparing",
  ready: "Ready",
  on_the_way: "On the way",
  completed: "Completed",
  cancelled: "Cancelled",
};

/** Payment methods each way of receiving an order allows. Only a room guest can bill the room. */
export function paymentsFor(fulfilment: Fulfilment): Payment[] {
  return fulfilment === "room" ? ["mpesa", "on_delivery", "room_bill"] : ["mpesa", "on_delivery"];
}

/** A guest's mistake; its message is shown to them as is. */
export class OrderInputError extends Error {}

export interface OrderLineInput {
  dishId: string;
  quantity: number;
  note?: string;
}

export interface OrderInput {
  name: string;
  phone: string;
  fulfilment: Fulfilment;
  location: string | null;
  notes: string | null;
  payment: Payment;
  lines: OrderLineInput[];
}

function text(value: unknown, label: string, max: number, required: boolean) {
  if (value !== undefined && value !== null && typeof value !== "string") throw new OrderInputError(`${label} is not valid.`);
  const trimmed = (value ?? "").trim();
  if (required && !trimmed) throw new OrderInputError(`${label} is required.`);
  if (trimmed.length > max) throw new OrderInputError(`${label} must be ${max} characters or fewer.`);
  return trimmed || null;
}

const LOCATION_LABELS: Record<Fulfilment, string> = {
  room: "Room number",
  table: "Table or spot",
  pickup: "Location",
  delivery: "Delivery address",
};

/** Checks the JSON body the app sends, and returns it in a known shape. */
export function parseOrderInput(body: unknown): OrderInput {
  if (!body || typeof body !== "object") throw new OrderInputError("The order could not be read.");
  const raw = body as Record<string, unknown>;

  const name = text(raw.name, "Your name", 80, true)!;
  const phone = text(raw.phone, "Phone number", 20, true)!;
  if (!isValidPhone(phone)) throw new OrderInputError("Enter a valid phone number, such as 0712 345 678.");

  if (!FULFILMENTS.includes(raw.fulfilment as Fulfilment)) throw new OrderInputError("Choose how you'd like to receive your order.");
  const fulfilment = raw.fulfilment as Fulfilment;
  const location =
    fulfilment === "pickup"
      ? null
      : text(raw.location, LOCATION_LABELS[fulfilment], fulfilment === "delivery" ? 300 : 40, true);

  if (!PAYMENTS.includes(raw.payment as Payment)) throw new OrderInputError("Choose how you'd like to pay.");
  const payment = raw.payment as Payment;
  if (!paymentsFor(fulfilment).includes(payment)) {
    throw new OrderInputError("Only guests staying at the resort can bill an order to their room.");
  }

  const notes = text(raw.notes, "Notes", 300, false);

  if (!Array.isArray(raw.lines) || raw.lines.length === 0) throw new OrderInputError("Your bag is empty.");
  if (raw.lines.length > MAX_LINES) throw new OrderInputError(`An order can have up to ${MAX_LINES} items.`);
  const lines = raw.lines.map((line): OrderLineInput => {
    const item = (line ?? {}) as Record<string, unknown>;
    const dishId = text(item.dishId, "Item", 100, true)!;
    const quantity = item.quantity;
    if (typeof quantity !== "number" || !Number.isInteger(quantity) || quantity < 1 || quantity > MAX_QUANTITY) {
      throw new OrderInputError(`Quantities must be between 1 and ${MAX_QUANTITY}.`);
    }
    const note = text(item.note, "Item note", 120, false) ?? undefined;
    return { dishId, quantity, note };
  });

  return { name, phone: normalizePhone(phone), fulfilment, location, notes, payment, lines };
}

export interface PricedDish {
  id: string;
  name: string;
  price: number | null;
  unavailable: boolean;
}

export interface PricedLine {
  dishId: string;
  name: string;
  unitPrice: number;
  quantity: number;
  note: string | null;
}

/**
 * Prices an order from the menu, never from what the app sent: a dish that is
 * gone, unavailable or has no fixed price cannot be ordered.
 */
export function priceOrder(lines: readonly OrderLineInput[], dishes: ReadonlyMap<string, PricedDish>, fulfilment: Fulfilment) {
  const priced: PricedLine[] = lines.map((line) => {
    const dish = dishes.get(line.dishId);
    if (!dish) throw new OrderInputError("An item in your bag is no longer on the menu. Remove it and try again.");
    if (dish.unavailable) throw new OrderInputError(`${dish.name} is not available right now. Remove it and try again.`);
    if (dish.price === null || dish.price <= 0) {
      throw new OrderInputError(`${dish.name} is priced on request, so please ask a member of staff.`);
    }
    return { dishId: dish.id, name: dish.name, unitPrice: dish.price, quantity: line.quantity, note: line.note ?? null };
  });

  const subtotal = priced.reduce((sum, line) => sum + line.unitPrice * line.quantity, 0);
  const deliveryFee = fulfilment === "delivery" ? DELIVERY_FEE : 0;
  return { lines: priced, subtotal, deliveryFee, total: subtotal + deliveryFee };
}

/** M-Pesa wants 2547XXXXXXXX. Null for a number M-Pesa can't prompt (not Kenyan). */
export function mpesaPhone(phone: string) {
  const digits = normalizePhone(phone).replace(/^\+/, "");
  if (/^0[17]\d{8}$/.test(digits)) return `254${digits.slice(1)}`;
  if (/^254[17]\d{8}$/.test(digits)) return digits;
  return null;
}

/** Statuses staff can move an order to next; the admin shows only these. */
export function nextStatuses(status: OrderStatus, fulfilment: Fulfilment): OrderStatus[] {
  switch (status) {
    case "received":
      return ["preparing", "cancelled"];
    case "preparing":
      return fulfilment === "pickup" ? ["ready", "cancelled"] : ["ready", "on_the_way", "cancelled"];
    case "ready":
      return fulfilment === "pickup" || fulfilment === "table" ? ["completed", "cancelled"] : ["on_the_way", "completed", "cancelled"];
    case "on_the_way":
      return ["completed", "cancelled"];
    default:
      return [];
  }
}
