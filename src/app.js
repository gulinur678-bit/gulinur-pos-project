const state = { page: "sale", products: [], debts: [], summary: null, cart: [], query: "", modal: null, selected: null, busy: false };
const $ = selector => document.querySelector(selector);
const money = value => `${new Intl.NumberFormat("uz-UZ").format(value)} so‘m`;
const qtyText = quantity => new Intl.NumberFormat("uz-UZ", { maximumFractionDigits: 3 }).format(quantity / 1000);
const safe = text => String(text ?? "").replace(/[&<>"']/g, char => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]);
const total = () => state.cart.reduce((sum, line) => sum + Math.round(line.price * line.quantity / 1000), 0);
const pages = { sale: "Yangi savdo", debts: "Qarzlar", products: "Tovarlar", summary: "Kun yakuni" };
let toastTimer;

function notice(message) {
  $("#toast").textContent = message;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $("#toast").textContent = "", 5000);
}

async function request(path, options) {
  const response = await fetch(path, options ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(options) } : undefined);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Server bilan xatolik");
  return data;
}

async function refresh() {
  const data = await request("/api/state");
  Object.assign(state, data);
  render();
}

const icon = unit => unit === "kg" ? "⚖️" : "▣";
function salePage() {
  const products = state.products.filter(p => p.name.toLocaleLowerCase("uz").includes(state.query.toLocaleLowerCase("uz")));
  return `<input id="search" class="search" aria-label="Mahsulot qidirish" placeholder="Mahsulot nomini yozing..." value="${safe(state.query)}">
    <p class="eyebrow">Mahsulotlar</p>
    ${state.products.length ? `<div class="grid">${products.map(p => `<button class="product" data-add="${p.id}" ${!p.quantity ? "disabled" : ""}>
      <span class="icon">${icon(p.unit)}</span><strong>${safe(p.name)}</strong><small>Qoldiq: ${qtyText(p.quantity)} ${p.unit}</small>
      <span class="money">${money(p.price)} / ${p.unit}</span></button>`).join("")}</div>
      ${!products.length ? '<p class="muted">Mahsulot topilmadi.</p>' : ""}` :
      '<div class="panel"><h2>Hali mahsulot yo‘q</h2><p class="muted">Avval “Tovarlar” bo‘limida birinchi mahsulotni kiriting.</p><button class="secondary" data-page="products">Tovarlarga o‘tish</button></div>'}`;
}

function cartPage() {
  if (state.page !== "sale") return `<h2>1-do‘kon</h2><p class="muted">Bu dastur lokal sinov uchun. Login va fiskal chek hali qo‘shilmagan.</p>`;
  return `<h2>Savatcha <span class="badge">${state.cart.length} mahsulot</span></h2>
    <div class="cart-list">${state.cart.length ? state.cart.map((line, index) =>
      `<div class="cart-line"><div><strong>${safe(line.name)}</strong><small>${qtyText(line.quantity)} ${line.unit} × ${money(line.price)}</small></div>
      <div><span class="money">${money(Math.round(line.price * line.quantity / 1000))}</span>
      <button data-remove="${index}" aria-label="${safe(line.name)}ni olib tashlash">×</button></div></div>`).join("") : '<p class="muted">Savatcha bo‘sh. Mahsulot tanlang.</p>'}</div>
    <div class="total"><span>Jami</span><strong>${money(total())}</strong></div>
    <button class="primary" data-modal="payment" ${!state.cart.length ? "disabled" : ""}>To‘lovga o‘tish →</button>
    <p class="hint">Naqd · Karta · Qarz · Aralash to‘lov</p>`;
}

function debtsPage() {
  const open = state.debts.filter(debt => debt.remaining > 0);
  return `<div class="panel"><h2>Ochiq qarzlar <span class="badge">${open.length} ta</span></h2>
    ${open.length ? open.map(debt => `<div class="record"><div><strong>${safe(debt.name)}</strong>
      <small>${safe(debt.phone)} · Savdo #${debt.id} · ${new Date(debt.created_at).toLocaleDateString("uz-UZ")}</small>
      <span class="hint">Boshlang‘ich qarz: ${money(debt.debt)}</span></div>
      <div><strong class="money">${money(debt.remaining)}</strong> <button class="secondary" data-pay="${debt.id}">To‘lash</button></div></div>`).join("") : '<p class="muted">Hozircha ochiq qarzlar yo‘q.</p>'}</div>
    <p class="hint">Oddiy savdo uchun mijozni ro‘yxatga olish shart emas. Qarzli savdoda ism va telefon kiritiladi.</p>`;
}

