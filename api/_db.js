import { neon } from "@neondatabase/serverless";
import { createHash, timingSafeEqual } from "node:crypto";

// Keep these the same as the prices shown on the website (fx.js).
export const PRICES = { "Stem Feed": 980, "Rizo": 2010, "End Musca Tape": 1085, "Fly Trap Kit": 2035 };
export const STATUSES = ["New", "Paid", "Shipped", "Delivered", "Cancelled"];

let ready;
export async function db() {
  const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
  if (!url) throw new Error("Database is not connected");
  const sql = neon(url);
  ready ??= (async () => {
    await sql`CREATE TABLE IF NOT EXISTS orders (id text PRIMARY KEY, created timestamptz NOT NULL DEFAULT now(),
      name text NOT NULL, phone text NOT NULL, address text NOT NULL, items jsonb NOT NULL, total integer NOT NULL,
      status text NOT NULL DEFAULT 'New')`;
    await sql`ALTER TABLE orders ADD COLUMN IF NOT EXISTS utr text, ADD COLUMN IF NOT EXISTS courier text, ADD COLUMN IF NOT EXISTS awb text`;
    await sql`CREATE TABLE IF NOT EXISTS events (order_id text NOT NULL, at timestamptz NOT NULL DEFAULT now(), note text NOT NULL)`;
    await sql`CREATE TABLE IF NOT EXISTS hits (key text NOT NULL, at timestamptz NOT NULL DEFAULT now())`;
  })().catch(e => { ready = null; throw e; });
  await ready;
  return sql;
}

// True when this key has been used too often in the last hour.
export async function tooMany(sql, key, max) {
  await sql`DELETE FROM hits WHERE at < now() - interval '1 hour'`;
  const [{ n }] = await sql`SELECT count(*)::int AS n FROM hits WHERE key = ${key}`;
  return n >= max;
}
export const hit = (sql, key) => sql`INSERT INTO hits (key) VALUES (${key})`;

export const log = (sql, id, note) => sql`INSERT INTO events (order_id, note) VALUES (${id}, ${note})`;
export const ip = req => (req.headers.get("x-real-ip") || req.headers.get("x-forwarded-for") || "?").split(",")[0].trim();
export const digits = s => String(s ?? "").replace(/\D/g, "").slice(-10);
export const json = (data, status = 200) => Response.json(data, { status, headers: { "cache-control": "no-store" } });
export const page = html => new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-frame-options": "DENY", "referrer-policy": "no-referrer" } });
export const body = async req => { try { const t = await req.text(); return t.length < 5000 ? JSON.parse(t) || {} : {}; } catch { return {}; } };

export function isAdmin(req) {
  const want = process.env.ADMIN_PASSWORD;
  if (!want) return false;
  const h = s => createHash("sha256").update(s).digest();
  let got = "";
  try { got = decodeURIComponent(req.headers.get("x-admin-password") || ""); } catch {}
  return timingSafeEqual(h(got), h(want));
}

export const STYLE = `<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex">
<style>body{font:1rem/1.5 system-ui,sans-serif;max-width:46rem;margin:auto;padding:1.25rem;background:#fbf6e9;color:#14301f}
input,select,button{font:inherit;padding:.6rem;border:1px solid #b8912f;border-radius:.4rem;background:#fff;color:#14301f}
input{width:100%;box-sizing:border-box;margin-bottom:.7rem}button{background:#1c7a32;color:#fff;cursor:pointer}a{color:#1c7a32}
.card{border:1px solid #dfd1a8;border-radius:.6rem;padding:1rem;margin:1rem 0;background:#f4ecd6;overflow-wrap:anywhere;white-space:pre-line}</style>`;
