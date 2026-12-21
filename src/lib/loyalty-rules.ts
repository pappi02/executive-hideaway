/**
 * Hideaway Rewards: how points are earned and spent, with no database.
 * Change the rates here; the app reads them from /api/app/menu.
 */

/** Points earned for every full KSh 100 spent on food and drinks (not delivery). */
export const POINTS_PER_100_KSH = 1;
/** What one point takes off an order, in KSh. */
export const KSH_PER_POINT = 1;
/** Points are spent in blocks of this many. */
export const REDEEM_STEP = 100;

export const CODE_TTL_MS = 10 * 60 * 1000;
export const CODE_MAX_ATTEMPTS = 5;
export const CODES_PER_HOUR = 5;

/** A guest's mistake; its message is shown to them as is. */
export class LoyaltyInputError extends Error {}

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Lower-cased and trimmed, or an error for something that isn't an email address. */
export function normalizeEmail(value: unknown) {
  if (typeof value !== "string") throw new LoyaltyInputError("Enter your email address.");
  const email = value.trim().toLowerCase();
  if (email.length > 254 || !EMAIL.test(email)) throw new LoyaltyInputError("Enter a valid email address.");
  return email;
}

/** Points for an order: on what was paid for food and drinks, after any points discount. */
export function pointsEarned(subtotal: number, discount: number) {
  return Math.floor(Math.max(0, subtotal - discount) / 100) * POINTS_PER_100_KSH;
}

/**
 * How many points to spend on an order, and what they take off. The guest asks
 * for a number; it is rounded down to a whole block and capped by their balance
 * and by the subtotal, so an order is never free of delivery or below zero.
 */
export function redemption(requested: unknown, balance: number, subtotal: number) {
  if (requested === undefined || requested === null || requested === 0) return { points: 0, discount: 0 };
  if (typeof requested !== "number" || !Number.isInteger(requested) || requested < 0) {
    throw new LoyaltyInputError("Points to use must be a whole number.");
  }
  const affordable = Math.floor(subtotal / KSH_PER_POINT);
  const points = Math.floor(Math.min(requested, balance, affordable) / REDEEM_STEP) * REDEEM_STEP;
  if (requested > balance) throw new LoyaltyInputError("You don't have that many points. Pull down to refresh your balance.");
  return { points, discount: points * KSH_PER_POINT };
}

/** A six-digit code, from a random 32-bit number. */
export function sixDigits(random: number) {
  return String(random % 1_000_000).padStart(6, "0");
}
