import assert from "node:assert/strict";
import { test } from "node:test";
import { DELIVERY_FEE, OrderInputError, mpesaPhone, nextStatuses, parseOrderInput, priceOrder, type PricedDish } from "./order-rules";

const base = {
  name: "Wanjiku",
  phone: "0712 345 678",
  fulfilment: "room",
  location: "12",
  payment: "room_bill",
  lines: [{ dishId: "chips", quantity: 2 }],
};

test("accepts a room order billed to the room and normalises the phone", () => {
  const order = parseOrderInput(base);
  assert.equal(order.phone, "0712345678");
  assert.equal(order.location, "12");
  assert.deepEqual(order.lines, [{ dishId: "chips", quantity: 2, note: undefined }]);
});

test("only room guests can bill to the room", () => {
  assert.throws(() => parseOrderInput({ ...base, fulfilment: "delivery", location: "Kileleshwa" }), OrderInputError);
});

test("pickup needs no location; other ways need one", () => {
  assert.equal(parseOrderInput({ ...base, fulfilment: "pickup", location: "ignored", payment: "on_delivery" }).location, null);
  assert.throws(() => parseOrderInput({ ...base, location: " " }), /Room number is required/);
  assert.throws(() => parseOrderInput({ ...base, fulfilment: "table", location: "" }), /Table or spot/);
});

test("rejects bad phones, empty bags and silly quantities", () => {
  assert.throws(() => parseOrderInput({ ...base, phone: "12" }), OrderInputError);
  assert.throws(() => parseOrderInput({ ...base, lines: [] }), /bag is empty/);
  for (const quantity of [0, -1, 1.5, 21, "2"]) {
    assert.throws(() => parseOrderInput({ ...base, lines: [{ dishId: "chips", quantity }] }), OrderInputError, String(quantity));
  }
  assert.throws(() => parseOrderInput(null), OrderInputError);
});

const menu = new Map<string, PricedDish>([
  ["chips", { id: "chips", name: "Chips", price: 350, unavailable: false }],
  ["fish", { id: "fish", name: "Whole fish", price: null, unavailable: false }],
  ["soup", { id: "soup", name: "Soup", price: 400, unavailable: true }],
]);

test("prices from the menu and adds the delivery fee only for delivery", () => {
  const room = priceOrder([{ dishId: "chips", quantity: 2 }], menu, "room");
  assert.deepEqual([room.subtotal, room.deliveryFee, room.total], [700, 0, 700]);
  const delivery = priceOrder([{ dishId: "chips", quantity: 1 }], menu, "delivery");
  assert.equal(delivery.total, 350 + DELIVERY_FEE);
});

test("won't price missing, unavailable or unpriced dishes", () => {
  assert.throws(() => priceOrder([{ dishId: "nope", quantity: 1 }], menu, "room"), /no longer on the menu/);
  assert.throws(() => priceOrder([{ dishId: "soup", quantity: 1 }], menu, "room"), /not available/);
  assert.throws(() => priceOrder([{ dishId: "fish", quantity: 1 }], menu, "room"), /priced on request/);
});

test("turns Kenyan numbers into M-Pesa form", () => {
  assert.equal(mpesaPhone("0712345678"), "254712345678");
  assert.equal(mpesaPhone("+254 112 345 678"), "254112345678");
  assert.equal(mpesaPhone("+447700900123"), null);
});

test("finished orders can't move; pickup never goes on the way", () => {
  assert.deepEqual(nextStatuses("completed", "room"), []);
  assert.deepEqual(nextStatuses("cancelled", "pickup"), []);
  assert.ok(!nextStatuses("preparing", "pickup").includes("on_the_way"));
  assert.ok(nextStatuses("ready", "delivery").includes("on_the_way"));
});
