import { createServer } from "node:http";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { Store } from "./store.js";

mkdirSync(".data", { recursive: true });
const store = new Store(join(".data", "pos.sqlite"));
const page = readFileSync(new URL("./index.html", import.meta.url));
const script = readFileSync(new URL("./app.js", import.meta.url));
const stylesheet = readFileSync(new URL("./style.css", import.meta.url));
const json = (res, status, data) => {
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  res.end(JSON.stringify(data));
};
const body = async req => {
  let text = "";
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 100_000) throw new Error("So‘rov juda katta");
  }
  try { return JSON.parse(text); } catch { throw new Error("JSON noto‘g‘ri"); }
};

const server = createServer(async (req, res) => {
  try {
    const path = new URL(req.url, "http://localhost").pathname;
    if (req.method === "GET" && ["/", "/app.js", "/style.css"].includes(path)) {
      const [content, type] = path === "/" ? [page, "text/html"] : path === "/app.js" ? [script, "text/javascript"] : [stylesheet, "text/css"];
      res.writeHead(200, { "Content-Type": `${type}; charset=utf-8`, "Cache-Control": "no-store" });
      res.end(content);
    } else if (req.method === "GET" && path === "/api/state") {
      json(res, 200, { products: store.products(), debts: store.debts(), summary: store.daySummary() });
    } else if (req.method === "POST" && path === "/api/products") {
      json(res, 201, { id: store.addProduct(await body(req)) });
    } else if (req.method === "POST" && /^\/api\/products\/\d+\/stock$/.test(path)) {
      const id = Number(path.split("/")[3]);
      store.addStock(id, (await body(req)).quantity);
      json(res, 200, { ok: true });
    } else if (req.method === "POST" && path === "/api/sales") {
      json(res, 201, store.sell(await body(req)));
    } else if (req.method === "POST" && /^\/api\/debts\/\d+\/payments$/.test(path)) {
      const id = Number(path.split("/")[3]);
      const payment = await body(req);
      json(res, 201, store.payDebt(id, payment.amount, payment.method));
    } else {
      json(res, 404, { error: "Sahifa topilmadi" });
    }
  } catch (error) {
    json(res, 400, { error: error.message });
  }
});

// Deliberately loopback-only: no authentication, no fiscal integration, no production use.
server.listen(4173, "127.0.0.1", () => console.log("Sinov POS: http://127.0.0.1:4173"));
