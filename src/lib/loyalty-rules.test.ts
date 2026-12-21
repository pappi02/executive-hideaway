import assert from "node:assert/strict";
import { test } from "node:test";
import { LoyaltyInputError, normalizeEmail, pointsEarned, redemption, sixDigits } from "./loyalty-rules";

test("emails are trimmed and lower-cased; junk is refused", () => {
  assert.equal(normalizeEmail("  Wanjiku@Example.COM "), "wanjiku@example.com");
  for (const bad of ["", "no-at-sign", "a@b", "a b@c.com", 42, null]) {
    assert.throws(() => normalizeEmail(bad), LoyaltyInputError, String(bad));
  }
});

test("one point per full KSh 100 of food and drinks, after any discount", () => {
  assert.equal(pointsEarned(3350, 0), 33);
  assert.equal(pointsEarned(99, 0), 0);
  assert.equal(pointsEarned(3350, 300), 30);
  assert.equal(pointsEarned(200, 500), 0);
});

test("points are spent in blocks of 100, never beyond balance or subtotal", () => {
  assert.deepEqual(redemption(undefined, 500, 2000), { points: 0, discount: 0 });
  assert.deepEqual(redemption(250, 500, 2000), { points: 200, discount: 200 });
  assert.deepEqual(redemption(500, 500, 350), { points: 300, discount: 300 });
  assert.deepEqual(redemption(50, 500, 2000), { points: 0, discount: 0 });
  assert.throws(() => redemption(600, 500, 2000), /don't have that many/);
  assert.throws(() => redemption(-100, 500, 2000), LoyaltyInputError);
  assert.throws(() => redemption("100", 500, 2000), LoyaltyInputError);
});

test("codes are always six digits", () => {
  assert.equal(sixDigits(42), "000042");
  assert.equal(sixDigits(4_294_967_295), "967295");
});
