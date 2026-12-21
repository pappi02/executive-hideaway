import { signOut } from "@/lib/loyalty";
import { guestToken, NO_STORE } from "../../orders/guest-token";

export const runtime = "nodejs";

/** POST /api/app/rewards/signout - ends this phone's Rewards session. */
export async function POST(request: Request) {
  const token = guestToken(request);
  if (token) await signOut(token).catch((error) => console.error("Rewards sign-out failed", error));
  return new Response(null, { status: 204, headers: NO_STORE });
}
