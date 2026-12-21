import { startSignIn } from "@/lib/loyalty";
import { LoyaltyInputError } from "@/lib/loyalty-rules";
import { clientIp } from "@/lib/login-throttle";
import { isRateLimited } from "@/lib/rate-limit";
import { NO_STORE } from "../../orders/guest-token";

export const runtime = "nodejs";

/** POST /api/app/rewards/start {email} - emails a six-digit sign-in code. */
export async function POST(request: Request) {
  if (isRateLimited(`rewards-start:${clientIp(request)}`, 5, 15 * 60 * 1000)) {
    return Response.json({ error: "Too many codes requested. Please wait a few minutes." }, { status: 429, headers: NO_STORE });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as { email?: unknown };
    const { email } = await startSignIn(body.email);
    return Response.json({ email }, { headers: NO_STORE });
  } catch (error) {
    if (error instanceof LoyaltyInputError) return Response.json({ error: error.message }, { status: 400, headers: NO_STORE });
    console.error("Rewards code could not be sent", error);
    return Response.json({ error: "The code could not be sent. Please try again." }, { status: 500, headers: NO_STORE });
  }
}
