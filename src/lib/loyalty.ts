import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import type { Prisma } from "@/generated/prisma/client";
import { isEmailEnabled, sendEmail } from "@/lib/email";
import {
  CODE_MAX_ATTEMPTS,
  CODE_TTL_MS,
  CODES_PER_HOUR,
  KSH_PER_POINT,
  LoyaltyInputError,
  POINTS_PER_100_KSH,
  REDEEM_STEP,
  normalizeEmail,
  pointsEarned,
  sixDigits,
} from "@/lib/loyalty-rules";
import { prisma } from "@/lib/prisma";

/**
 * Hideaway Rewards. A guest proves they own an email address with a six-digit
 * code, and the app keeps the session token it gets back. Points are earned when
 * staff complete an order and spent at checkout (src/lib/orders.ts).
 *
 * Without Resend configured, codes are written to the server log outside
 * production so the flow can be tried locally; in production Rewards is off.
 */
export function isLoyaltyEnabled() {
  return isEmailEnabled() || process.env.NODE_ENV !== "production";
}

export const LOYALTY_RULES = { pointsPer100: POINTS_PER_100_KSH, kshPerPoint: KSH_PER_POINT, redeemStep: REDEEM_STEP };

function hash(value: string) {
  return createHash("sha256").update(`${value}:${process.env.AUTH_SECRET ?? ""}`).digest("base64url");
}

function same(a: string, b: string) {
  const x = Buffer.from(a);
  const y = Buffer.from(b);
  return x.length === y.length && timingSafeEqual(x, y);
}

export async function startSignIn(rawEmail: unknown) {
  if (!isLoyaltyEnabled()) throw new LoyaltyInputError("Rewards aren't available right now.");
  const email = normalizeEmail(rawEmail);

  const recent = await prisma.loyaltyCode.count({ where: { email, createdAt: { gt: new Date(Date.now() - 60 * 60 * 1000) } } });
  if (recent >= CODES_PER_HOUR) throw new LoyaltyInputError("Too many codes sent to this address. Try again in an hour.");

  const code = sixDigits(randomBytes(4).readUInt32BE());
  await prisma.$transaction([
    prisma.loyaltyCode.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - 24 * 60 * 60 * 1000) } } }),
    prisma.loyaltyCode.create({ data: { email, codeHash: hash(`${email}:${code}`), expiresAt: new Date(Date.now() + CODE_TTL_MS) } }),
  ]);

  if (!isEmailEnabled()) {
    console.info(`[rewards] sign-in code for ${email}: ${code} (email not configured, so not sent)`);
    return { email };
  }
  await sendEmail({
    to: email,
    subject: `${code} is your Hideaway Rewards code`,
    text: `Your Hideaway Rewards code is ${code}. It works for 10 minutes. If you didn't ask for it, you can ignore this email.`,
    html: `<div style="font-family:Georgia,serif;color:#0b0b0a;max-width:420px">
<p style="letter-spacing:3px;font-size:12px;color:#8a7140">THE HIDEAWAY</p>
<p>Your Hideaway Rewards code is</p>
<p style="font-size:32px;letter-spacing:8px;font-weight:bold">${code}</p>
<p style="color:#555">It works for 10 minutes. If you didn't ask for it, you can ignore this email.</p></div>`,
  });
  return { email };
}

export async function verifySignIn(rawEmail: unknown, rawCode: unknown) {
  const email = normalizeEmail(rawEmail);
  const code = typeof rawCode === "string" ? rawCode.replace(/\s/g, "") : "";
  if (!/^\d{6}$/.test(code)) throw new LoyaltyInputError("Enter the six-digit code from the email.");

  const latest = await prisma.loyaltyCode.findFirst({ where: { email }, orderBy: { createdAt: "desc" } });
  if (!latest || latest.expiresAt < new Date()) throw new LoyaltyInputError("That code has expired. Ask for a new one.");
  if (latest.attempts >= CODE_MAX_ATTEMPTS) throw new LoyaltyInputError("Too many wrong tries. Ask for a new code.");
  if (!same(latest.codeHash, hash(`${email}:${code}`))) {
    await prisma.loyaltyCode.update({ where: { id: latest.id }, data: { attempts: { increment: 1 } } });
    throw new LoyaltyInputError("That code isn't right. Check the email and try again.");
  }

  const token = randomBytes(32).toString("base64url");
  const account = await prisma.$transaction(async (tx) => {
    await tx.loyaltyCode.deleteMany({ where: { email } });
    const found = await tx.loyaltyAccount.upsert({ where: { email }, create: { email }, update: {} });
    await tx.loyaltySession.create({ data: { tokenHash: hash(token), accountId: found.id } });
    return found;
  });
  return { token, account: await accountView(account.id) };
}

