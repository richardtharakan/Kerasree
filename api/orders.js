import { randomInt } from "node:crypto";
import { db, tooMany, hit, ip, digits, json, body, log, PRICES } from "./_db.js";

const code = () => "KS-" + Array.from({ length: 6 }, () => "23456789ABCDEFGHJKMNPQRSTUVWXYZ"[randomInt(31)]).join("");

export async function POST(req) {
  const b = await body(req);
  const name = String(b.name ?? "").trim().slice(0, 100), phone = String(b.phone ?? "").trim().slice(0, 20), address = String(b.address ?? "").trim().slice(0, 600);
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 20)
    .map(i => ({ name: String(i?.name), qty: Number(i?.qty), price: PRICES[String(i?.name)] }))
    .filter(i => Object.hasOwn(PRICES, i.name) && Number.isInteger(i.qty) && i.qty > 0 && i.qty <= 999);
  if (!name || digits(phone).length < 10 || !address || !items.length) return json({ error: "Please check your details." }, 400);
  const total = items.reduce((a, i) => a + PRICES[i.name] * i.qty, 0);
  try {
    const sql = await db();
    const key = "order:" + ip(req);
    if (await tooMany(sql, key, 20) || await tooMany(sql, "order:all", 200)) return json({ error: "Too many orders. Please try later." }, 429);
    await hit(sql, key); await hit(sql, "order:all");
    const id = code();
    await sql`INSERT INTO orders (id, name, phone, address, items, total) VALUES (${id}, ${name}, ${phone}, ${address}, ${JSON.stringify(items)}, ${total})`;
    await log(sql, id, "Order placed, total ₹" + total);
    return json({ id, total });
  } catch (e) { console.error(e.message); return json({ error: "Could not save the order." }, 500); }
}
