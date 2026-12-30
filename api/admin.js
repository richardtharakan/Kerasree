import { db, tooMany, hit, ip, isAdmin, json, body, page, log, STYLE, STATUSES } from "./_db.js";

export function GET() {
  return page(`<!doctype html><html lang="en"><head><title>Orders | KeraSree Mission</title>${STYLE}</head><body>
<h1>Orders</h1>
<form id="f"><input id="pw" type="password" placeholder="Admin password" aria-label="Admin password" autocomplete="current-password" required><button>Log in</button></form>
<p id="msg" role="status"></p><div id="tools" hidden><button id="reload">Refresh</button> <button id="csv">Download all (CSV)</button> <button id="out">Log out</button></div><div id="list"></div>
<script>
const $ = i => document.getElementById(i), STATUSES = ${JSON.stringify(STATUSES)};
let pw = "";
const call = async data => {
  const r = await fetch("/api/admin", { method: "POST", headers: { "x-admin-password": encodeURIComponent(pw) }, body: JSON.stringify(data) });
  const j = await r.json(); if (!r.ok) throw new Error(j.error); return j;
};
const el = (tag, text) => { const e = document.createElement(tag); e.textContent = text; return e; };
const when = d => new Date(d).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" });
const list = o => o.items.map(i => i.name + " x " + i.qty).join(", ");
$("csv").onclick = async () => {
  try {
    const { orders } = await call({ all: true });
    const cell = v => { let t = String(v ?? ""); if (/^[=+\\-@\\t\\r]/.test(t)) t = "'" + t; return '"' + t.replace(/"/g, '""') + '"'; };
    const rows = [["Order", "Date", "Name", "Phone", "Address", "Items", "Total", "Status", "UPI reference", "Courier", "Tracking number"],
      ...orders.map(o => [o.id, when(o.created), o.name, o.phone, o.address, list(o), o.total, o.status, o.utr, o.courier, o.awb])];
    const a = el("a", ""); a.href = URL.createObjectURL(new Blob(["\\ufeff" + rows.map(r => r.map(cell).join(",")).join("\\r\\n")], { type: "text/csv" })); a.download = "kerasree-orders.csv"; a.click();
  } catch (e) { $("msg").textContent = e.message; }
};
async function load() {
  $("msg").textContent = "Loading…";
  try {
    const { orders, events } = await call({});
    $("f").hidden = true; $("tools").hidden = false;
    $("msg").textContent = orders.length ? orders.length + " latest orders" : "No orders yet.";
    const used = {};
    orders.forEach(o => { if (o.utr) used[o.utr] = (used[o.utr] || 0) + 1; });
    $("list").replaceChildren(...orders.map(o => {
      const c = el("div", ""); c.className = "card";
      c.append(el("b", o.id + " · ₹" + o.total), el("div", [when(o.created), o.name + " · " + o.phone, o.address, list(o),
        "UPI reference: " + (o.utr || "not received") + (used[o.utr] > 1 ? "  ⚠ SAME NUMBER ON ANOTHER ORDER" : "")].join("\\n")));
      const s = el("select", ""); s.setAttribute("aria-label", "Status of " + o.id);
      s.append(...STATUSES.map(v => el("option", v))); s.value = o.status;
      const field = (label, value) => { const i = el("input", ""); i.placeholder = label; i.setAttribute("aria-label", label); i.value = value || ""; return i; };
      const courier = field("Courier name", o.courier), awb = field("Courier tracking number", o.awb), utr = field("UPI reference number", o.utr);
      const save = el("button", "Save");
      save.onclick = async () => { try { await call({ id: o.id, status: s.value, courier: courier.value, awb: awb.value, utr: utr.value }); await load(); $("msg").textContent = o.id + " saved"; } catch (e) { $("msg").textContent = e.message; } };
      const slip = el("button", "Print packing slip");
      slip.onclick = () => { const w = open("", "_blank"); if (!w) return; const p = w.document.createElement("pre"); p.style.font = "16px/1.6 sans-serif"; p.style.whiteSpace = "pre-wrap";
        p.textContent = ["KeraSree Mission, Sarvodhaya Farm, Thrissur 680 702", "", "Order " + o.id, "", "To: " + o.name, o.address, "Phone: " + o.phone, "", list(o), "Total: ₹" + o.total].join("\\n"); w.document.body.append(p); w.print(); };
      const h = el("details", ""); h.append(el("summary", "History"), el("div", events.filter(e => e.order_id === o.id).map(e => when(e.at) + " · " + e.note).join("\\n")));
      c.append(utr, courier, awb, s, " ", save, " ", slip, h); return c;
    }));
  } catch (e) { $("msg").textContent = e.message; }
}
$("f").onsubmit = e => { e.preventDefault(); pw = $("pw").value; load(); };
$("reload").onclick = load;
$("out").onclick = () => location.reload();
</script></body></html>`);
}

export async function POST(req) {
  const b = await body(req);
  try {
    const sql = await db(), key = "admin:" + ip(req);
    if (await tooMany(sql, key, 10)) return json({ error: "Too many wrong passwords. Wait an hour." }, 429);
    if (!isAdmin(req)) { await hit(sql, key); return json({ error: "Wrong password." }, 401); }
    if (b.id) {
      if (!STATUSES.includes(b.status)) return json({ error: "Unknown status." }, 400);
      const id = String(b.id), text = v => String(v ?? "").trim().slice(0, 60) || null;
      const utr = text(b.utr), courier = text(b.courier), awb = text(b.awb);
      const [old] = await sql`SELECT status, utr, courier, awb FROM orders WHERE id = ${id}`;
      if (!old) return json({ error: "No such order." }, 404);
      await sql`UPDATE orders SET status = ${b.status}, utr = ${utr}, courier = ${courier}, awb = ${awb} WHERE id = ${id}`;
      const changes = Object.entries({ status: b.status, utr, courier, awb }).filter(([k, v]) => (old[k] ?? null) !== v).map(([k, v]) => k + ": " + (v ?? "cleared"));
      if (changes.length) await log(sql, id, changes.join(", "));
      return json({ ok: true });
    }
    if (b.all) return json({ orders: await sql`SELECT * FROM orders ORDER BY created DESC` });
    const orders = await sql`SELECT * FROM orders ORDER BY created DESC LIMIT 200`;
    const events = await sql`SELECT * FROM events WHERE order_id IN (SELECT id FROM orders ORDER BY created DESC LIMIT 200) ORDER BY at`;
    return json({ orders, events });
  } catch (e) { console.error(e.message); return json({ error: "The database is unavailable." }, 500); }
}
