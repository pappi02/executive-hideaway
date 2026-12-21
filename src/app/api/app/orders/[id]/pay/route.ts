import { clientIp } from "@/lib/login-throttle";
import { OrderInputError } from "@/lib/order-rules";
import { retryGuestPayment } from "@/lib/orders";
import { isRateLimited } from "@/lib/rate-limit";
import { guestToken, NO_STORE } from "../../guest-token";

export const runtime = "nodejs";

/** POST /api/app/orders/:id/pay - sends the M-Pesa prompt again. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (isRateLimited(`pay:${clientIp(request)}`, 6, 10 * 60 * 1000)) {
    return Response.json({ error: "Please wait a few minutes before trying again." }, { status: 429, headers: NO_STORE });
  }
  try {
    const order = await retryGuestPayment(id, guestToken(request));
    if (!order) return Response.json({ error: "Order not found." }, { status: 404, headers: NO_STORE });
    return Response.json({ order }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof OrderInputError) return Response.json({ error: error.message }, { status: 400, headers: NO_STORE });
    console.error("Payment retry failed", error);
    return Response.json({ error: "The payment could not be started." }, { status: 500, headers: NO_STORE });
  }
}
