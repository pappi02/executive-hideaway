import assert from "node:assert/strict";
import { test } from "node:test";
import { darajaTimestamp, parseStkCallback } from "./mpesa";

test("timestamps in Nairobi time", () => {
  assert.equal(darajaTimestamp(new Date("2026-12-21T22:30:05Z")), "20261222013005");
});

test("reads a successful callback", () => {
  const result = parseStkCallback({
    Body: {
      stkCallback: {
        MerchantRequestID: "m",
        CheckoutRequestID: "ws_CO_1",
        ResultCode: 0,
        ResultDesc: "The service request is processed successfully.",
        CallbackMetadata: {
          Item: [
            { Name: "Amount", Value: 700 },
            { Name: "MpesaReceiptNumber", Value: "NLJ7RT61SV" },
            { Name: "PhoneNumber", Value: 254712345678 },
          ],
        },
      },
    },
  });
  assert.deepEqual(result, { checkoutRequestId: "ws_CO_1", state: "paid", receipt: "NLJ7RT61SV", amount: 700, message: "The service request is processed successfully." });
});

test("reads a cancelled prompt and ignores junk", () => {
  const result = parseStkCallback({ Body: { stkCallback: { CheckoutRequestID: "ws_CO_2", ResultCode: 1032, ResultDesc: "Request cancelled by user" } } });
  assert.equal(result?.state, "failed");
  assert.equal(result?.state === "failed" && result.message, "The payment was cancelled on the phone.");
  assert.equal(parseStkCallback({ hello: 1 }), null);
  assert.equal(parseStkCallback(null), null);
});
