import { DatabaseSync } from "node:sqlite";

const MAX_AMOUNT = 1_000_000_000_000;
const integer = (value, name, min = 0) => {
  if (!Number.isSafeInteger(value) || value < min || value > MAX_AMOUNT) {
    throw new Error(`${name}: noto‘g‘ri qiymat`);
  }
  return value;
};

export class Store {
  constructor(filename) {
    this.db = new DatabaseSync(filename);
    this.db.exec("PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL");
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS tenants (
        id INTEGER PRIMARY KEY, name TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS shops (
        id INTEGER PRIMARY KEY, tenant_id INTEGER NOT NULL REFERENCES tenants(id), name TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY, tenant_id INTEGER NOT NULL REFERENCES tenants(id),
        name TEXT NOT NULL, unit TEXT NOT NULL CHECK(unit IN ('dona','kg')),
        price INTEGER NOT NULL CHECK(price >= 0)
      );
      CREATE TABLE IF NOT EXISTS stock (
        shop_id INTEGER NOT NULL REFERENCES shops(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        quantity INTEGER NOT NULL CHECK(quantity >= 0),
        PRIMARY KEY(shop_id, product_id)
      );
      CREATE TABLE IF NOT EXISTS customers (
        id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops(id),
        name TEXT NOT NULL, phone TEXT NOT NULL,
        UNIQUE(shop_id, phone)
      );
      CREATE TABLE IF NOT EXISTS sales (
        id INTEGER PRIMARY KEY, shop_id INTEGER NOT NULL REFERENCES shops(id),
        customer_id INTEGER REFERENCES customers(id),
        total INTEGER NOT NULL, cash INTEGER NOT NULL, card INTEGER NOT NULL,
        debt INTEGER NOT NULL, created_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sale_items (
        id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES sales(id),
        product_id INTEGER NOT NULL REFERENCES products(id),
        name TEXT NOT NULL, unit TEXT NOT NULL, quantity INTEGER NOT NULL,
        price INTEGER NOT NULL, total INTEGER NOT NULL
      );
      CREATE TABLE IF NOT EXISTS debt_payments (
        id INTEGER PRIMARY KEY, sale_id INTEGER NOT NULL REFERENCES sales(id),
        amount INTEGER NOT NULL CHECK(amount > 0), method TEXT NOT NULL CHECK(method IN ('cash','card')),
        created_at TEXT NOT NULL
      );
    `);
    this.db.prepare("INSERT OR IGNORE INTO tenants (id,name) VALUES (1,'Gulinur')").run();
    this.db.prepare("INSERT OR IGNORE INTO shops (id,tenant_id,name) VALUES (1,1,'1-do‘kon')").run();
  }

  close() { this.db.close(); }

  transaction(fn) {
    this.db.exec("BEGIN IMMEDIATE");
    try {
      const result = fn();
      this.db.exec("COMMIT");
      return result;
    } catch (error) {
      this.db.exec("ROLLBACK");
      throw error;
    }
  }

  products(shopId = 1) {
    return this.db.prepare(`
      SELECT p.id, p.name, p.unit, p.price, s.quantity
      FROM products p JOIN stock s ON s.product_id = p.id
      JOIN shops sh ON sh.id = s.shop_id AND sh.tenant_id = p.tenant_id
      WHERE s.shop_id = ? ORDER BY p.name COLLATE NOCASE
    `).all(shopId);
  }

  addProduct({ name, unit, price, quantity }, shopId = 1) {
    if (typeof name !== "string" || !name.trim() || name.length > 120) throw new Error("Mahsulot nomini kiriting");
    if (!["dona", "kg"].includes(unit)) throw new Error("O‘lchov birligi noto‘g‘ri");
    integer(price, "Narx", 1);
    integer(quantity, "Qoldiq");
    if (unit === "dona" && quantity % 1000) throw new Error("Dona butun son bo‘lishi kerak");
    return this.transaction(() => {
      const tenant = this.db.prepare("SELECT tenant_id FROM shops WHERE id=?").get(shopId);
      if (!tenant) throw new Error("Do‘kon topilmadi");
      const product = this.db.prepare("INSERT INTO products(tenant_id,name,unit,price) VALUES(?,?,?,?)").run(tenant.tenant_id, name.trim(), unit, price);
      this.db.prepare("INSERT INTO stock(shop_id,product_id,quantity) VALUES(?,?,?)").run(shopId, product.lastInsertRowid, quantity);
      return Number(product.lastInsertRowid);
    });
  }

  addStock(productId, quantity, shopId = 1) {
    integer(productId, "Mahsulot", 1);
    integer(quantity, "Miqdor", 1);
    return this.transaction(() => {
      const row = this.db.prepare(`
        SELECT p.unit FROM stock s JOIN products p ON p.id=s.product_id
        JOIN shops sh ON sh.id=s.shop_id AND sh.tenant_id=p.tenant_id
        WHERE s.shop_id=? AND s.product_id=?
      `).get(shopId, productId);
      if (!row) throw new Error("Mahsulot topilmadi");
      if (row.unit === "dona" && quantity % 1000) throw new Error("Dona butun son bo‘lishi kerak");
      this.db.prepare("UPDATE stock SET quantity=quantity+? WHERE shop_id=? AND product_id=?").run(quantity, shopId, productId);
    });
  }

  sell({ items, cash, card, customer }, shopId = 1, createdAt = new Date().toISOString()) {
    if (!Array.isArray(items) || !items.length || items.length > 100) throw new Error("Savatcha bo‘sh yoki juda katta");
    integer(cash, "Naqd");
    integer(card, "Karta");
    if (typeof createdAt !== "string" || !Number.isFinite(Date.parse(createdAt))) throw new Error("Sana noto‘g‘ri");
    return this.transaction(() => {
      const lines = items.map(item => {
        integer(item.productId, "Mahsulot", 1);
        integer(item.quantity, "Miqdor", 1);
        const product = this.db.prepare(`
          SELECT p.id,p.name,p.unit,p.price,s.quantity AS stock
          FROM products p JOIN stock s ON s.product_id=p.id
          JOIN shops sh ON sh.id=s.shop_id AND sh.tenant_id=p.tenant_id
          WHERE p.id=? AND s.shop_id=?
        `).get(item.productId, shopId);
        if (!product) throw new Error("Mahsulot topilmadi");
        if (product.unit === "dona" && item.quantity % 1000) throw new Error("Dona butun son bo‘lishi kerak");
        const total = Math.round(product.price * item.quantity / 1000);
        integer(total, "Summa", 1);
        return { ...product, quantity: item.quantity, total };
      });
      const total = lines.reduce((n, line) => n + line.total, 0);
      integer(total, "Jami", 1);
      if (cash + card > total) throw new Error("To‘lov summasi jami savdodan katta");
      const debt = total - cash - card;
      let customerId = null;
      if (debt) {
        if (!customer || typeof customer.name !== "string" || !customer.name.trim() ||
          typeof customer.phone !== "string" || !/^\+?[0-9 ()-]{7,20}$/.test(customer.phone.trim())) {
          throw new Error("Qarz uchun mijoz ismi va telefonini kiriting");
        }
        const phone = customer.phone.replace(/\D/g, "");
        const existing = this.db.prepare("SELECT id FROM customers WHERE shop_id=? AND phone=?").get(shopId, phone);
        if (existing) {
          customerId = existing.id;
          this.db.prepare("UPDATE customers SET name=? WHERE id=?").run(customer.name.trim(), customerId);
        } else {
          customerId = Number(this.db.prepare("INSERT INTO customers(shop_id,name,phone) VALUES(?,?,?)").run(shopId, customer.name.trim(), phone).lastInsertRowid);
        }
      }
      // Decrement each line in the same transaction; duplicate items cannot oversell.
      for (const line of lines) {
        const result = this.db.prepare("UPDATE stock SET quantity=quantity-? WHERE shop_id=? AND product_id=? AND quantity>=?").run(line.quantity, shopId, line.id, line.quantity);
        if (!result.changes) throw new Error(`${line.name}: qoldiq yetarli emas`);
      }
      const sale = this.db.prepare("INSERT INTO sales(shop_id,customer_id,total,cash,card,debt,created_at) VALUES(?,?,?,?,?,?,?)")
        .run(shopId, customerId, total, cash, card, debt, createdAt);
      for (const line of lines) {
        this.db.prepare("INSERT INTO sale_items(sale_id,product_id,name,unit,quantity,price,total) VALUES(?,?,?,?,?,?,?)")
          .run(sale.lastInsertRowid, line.id, line.name, line.unit, line.quantity, line.price, line.total);
      }
      return { id: Number(sale.lastInsertRowid), total, cash, card, debt };
    });
  }

  debts(shopId = 1) {
    return this.db.prepare(`
      SELECT s.id, s.total, s.debt, s.created_at, c.name, c.phone,
        s.debt - COALESCE((SELECT SUM(amount) FROM debt_payments WHERE sale_id=s.id),0) AS remaining
      FROM sales s JOIN customers c ON c.id=s.customer_id AND c.shop_id=s.shop_id
      WHERE s.shop_id=? AND s.debt>0 ORDER BY s.id DESC
    `).all(shopId);
  }

  payDebt(saleId, amount, method, shopId = 1, createdAt = new Date().toISOString()) {
    integer(saleId, "Qarz", 1);
    integer(amount, "To‘lov", 1);
    if (!["cash", "card"].includes(method)) throw new Error("To‘lov turi noto‘g‘ri");
    return this.transaction(() => {
      const sale = this.db.prepare(`
        SELECT debt - COALESCE((SELECT SUM(amount) FROM debt_payments WHERE sale_id=s.id),0) AS remaining
        FROM sales s WHERE s.id=? AND s.shop_id=?
      `).get(saleId, shopId);
      if (!sale || sale.remaining < amount) throw new Error("Qarz topilmadi yoki to‘lov qoldiqdan katta");
      this.db.prepare("INSERT INTO debt_payments(sale_id,amount,method,created_at) VALUES(?,?,?,?)")
        .run(saleId, amount, method, createdAt);
      return { remaining: sale.remaining - amount };
    });
  }

  daySummary(shopId = 1, day = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Tashkent" })) {
    const from = new Date(`${day}T00:00:00+05:00`).toISOString();
    const to = new Date(new Date(`${day}T00:00:00+05:00`).getTime() + 86400000).toISOString();
    const sales = this.db.prepare(`
      SELECT COALESCE(SUM(total),0) AS sold, COALESCE(SUM(cash),0) AS cash,
        COALESCE(SUM(card),0) AS card, COALESCE(SUM(debt),0) AS newDebt,
        COUNT(*) AS count FROM sales WHERE shop_id=? AND created_at>=? AND created_at<?
    `).get(shopId, from, to);
    const payments = this.db.prepare(`
      SELECT COALESCE(SUM(p.amount),0) AS collected FROM debt_payments p
      JOIN sales s ON s.id=p.sale_id
      WHERE s.shop_id=? AND p.created_at>=? AND p.created_at<?
    `).get(shopId, from, to);
    return { day, ...sales, debtCollected: payments.collected, received: sales.cash + sales.card + payments.collected };
  }
}
