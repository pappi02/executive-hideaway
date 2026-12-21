import { verifySignIn } from "@/lib/loyalty";
import { LoyaltyInputError } from "@/lib/loyalty-rules";
import { clientIp } from "@/lib/login-throttle";
import { isRateLimited } from "@/lib/rate-limit";
import { NO_STORE } from "../../orders/guest-token";

export const runtime = "nodejs";

/** POST /api/app/rewards/verify {email, code} - signs in and returns the session token. */
export async function POST(request: Request) {
  if (isRateLimited(`rewards-verify:${clientIp(request)}`, 20, 15 * 60 * 1000)) {
    return Response.json({ error: "Too many tries. Please wait a few minutes." }, { status: 429, headers: NO_STORE });
  }
  try {
    const body = (await request.json().catch(() => ({}))) as { email?: unknown; code?: unknown };
    return Response.json(await verifySignIn(body.email, body.code), { headers: NO_STORE });
  } catch (error) {
    if (error instanceof LoyaltyInputError) return Response.json({ error: error.message }, { status: 400, headers: NO_STORE });
    console.error("Rewards sign-in failed", error);
    return Response.json({ error: "Sign-in failed. Please try again." }, { status: 500, headers: NO_STORE });
  }
}
