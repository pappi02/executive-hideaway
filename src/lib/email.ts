/**
 * Sends email through Resend (resend.com) over its HTTP API.
 *
 *   RESEND_API_KEY   API key from Resend
 *   EMAIL_FROM       sender on a domain verified in Resend, e.g.
 *                    "The Hideaway <rewards@thehideawayresortandspaintercontinental.com>"
 */
export function isEmailEnabled() {
  return Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
}

export async function sendEmail({ to, subject, text, html }: { to: string; subject: string; text: string; html: string }) {
  if (!isEmailEnabled()) throw new Error("Email is not configured.");
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: process.env.EMAIL_FROM, to: [to], subject, text, html }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Email failed (${response.status}): ${await response.text().catch(() => "")}`);
}
