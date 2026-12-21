/**
 * M-Pesa Express (Safaricom Daraja "STK push"): the guest's phone shows a
 * prompt for the order total and they enter their M-Pesa PIN. Safaricom then
 * posts the result to /api/app/mpesa/callback/<MPESA_CALLBACK_SECRET>; the app
 * also asks for the result itself (queryStkPush) in case that post is late.
 *
 * Environment:
 *   MPESA_ENV               "production" or "sandbox" (default sandbox)
 *   MPESA_CONSUMER_KEY      from the Daraja app
 *   MPESA_CONSUMER_SECRET   from the Daraja app
 *   MPESA_SHORTCODE         Paybill number, or for a Till the store (head office) number
 *   MPESA_PASSKEY           Lipa na M-Pesa Online passkey from Safaricom
 *   MPESA_TILL_NUMBER       set only for a Till (Buy Goods); payments then go to this till
 *   MPESA_CALLBACK_SECRET   long random string that makes the callback URL unguessable
 *   SITE_URL                public https address of this site, used for the callback
 */

const BASE_URLS = {
  sandbox: "https://sandbox.safaricom.co.ke",
  production: "https://api.safaricom.co.ke",
} as const;

interface MpesaConfig {
  baseUrl: string;
  consumerKey: string;
  consumerSecret: string;
  shortcode: string;
  passkey: string;
  till: string | null;
  callbackUrl: string;
}

export function mpesaConfig(): MpesaConfig | null {
  const {
    MPESA_ENV,
    MPESA_CONSUMER_KEY,
    MPESA_CONSUMER_SECRET,
    MPESA_SHORTCODE,
    MPESA_PASSKEY,
    MPESA_TILL_NUMBER,
    MPESA_CALLBACK_SECRET,
    SITE_URL,
  } = process.env;
  if (!MPESA_CONSUMER_KEY || !MPESA_CONSUMER_SECRET || !MPESA_SHORTCODE || !MPESA_PASSKEY || !MPESA_CALLBACK_SECRET || !SITE_URL) {
    return null;
  }
  return {
    baseUrl: BASE_URLS[MPESA_ENV === "production" ? "production" : "sandbox"],
    consumerKey: MPESA_CONSUMER_KEY,
    consumerSecret: MPESA_CONSUMER_SECRET,
    shortcode: MPESA_SHORTCODE,
    passkey: MPESA_PASSKEY,
    till: MPESA_TILL_NUMBER || null,
    callbackUrl: `${SITE_URL.replace(/\/$/, "")}/api/app/mpesa/callback/${MPESA_CALLBACK_SECRET}`,
  };
}

export function isMpesaEnabled() {
  return mpesaConfig() !== null;
}

/** Daraja's timestamp: YYYYMMDDHHmmss in Nairobi time (UTC+3, no daylight saving). */
export function darajaTimestamp(now = new Date()) {
  const nairobi = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  return nairobi.toISOString().replace(/[-:T]/g, "").slice(0, 14);
}

function password(config: MpesaConfig, timestamp: string) {
  return Buffer.from(`${config.shortcode}${config.passkey}${timestamp}`).toString("base64");
}

let cachedToken: { value: string; expiresAt: number } | null = null;

