import { clientIp } from "@/lib/login-throttle";
import { OrderInputError, parseOrderInput } from "@/lib/order-rules";
import { createOrder } from "@/lib/orders";
import { isRateLimited } from "@/lib/rate-limit";
import { NO_STORE } from "./guest-token";

export const runtime = "nodejs";

/**
 * POST /api/app/orders - places an order from the app. Prices come from the
 * menu, not the request. Answers with the order and the token the app keeps
 * to follow it; for M-Pesa the payment prompt has already been sent.
 */
export async function POST(request: Request) {
  if (isRateLimited(`order:${clientIp(request)}`, 8, 10 * 60 * 1000)) {
    return Response.json({ error: "Too many orders from this connection. Please wait a few minutes." }, { status: 429, headers: NO_STORE });
  }

  try {
    const body = await request.json().catch(() => null);
    const rewards = (body ?? {}) as { rewardsToken?: unknown; redeemPoints?: unknown };
    const result = await createOrder(parseOrderInput(body), {
      token: typeof rewards.rewardsToken === "string" ? rewards.rewardsToken : null,
      redeemPoints: rewards.redeemPoints,
    });
    return Response.json(result, { status: 201, headers: NO_STORE });
  } catch (error) {
    if (error instanceof OrderInputError) return Response.json({ error: error.message }, { status: 400, headers: NO_STORE });
    console.error("Order could not be placed", error);
    return Response.json({ error: "Your order could not be placed. Please try again." }, { status: 500, headers: NO_STORE });
  }
}