/** The account a session token belongs to, or null. */
export async function accountForToken(token: string | null | undefined, tx: Prisma.TransactionClient = prisma) {
  if (!token) return null;
  const session = await tx.loyaltySession.findUnique({ where: { tokenHash: hash(token) }, include: { account: true } });
  if (!session) return null;
  // Note use at most once an hour, for a later clean-up of idle sessions.
  if (Date.now() - session.lastUsedAt.getTime() > 60 * 60 * 1000) {
    await tx.loyaltySession.update({ where: { id: session.id }, data: { lastUsedAt: new Date() } }).catch(() => {});
  }
  return session.account;
}

export async function accountView(accountId: string) {
  const account = await prisma.loyaltyAccount.findUniqueOrThrow({
    where: { id: accountId },
    include: { entries: { orderBy: { createdAt: "desc" }, take: 30 } },
  });
  const numbers = await prisma.order.findMany({
    where: { id: { in: account.entries.map((entry) => entry.orderId).filter((id): id is string => !!id) } },
    select: { id: true, number: true },
  });
  const numberOf = new Map(numbers.map((order) => [order.id, order.number]));
  return {
    email: account.email,
    points: account.points,
    worth: account.points * KSH_PER_POINT,
    rules: LOYALTY_RULES,
    history: account.entries.map((entry) => ({
      points: entry.points,
      reason: entry.reason,
      orderNumber: entry.orderId ? numberOf.get(entry.orderId) ?? null : null,
      createdAt: entry.createdAt.toISOString(),
    })),
  };
}

export async function signOut(token: string) {
  await prisma.loyaltySession.deleteMany({ where: { tokenHash: hash(token) } });
}

/** Adds the points for a completed order, once. */
export async function awardPoints(orderId: string, tx: Prisma.TransactionClient) {
  const order = await tx.order.findUnique({ where: { id: orderId } });
  if (!order?.loyaltyAccountId || order.pointsEarned > 0 || order.status !== "completed") return;
  const points = pointsEarned(order.subtotal, order.discount);
  if (points <= 0) return;
  await tx.order.update({ where: { id: order.id }, data: { pointsEarned: points } });
  await tx.loyaltyAccount.update({ where: { id: order.loyaltyAccountId }, data: { points: { increment: points } } });
  await tx.loyaltyEntry.create({ data: { accountId: order.loyaltyAccountId, orderId: order.id, points, reason: "earned" } });
}

/** Gives back the points spent on a cancelled order, once. */
export async function refundPoints(orderId: string, tx: Prisma.TransactionClient) {
  const order = await tx.order.findUnique({ where: { id: orderId } });
  if (!order?.loyaltyAccountId || order.pointsRedeemed <= 0) return;
  const already = await tx.loyaltyEntry.findFirst({ where: { orderId, reason: "refunded" } });
  if (already) return;
  await tx.loyaltyAccount.update({ where: { id: order.loyaltyAccountId }, data: { points: { increment: order.pointsRedeemed } } });
  await tx.loyaltyEntry.create({ data: { accountId: order.loyaltyAccountId, orderId, points: order.pointsRedeemed, reason: "refunded" } });
}

/**
 * Closes a Rewards account at the guest's request: deletes the email address,
 * points history, app sign-ins and any unused codes. Their orders stay, for the
 * accounts, but no longer point to the guest (the relation is SetNull).
 */
export async function closeAccount(accountId: string) {
  await prisma.$transaction(async (tx) => {
    const account = await tx.loyaltyAccount.findUnique({ where: { id: accountId }, select: { email: true } });
    if (!account) return;
    await tx.loyaltyCode.deleteMany({ where: { email: account.email } });
    await tx.loyaltyAccount.delete({ where: { id: accountId } });
  });
}
