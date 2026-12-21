import { randomBytes, timingSafeEqual } from "node:crypto";
import type { Order, OrderItem } from "@/generated/prisma/client";
import { accountForToken, isLoyaltyEnabled, LOYALTY_RULES } from "@/lib/loyalty";
import { LoyaltyInputError, redemption } from "@/lib/loyalty-rules";
import { getMenuChapters } from "@/lib/menu-data";
import { isMpesaEnabled, queryStkPush, startStkPush, type StkOutcome } from "@/lib/mpesa";
import {
  DELIVERY_FEE,
  FULFILMENT_LABELS,
  FULFILMENTS,
  PAYMENT_LABELS,
  STATUS_LABELS,
  mpesaPhone,
  OrderInputError,
  paymentsFor,
  priceOrder,
  type OrderInput,
  type OrderStatus,
  type Payment,
  type PricedDish,
} from "@/lib/order-rules";
import { prisma } from "@/lib/prisma";

/** The menu as the app shows it: published chapters, with what can be ordered marked. */
export async function getAppMenu() {
  const chapters = await getMenuChapters();
  const categories = chapters
    .map((chapter) => ({
      id: chapter.id,
      title: chapter.title,
      eyebrow: chapter.eyebrow,
      standfirst: chapter.standfirst ?? null,
      image: chapter.image ?? null,
      sections: chapter.sections
        .map((section) => ({
          id: section.id,
          title: section.title,
          note: section.note ?? null,
          items: section.dishes.map((dish) => ({
            id: dish.id,
            name: dish.name,
            description: dish.description ?? null,
            price: dish.price ?? null,
            priceNote: dish.priceNote ?? null,
            tags: dish.tags ?? [],
            orderable: !dish.unavailable && typeof dish.price === "number" && dish.price > 0,
          })),
        }))
        .filter((section) => section.items.length > 0),
    }))
    .filter((category) => category.sections.length > 0);

  const featured = categories
    .flatMap((category) => category.sections.flatMap((section) => section.items.map((item) => ({ ...item, categoryId: category.id }))))
    .filter((item) => item.orderable && item.tags.includes("signature"))
    .slice(0, 12);

  return {
    categories,
    featured,
    loyalty: { enabled: isLoyaltyEnabled(), ...LOYALTY_RULES },
    ordering: {
      deliveryFee: DELIVERY_FEE,
      mpesa: isMpesaEnabled(),
      fulfilments: FULFILMENTS.map((id) => ({
        id,
        label: FULFILMENT_LABELS[id],
        payments: paymentsFor(id).filter((payment) => payment !== "mpesa" || isMpesaEnabled()),
      })),
    },
  };
}

type OrderWithItems = Order & { items: OrderItem[] };

/** What the guest's app is told about their order. Never includes the token. */
export function guestView(order: OrderWithItems) {
  return {
    id: order.id,
    number: order.number,
    status: order.status,
    statusLabel: STATUS_LABELS[order.status as OrderStatus] ?? order.status,
    fulfilment: order.fulfilment,
    fulfilmentLabel: FULFILMENT_LABELS[order.fulfilment as keyof typeof FULFILMENT_LABELS] ?? order.fulfilment,
    location: order.location,
    payment: order.payment,
    paymentLabel: PAYMENT_LABELS[order.payment as Payment] ?? order.payment,
    paymentStatus: order.paymentStatus,
    paymentMessage: order.mpesaMessage,
    mpesaReceipt: order.mpesaReceipt,
    subtotal: order.subtotal,
    deliveryFee: order.deliveryFee,
    discount: order.discount,
    pointsRedeemed: order.pointsRedeemed,
    pointsEarned: order.pointsEarned,
    rewards: order.loyaltyAccountId !== null,
    total: order.total,
    items: order.items.map((item) => ({ name: item.name, unitPrice: item.unitPrice, quantity: item.quantity, note: item.note })),
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
}

export interface RewardsChoice {
  /** The Rewards session token, when the guest is signed in. */
  token?: string | null;
  /** Points they want to spend on this order. */
  redeemPoints?: unknown;
}

export async function createOrder(input: OrderInput, rewards: RewardsChoice = {}) {
  if (input.payment === "mpesa") {
    if (!isMpesaEnabled()) throw new OrderInputError("M-Pesa isn't available right now. Choose another way to pay.");
    if (!mpesaPhone(input.phone)) throw new OrderInputError("M-Pesa needs a Kenyan Safaricom number.");
  }

  const dishes = await prisma.dish.findMany({
    where: { id: { in: input.lines.map((line) => line.dishId) }, section: { chapter: { published: true } } },
    select: { id: true, name: true, price: true, unavailable: true },
  });
  const priced = priceOrder(input.lines, new Map<string, PricedDish>(dishes.map((dish) => [dish.id, dish])), input.fulfilment);

  const order = await prisma.$transaction(async (tx) => {
    const account = rewards.token ? await accountForToken(rewards.token, tx) : null;
    if (rewards.token && !account) throw new OrderInputError("You've been signed out of Rewards. Sign in again, or order without points.");

    let spend = { points: 0, discount: 0 };
    if (account) {
      try {
        spend = redemption(rewards.redeemPoints, account.points, priced.subtotal);
      } catch (error) {
        if (error instanceof LoyaltyInputError) throw new OrderInputError(error.message);
        throw error;
      }
      if (spend.points > 0) {
        // Only takes the points if they're still there, so two orders at once can't spend them twice.
        const taken = await tx.loyaltyAccount.updateMany({
          where: { id: account.id, points: { gte: spend.points } },
          data: { points: { decrement: spend.points } },
        });
        if (taken.count === 0) throw new OrderInputError("Your points balance has changed. Please try again.");
      }
    }

    const created = await tx.order.create({
      data: {
        token: randomBytes(24).toString("base64url"),
        name: input.name,
        phone: input.phone,
        fulfilment: input.fulfilment,
        location: input.location,
        notes: input.notes,
        payment: input.payment,
        subtotal: priced.subtotal,
        deliveryFee: priced.deliveryFee,
        discount: spend.discount,
        pointsRedeemed: spend.points,
        total: priced.total - spend.discount,
        loyaltyAccountId: account?.id ?? null,
        // Fully covered by points: nothing left to pay.
        paymentStatus: priced.total - spend.discount === 0 ? "paid" : "unpaid",
        items: { create: priced.lines },
      },
      include: { items: true },
    });
    if (account && spend.points > 0) {
      await tx.loyaltyEntry.create({ data: { accountId: account.id, orderId: created.id, points: -spend.points, reason: "redeemed" } });
    }
    return created;
  });

  const placed = input.payment === "mpesa" && order.total > 0 ? await requestPayment(order) : order;
  return { token: order.token, order: guestView(placed) };
}

/** Sends (or resends) the M-Pesa prompt. A failure is recorded on the order, not thrown. */
async function requestPayment(order: OrderWithItems): Promise<OrderWithItems> {
  const phone = mpesaPhone(order.phone);
  try {
    if (!phone) throw new Error("Not a Kenyan number");
    const result = await startStkPush({ phone, amount: order.total, reference: `HIDEAWAY${order.number}` });
    return prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: "pending", mpesaCheckoutId: result.checkoutRequestId, mpesaMessage: result.customerMessage },
      include: { items: true },
    });
  } catch (error) {
    console.error("M-Pesa prompt failed", error);
    return prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: "failed", mpesaMessage: "We couldn't send the M-Pesa prompt. Try again, or pay on delivery." },
      include: { items: true },
    });
  }
}