function productsPage() {
  return `<div class="panel"><div class="record"><div><h2>Mahsulotlar va qoldiq</h2><p class="muted">Mavjud tovarni boshida kiriting; yangisi kelganda qoldig‘ini oshiring.</p></div>
    <button class="primary" style="width:auto" data-modal="product">＋ Mahsulot qo‘shish</button></div>
    ${state.products.length ? state.products.map(p => `<div class="record"><div><strong>${safe(p.name)}</strong><small>${money(p.price)} / ${p.unit}</small></div>
      <div><span class="money">${qtyText(p.quantity)} ${p.unit}</span> <button class="secondary" data-stock="${p.id}">＋ Qabul qilish</button></div></div>`).join("") : '<p class="muted">Mahsulotlar hali kiritilmagan.</p>'}</div>`;
}

function summaryPage() {
  const s = state.summary;
  if (!s) return "";
  return `<p class="hint">Bugun · O‘zbekiston vaqti · ${safe(s.day)}</p><div class="stats">
    <div class="stat"><span>Sotilgan tovar</span><strong>${money(s.sold)}</strong><span class="hint">${s.count} ta savdo</span></div>
    <div class="stat"><span>Kelib tushgan pul</span><strong>${money(s.received)}</strong><span class="hint">Naqd + karta + qarz to‘lovi</span></div>
    <div class="stat"><span>Yangi qarz</span><strong>${money(s.newDebt)}</strong></div>
    <div class="stat"><span>Oldingi qarzdan tushum</span><strong>${money(s.debtCollected)}</strong></div>
    </div><div class="panel" style="margin-top:18px"><h2>To‘lov turlari</h2>
    <div class="record"><span>Bugungi savdolardan naqd</span><strong>${money(s.cash)}</strong></div>
    <div class="record"><span>Bugungi savdolardan karta</span><strong>${money(s.card)}</strong></div>
    <div class="record"><span>Eski qarzlardan to‘lov</span><strong>${money(s.debtCollected)}</strong></div></div>
    <p class="hint">Bu dastlabki kunlik ko‘rsatkichlar. Kassir smenasi va yakuniy yopish hali qo‘shilmagan.</p>`;
}

function form() {
  if (!state.modal) return "";
  let content = "";
  if (state.modal === "weight") content = `<h2>Og‘irlikni kiriting</h2><p class="muted">${safe(state.selected.name)} · ${money(state.selected.price)} / kg</p>
    <label for="quantity">Tarozidagi og‘irlik (kg)</label><input class="field" id="quantity" name="quantity" inputmode="decimal" placeholder="Masalan: 1.250" required>`;
  if (state.modal === "payment") content = `<h2>To‘lov</h2><p>Jami: <strong>${money(total())}</strong></p>
    <label for="cash">Naqd (so‘m)</label><input class="field" id="cash" name="cash" type="number" min="0" step="1" value="0" required>
    <label for="card">Karta (so‘m)</label><input class="field" id="card" name="card" type="number" min="0" step="1" value="0" required>
    <p class="hint">Qolgan summa qarz bo‘ladi. Qarz bo‘lsa mijozning ismi va telefonini kiriting.</p>
    <label for="customer">Mijoz ismi</label><input class="field" id="customer" name="customer">
    <label for="phone">Telefon raqami</label><input class="field" id="phone" name="phone" placeholder="+998 90 123 45 67">`;
  if (state.modal === "product") content = `<h2>Yangi mahsulot</h2>
    <label for="name">Nomi</label><input class="field" id="name" name="name" maxlength="120" required>
    <label for="unit">O‘lchov</label><select class="field" id="unit" name="unit"><option value="dona">Dona</option><option value="kg">Kilogramm</option></select>
    <label for="price">Bir birlik narxi (so‘m)</label><input class="field" id="price" name="price" type="number" min="1" step="1" required>
    <label for="quantity">Boshlang‘ich qoldiq</label><input class="field" id="quantity" name="quantity" inputmode="decimal" placeholder="Masalan: 10 yoki 2.5" required>`;
  if (state.modal === "stock") content = `<h2>Tovar qabul qilish</h2><p class="muted">${safe(state.selected.name)} · Hozir: ${qtyText(state.selected.quantity)} ${state.selected.unit}</p>
    <label for="quantity">Kelgan miqdor (${state.selected.unit})</label><input class="field" id="quantity" name="quantity" inputmode="decimal" required>`;
  if (state.modal === "debt") content = `<h2>Qarzni to‘lash</h2><p class="muted">${safe(state.selected.name)} · Qolgan qarz: ${money(state.selected.remaining)}</p>
    <label for="amount">To‘lov summasi (so‘m)</label><input class="field" id="amount" name="amount" type="number" min="1" max="${state.selected.remaining}" step="1" required>
    <label for="method">To‘lov usuli</label><select class="field" id="method" name="method"><option value="cash">Naqd</option><option value="card">Karta</option></select>`;
  return `<div class="backdrop"><form id="modal-form" class="modal">${content}
    <div class="actions"><button class="secondary" type="button" data-close>Bekor qilish</button>
    <button class="primary" type="submit" ${state.busy ? "disabled" : ""}>Saqlash</button></div></form></div>`;
}

