/** The order token the app sends as `Authorization: Bearer <token>`. */
export function guestToken(request: Request) {
  const header = request.headers.get("authorization") ?? "";
  return header.startsWith("Bearer ") ? header.slice(7).trim() : "";
}

export const NO_STORE = { "Cache-Control": "private, no-store" };
