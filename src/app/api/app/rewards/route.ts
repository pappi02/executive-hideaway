import { accountForToken, accountView } from "@/lib/loyalty";
import { guestToken, NO_STORE } from "../orders/guest-token";

export const runtime = "nodejs";

/** GET /api/app/rewards - balance and history for the signed-in guest (Bearer session token). */
export async function GET(request: Request) {
  try {
    const account = await accountForToken(guestToken(request));
    if (!account) return Response.json({ error: "Please sign in to Rewards again." }, { status: 401, headers: NO_STORE });
    return Response.json({ account: await accountView(account.id) }, { headers: NO_STORE });
  } catch (error) {
    console.error("Rewards lookup failed", error);
    return Response.json({ error: "Your points could not be loaded." }, { status: 500, headers: NO_STORE });
  }
}
