import { test } from "node:test";
import { strict as assert } from "node:assert";
import { Store } from "../src/store.js";

test("sale, partial debt payment and daily received money", () => {
  const store = new Store(":memory:");
  try {
    const id = store.addProduct({ name: "Pomidor", unit: "kg", price: 18000, quantity: 5000 });
    const sale = store.sell({
      items: [{ productId: id, quantity: 1500 }],
      cash: 10000, card: 2000,
      customer: { name: "Madina", phone: "+998 90 123 45 67" }
    }, 1, "2026-12-01T09:00:00.000Z");
    assert.deepEqual({ total: sale.total, debt: sale.debt }, { total: 27000, debt: 15000 });
    assert.equal(store.products()[0].quantity, 3500);
    assert.equal(store.debts()[0].remaining, 15000);
    assert.deepEqual(store.payDebt(sale.id, 5000, "cash", 1, "2026-12-01T10:00:00.000Z"), { remaining: 10000 });
    const summary = store.daySummary(1, "2026-12-01");
    assert.deepEqual({ sold: summary.sold, received: summary.received, debtCollected: summary.debtCollected }, { sold: 27000, received: 17000, debtCollected: 5000 });
    store.payDebt(sale.id, 10000, "card");
    assert.equal(store.debts()[0].remaining, 0);
  } finally { store.close(); }
});

test("failed sale rolls back stock and customer", () => {
  const store = new Store(":memory:");
  try {
    const id = store.addProduct({ name: "Non", unit: "dona", price: 4000, quantity: 1000 });
    assert.throws(() => store.sell({
      items: [{ productId: id, quantity: 1000 }, { productId: id, quantity: 1000 }],
      cash: 0, card: 0, customer: { name: "Aziza", phone: "+998 91 123 45 67" }
    }), /qoldiq yetarli emas/);
    assert.equal(store.products()[0].quantity, 1000);
    assert.equal(store.debts().length, 0);
    assert.equal(store.db.prepare("SELECT COUNT(*) AS count FROM customers").get().count, 0);
  } finally { store.close(); }
});

test("dona and overpayment are rejected", () => {
  const store = new Store(":memory:");
  try {
    const id = store.addProduct({ name: "Cola", unit: "dona", price: 14000, quantity: 2000 });
    assert.throws(() => store.sell({ items: [{ productId: id, quantity: 500 }], cash: 0, card: 0 }), /butun son/);
    assert.throws(() => store.sell({ items: [{ productId: id, quantity: 1000 }], cash: 15000, card: 0 }), /jami savdodan katta/);
    assert.equal(store.products()[0].quantity, 2000);
  } finally { store.close(); }
});