function tokenMatches(expected: string, given: string) {
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return a.length === b.length && timingSafeEqual(a, b);
}

/** The order, if `token` is the one issued when it was placed. */
async function findGuestOrder(id: string, token: string) {
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  return order && token && tokenMatches(order.token, token) ? order : null;
}

const QUERY_AFTER_MS = 20_000;

export async function getGuestOrder(id: string, token: string) {
  let order = await findGuestOrder(id, token);
  if (!order) return null;

  // Safaricom's callback is usually quick; if it's late, ask for the result directly.
  if (order.paymentStatus === "pending" && order.mpesaCheckoutId && Date.now() - order.updatedAt.getTime() > QUERY_AFTER_MS) {
    const outcome = await queryStkPush(order.mpesaCheckoutId).catch(() => ({ state: "pending" }) as const);
    if (outcome.state !== "pending") {
      await applyPaymentOutcome(order.mpesaCheckoutId, outcome);
      order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
    } else {
      // Touch the order so the next query waits another 20 seconds.
      order = await prisma.order.update({ where: { id }, data: { updatedAt: new Date() }, include: { items: true } });
    }
  }
  return order ? guestView(order) : null;
}

export async function retryGuestPayment(id: string, token: string) {
  const order = await findGuestOrder(id, token);
  if (!order) return null;
  if (order.payment !== "mpesa") throw new OrderInputError("This order isn't paid by M-Pesa.");
  if (order.paymentStatus === "paid") return guestView(order);
  if (order.status === "cancelled") throw new OrderInputError("This order was cancelled.");
  if (!isMpesaEnabled()) throw new OrderInputError("M-Pesa isn't available right now.");
  return guestView(await requestPayment(order));
}

/** Records how an M-Pesa prompt ended, from the callback or a query. Safe to call twice. */
export async function applyPaymentOutcome(checkoutRequestId: string, outcome: StkOutcome) {
  if (outcome.state === "pending") return;
  const order = await prisma.order.findUnique({ where: { mpesaCheckoutId: checkoutRequestId } });
  if (!order || order.paymentStatus === "paid") return;

  if (outcome.state === "paid") {
    // A callback amount below the total (it should never be) isn't counted as paid.
    if (outcome.amount !== null && outcome.amount < order.total) {
      console.error(`M-Pesa paid ${outcome.amount} for order ${order.number} totalling ${order.total}`);
      await prisma.order.update({
        where: { id: order.id },
        data: { paymentStatus: "failed", mpesaReceipt: outcome.receipt, mpesaMessage: "The amount paid did not match. Staff will contact you." },
      });
      return;
    }
    await prisma.order.update({
      where: { id: order.id },
      data: { paymentStatus: "paid", mpesaReceipt: outcome.receipt, mpesaMessage: "Paid with M-Pesa" },
    });
  } else {
    await prisma.order.update({ where: { id: order.id }, data: { paymentStatus: "failed", mpesaMessage: outcome.message } });
  }
}
