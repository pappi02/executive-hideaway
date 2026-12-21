import { getGuestOrder } from "@/lib/orders";
import { guestToken, NO_STORE } from "../guest-token";

export const runtime = "nodejs";

/** GET /api/app/orders/:id - the order's progress, for the guest holding its token. */
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  try {
    const order = await getGuestOrder(id, guestToken(request));
    if (!order) return Response.json({ error: "Order not found." }, { status: 404, headers: NO_STORE });
    return Response.json({ order }, { headers: NO_STORE });
  } catch (error) {
    console.error("Order lookup failed", error);
    return Response.json({ error: "The order could not be loaded." }, { status: 500, headers: NO_STORE });
  }
}
