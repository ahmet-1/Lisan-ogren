import { createHmac, timingSafeEqual } from "node:crypto";
function yonetici(req) {
  const [g, i] = String(req.headers.authorization || "").slice(7).split(".");
  if (!g || !i || !process.env.SESSION_SECRET) return false;
  const a = Buffer.from(i), b = Buffer.from(createHmac("sha256", process.env.SESSION_SECRET).update(g).digest("base64url"));
  if (a.length !== b.length || !timingSafeEqual(a, b)) return false;
  try { const y = JSON.parse(Buffer.from(g, "base64url").toString()); return y.role === "admin" && y.exp > Date.now(); } catch (e) { return false; }
}
export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  if (!yonetici(req)) return res.status(401).json({ error: "Giriş gerekli" });
  const KEY = process.env.SUPABASE_SERVICE_KEY;
  const id = String((req.query && req.query.user) || "");
  const r = await fetch(process.env.SUPABASE_URL + "/rest/v1/ders_mesajlar?select=user_id,dil_id,hoca_id,created_at&order=created_at.desc&limit=1000" + (id ? "&user_id=eq." + encodeURIComponent(id) : ""), { headers: { apikey: KEY, Authorization: "Bearer " + KEY } });
  if (!r.ok) return res.status(500).json({ error: "Okunamadı" });
  const tek = new Map();
  for (const m of await r.json()) { const k = m.user_id + "|" + m.dil_id + "|" + m.hoca_id; if (!tek.has(k)) tek.set(k, m); }
  return res.status(200).json([...tek.values()]);
}
