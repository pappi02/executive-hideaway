import { getAppMenu } from "@/lib/orders";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/app/menu - the food and drinks menu for the Hideaway app, with what
 * can be ordered, featured dishes and the ways to receive and pay. The same for
 * every guest, so the CDN keeps it for a minute: a menu edit reaches the app
 * within about a minute.
 */
export async function GET() {
  try {
    return Response.json(await getAppMenu(), {
      headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300" },
    });
  } catch (error) {
    console.error("App menu error", error);
    return Response.json({ error: "The menu could not be loaded." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