function render() {
  $("#title").textContent = pages[state.page];
  document.querySelectorAll(".nav-button").forEach(button => button.classList.toggle("active", button.dataset.page === state.page));
  $("#content").innerHTML = { sale: salePage, debts: debtsPage, products: productsPage, summary: summaryPage }[state.page]();
  $("#cart-panel").innerHTML = cartPage();
  $("#overlay").innerHTML = form();
  if (state.modal) $("#modal-form input")?.focus();
}

// Decimal quantities are sent as integer thousandths: no floating-point stock in the DB.
function toQuantity(text, unit) {
  const normalized = String(text).trim().replace(",", ".");
  if (!/^\d+(\.\d{1,3})?$/.test(normalized)) throw new Error("Miqdorni 3 xonagacha kiriting");
  const [whole, fraction = ""] = normalized.split(".");
  const quantity = Number(whole) * 1000 + Number(fraction.padEnd(3, "0"));
  if (!Number.isSafeInteger(quantity) || quantity <= 0) throw new Error("Miqdor 0 dan katta bo‘lishi kerak");
  if (unit === "dona" && quantity % 1000) throw new Error("Dona butun son bo‘lishi kerak");
  return quantity;
}

document.addEventListener("input", event => {
  if (event.target.id !== "search") return;
  state.query = event.target.value;
  const position = event.target.selectionStart;
  $("#content").innerHTML = salePage();
  $("#search").focus();
  $("#search").setSelectionRange(position, position);
});

document.addEventListener("click", event => {
  const target = event.target.closest("[data-page],[data-add],[data-remove],[data-modal],[data-close],[data-stock],[data-pay]");
  if (!target || state.busy) return;
  if (target.dataset.page) { state.page = target.dataset.page; state.query = ""; }
  if (target.dataset.add) {
    const product = state.products.find(p => p.id === Number(target.dataset.add));
    if (!product) return;
    if (product.unit === "kg") { state.selected = product; state.modal = "weight"; }
    else state.cart.push({ ...product, quantity: 1000 });
  }
  if (target.dataset.remove !== undefined) state.cart.splice(Number(target.dataset.remove), 1);
  if (target.dataset.modal) state.modal = target.dataset.modal;
  if (target.dataset.stock) { state.selected = state.products.find(p => p.id === Number(target.dataset.stock)); state.modal = "stock"; }
  if (target.dataset.pay) { state.selected = state.debts.find(d => d.id === Number(target.dataset.pay)); state.modal = "debt"; }
  if (target.dataset.close !== undefined) { state.modal = null; state.selected = null; }
  render();
});

document.addEventListener("submit", async event => {
  if (event.target.id !== "modal-form") return;
  event.preventDefault();
  if (state.busy) return;
  const data = Object.fromEntries(new FormData(event.target));
  try {
    let result;
    state.busy = true;
    event.target.querySelector('[type="submit"]').disabled = true;
    if (state.modal === "weight") state.cart.push({ ...state.selected, quantity: toQuantity(data.quantity, "kg") });
    if (state.modal === "product") result = await request("/api/products", { name: data.name, unit: data.unit, price: Number(data.price), quantity: toQuantity(data.quantity, data.unit) });
    if (state.modal === "stock") result = await request(`/api/products/${state.selected.id}/stock`, { quantity: toQuantity(data.quantity, state.selected.unit) });
    if (state.modal === "debt") result = await request(`/api/debts/${state.selected.id}/payments`, { amount: Number(data.amount), method: data.method });
    if (state.modal === "payment") {
      const cash = Number(data.cash), card = Number(data.card);
      if (!Number.isSafeInteger(cash) || !Number.isSafeInteger(card) || cash < 0 || card < 0) throw new Error("To‘lovni tekshiring");
      result = await request("/api/sales", {
        items: state.cart.map(line => ({ productId: line.id, quantity: line.quantity })),
        cash, card, customer: { name: data.customer, phone: data.phone }
      });
      state.cart = [];
      notice(`Savdo #${result.id} saqlandi · ${money(result.total)} · qarz ${money(result.debt)}`);
    } else notice("Saqlandi");
    state.modal = null; state.selected = null;
    await refresh();
  } catch (error) {
    notice(error.message);
    event.target.querySelector('[type="submit"]').disabled = false;
  } finally { state.busy = false; }
});

refresh().catch(error => notice(error.message));
