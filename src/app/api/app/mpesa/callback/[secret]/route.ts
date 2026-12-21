import { timingSafeEqual } from "node:crypto";
import { parseStkCallback } from "@/lib/mpesa";
import { applyPaymentOutcome } from "@/lib/orders";

export const runtime = "nodejs";

function secretMatches(given: string) {
  const expected = process.env.MPESA_CALLBACK_SECRET ?? "";
  const a = Buffer.from(expected);
  const b = Buffer.from(given);
  return expected.length > 0 && a.length === b.length && timingSafeEqual(a, b);
}

/**
 * POST /api/app/mpesa/callback/<MPESA_CALLBACK_SECRET> - Safaricom posts the
 * result of a payment prompt here. The secret in the path keeps others from
 * posting fake results; the amount is checked against the order as well.
 * Safaricom only needs a 200 back.
 */
export async function POST(request: Request, { params }: { params: Promise<{ secret: string }> }) {
  const { secret } = await params;
  if (!secretMatches(secret)) return new Response("Not found", { status: 404 });

  const result = parseStkCallback(await request.json().catch(() => null));
  if (result) {
    try {
      await applyPaymentOutcome(result.checkoutRequestId, result);
    } catch (error) {
      // Not acknowledged, so Safaricom tries again; the app's own query is the backstop.
      console.error("M-Pesa callback could not be saved", error);
      return Response.json({ ResultCode: 1, ResultDesc: "Try again" }, { status: 500 });
    }
  }
  return Response.json({ ResultCode: 0, ResultDesc: "Accepted" });
}