async function accessToken(config: MpesaConfig) {
  if (cachedToken && cachedToken.expiresAt > Date.now()) return cachedToken.value;
  const basic = Buffer.from(`${config.consumerKey}:${config.consumerSecret}`).toString("base64");
  const response = await fetch(`${config.baseUrl}/oauth/v1/generate?grant_type=client_credentials`, {
    headers: { Authorization: `Basic ${basic}` },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`M-Pesa sign-in failed (${response.status})`);
  const json = (await response.json()) as { access_token: string; expires_in: string | number };
  // Renew a minute early so a token never expires mid-request.
  cachedToken = { value: json.access_token, expiresAt: Date.now() + (Number(json.expires_in) - 60) * 1000 };
  return json.access_token;
}

export interface StkPushResult {
  checkoutRequestId: string;
  customerMessage: string;
}

/** Sends the payment prompt to the guest's phone. `phone` is in 2547XXXXXXXX form. */
export async function startStkPush({ phone, amount, reference }: { phone: string; amount: number; reference: string }): Promise<StkPushResult> {
  const config = mpesaConfig();
  if (!config) throw new Error("M-Pesa is not configured.");
  const timestamp = darajaTimestamp();
  const response = await fetch(`${config.baseUrl}/mpesa/stkpush/v1/processrequest`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await accessToken(config)}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      BusinessShortCode: config.shortcode,
      Password: password(config, timestamp),
      Timestamp: timestamp,
      TransactionType: config.till ? "CustomerBuyGoodsOnline" : "CustomerPayBillOnline",
      Amount: Math.ceil(amount),
      PartyA: phone,
      PartyB: config.till ?? config.shortcode,
      PhoneNumber: phone,
      CallBackURL: config.callbackUrl,
      AccountReference: reference.slice(0, 12),
      TransactionDesc: "Hideaway order",
    }),
    signal: AbortSignal.timeout(15_000),
  });
  const json = (await response.json().catch(() => ({}))) as Record<string, string>;
  if (!response.ok || json.ResponseCode !== "0" || !json.CheckoutRequestID) {
    throw new Error(`M-Pesa prompt failed: ${json.errorMessage ?? json.ResponseDescription ?? response.status}`);
  }
  return { checkoutRequestId: json.CheckoutRequestID, customerMessage: json.CustomerMessage ?? "Check your phone to pay." };
}

export type StkOutcome =
  | { state: "paid"; receipt: string | null; amount: number | null; message: string }
  | { state: "failed"; message: string }
  | { state: "pending" };

/** Asks Safaricom how a prompt ended, for when its callback hasn't arrived. */
export async function queryStkPush(checkoutRequestId: string): Promise<StkOutcome> {
  const config = mpesaConfig();
  if (!config) return { state: "pending" };
  const timestamp = darajaTimestamp();
  const response = await fetch(`${config.baseUrl}/mpesa/stkpushquery/v1/query`, {
    method: "POST",
    headers: { Authorization: `Bearer ${await accessToken(config)}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      BusinessShortCode: config.shortcode,
      Password: password(config, timestamp),
      Timestamp: timestamp,
      CheckoutRequestID: checkoutRequestId,
    }),
    signal: AbortSignal.timeout(10_000),
  });
  const json = (await response.json().catch(() => ({}))) as Record<string, string>;
  // While the guest is still entering their PIN Daraja answers with an error, not a result.
  if (json.ResultCode === undefined) return { state: "pending" };
  return outcomeFor(String(json.ResultCode), json.ResultDesc ?? "", null, null);
}

function outcomeFor(code: string, description: string, receipt: string | null, amount: number | null): StkOutcome {
  if (code === "0") return { state: "paid", receipt, amount, message: description || "Paid" };
  const messages: Record<string, string> = {
    "1032": "The payment was cancelled on the phone.",
    "1037": "The phone could not be reached. Check it is on and try again.",
    "1": "There isn't enough in the M-Pesa account.",
    "2001": "The M-Pesa PIN was wrong.",
  };
  return { state: "failed", message: messages[code] ?? (description || "The payment did not go through.") };
}

/** Reads the result Safaricom posts to the callback URL. Null when it isn't one. */
export function parseStkCallback(body: unknown): ({ checkoutRequestId: string } & StkOutcome) | null {
  const callback = (body as { Body?: { stkCallback?: Record<string, unknown> } } | null)?.Body?.stkCallback;
  if (!callback || typeof callback.CheckoutRequestID !== "string") return null;

  const items = ((callback.CallbackMetadata as { Item?: Array<{ Name: string; Value?: unknown }> } | undefined)?.Item ?? []);
  const value = (name: string) => items.find((item) => item.Name === name)?.Value;
  const receipt = value("MpesaReceiptNumber");
  const amount = value("Amount");

  return {
    checkoutRequestId: callback.CheckoutRequestID,
    ...outcomeFor(
      String(callback.ResultCode),
      String(callback.ResultDesc ?? ""),
      typeof receipt === "string" ? receipt : null,
      typeof amount === "number" ? amount : null,
    ),
  };
}
