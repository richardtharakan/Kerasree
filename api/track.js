import { db, tooMany, hit, ip, digits, json, body, page, log, STYLE } from "./_db.js";

export function GET() {
  return page(`<!doctype html><html lang="en"><head><title>Track your order | KeraSree Mission</title>${STYLE}</head><body>
<p><a href="/">← KeraSree Mission</a></p><h1>Track your order</h1>
<form id="f"><input id="id" placeholder="Order number, like KS-ABC234" aria-label="Order number" required>
<input id="ph" type="tel" placeholder="Phone number used for the order" aria-label="Phone number" required><button>Check status</button></form>
<div id="out" role="status"></div>
<form id="pf" hidden><p>Paid by UPI? Enter the 12-digit UPI reference (UTR) number shown in your payment app. Never share your UPI PIN.</p>
<input id="utr" inputmode="numeric" pattern="[0-9 ]{12,16}" placeholder="12-digit UPI reference number" aria-label="UPI reference number" required><button>Submit payment reference</button></form>
<script>
const $ = i => document.getElementById(i);
$("id").value = new URLSearchParams(location.search).get("id") || "";
const check = async utr => {
  const out = $("out"); out.className = "card"; out.textContent = "Checking…";
  try {
    const o = await (await fetch("/api/track", { method: "POST", body: JSON.stringify({ id: $("id").value, phone: $("ph").value, utr }) })).json();
    out.textContent = o.error || [o.id, "Status: " + o.status, ...o.items.map(i => i.name + " x " + i.qty), "Total: ₹" + o.total,
      o.utr && "Payment reference received: " + o.utr, o.awb && "Sent by " + (o.courier || "courier") + ", tracking number " + o.awb].filter(Boolean).join("\\n");
    $("pf").hidden = !!o.error || !!o.utr || o.status !== "New";
  } catch { out.textContent = "Could not check. Please try again."; }
};
$("f").onsubmit = e => { e.preventDefault(); check(); };
$("pf").onsubmit = e => { e.preventDefault(); check($("utr").value); };
</script></body></html>`);
}

export async function POST(req) {
  const b = await body(req);
  try {
    const sql = await db(), key = "track:" + ip(req);
    if (await tooMany(sql, key, 30)) return json({ error: "Too many tries. Please wait an hour." }, 429);
    await hit(sql, key);
    const id = String(b.id ?? "").trim().toUpperCase().slice(0, 20);
    const [o] = await sql`SELECT id, phone, items, total, status, utr, courier, awb FROM orders WHERE id = ${id}`;
    if (!o || digits(o.phone) !== digits(b.phone)) return json({ error: "No order matches that number and phone." }, 404);
    if (b.utr && !o.utr && o.status === "New") {
      const utr = String(b.utr).replace(/\s/g, "");
      if (!/^\d{12}$/.test(utr)) return json({ error: "The UPI reference number has 12 digits." }, 400);
      await sql`UPDATE orders SET utr = ${utr} WHERE id = ${id}`;
      await log(sql, id, "Customer sent UPI reference " + utr);
      o.utr = utr;
    }
    const { phone, ...safe } = o;
    return json(safe);
  } catch (e) { console.error(e.message); return json({ error: "Tracking is unavailable right now." }, 500); }
}
