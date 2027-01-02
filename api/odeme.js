import { gonder } from "./_mail.js";
import { createHmac, timingSafeEqual } from "node:crypto";

const PLANLAR = { a: ["Aylık Plan", 349], alt: ["6 Aylık Plan", 1490], y: ["Yıllık Plan", 2490] };

function oturum(req) {
  const baslik = String(req.headers.authorization || "");
  const jeton = baslik.startsWith("Bearer ") ? baslik.slice(7) : "";
  const [govde, imza] = jeton.split(".");
  if (!govde || !imza || !process.env.SESSION_SECRET) return null;
  const beklenen = createHmac("sha256", process.env.SESSION_SECRET).update(govde).digest("base64url");
  const a = Buffer.from(imza), b = Buffer.from(beklenen);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const y = JSON.parse(Buffer.from(govde, "base64url").toString());
    return y.exp > Date.now() && (y.role === "admin" || y.role === "user") ? y : null;
  } catch (e) { return null; }
}

export default async function handler(req, res) {
  res.setHeader("Cache-Control", "no-store");
  res.setHeader("X-Odeme-Surum", "7");
  const s = oturum(req);
  if (!s) return res.status(401).json({ error: "Giriş gerekli" });
  const SB = process.env.SUPABASE_URL, KEY = process.env.SUPABASE_SERVICE_KEY;
  const h = { apikey: KEY, Authorization: "Bearer " + KEY, "Content-Type": "application/json" };
  const admin = s.role === "admin";
  const db = async (yol, opt = {}) => {
    const r = await fetch(SB + "/rest/v1/" + yol, { ...opt, headers: { ...h, ...(opt.headers || {}) } });
    if (!r.ok) throw new Error(r.status + " " + (await r.text()));
    const t = await r.text();
    return t ? JSON.parse(t) : null;
  };
  try {
    if (req.method === "GET") {
      const a = (await db("odeme_ayar?id=eq.1"))[0] || {};
      const cevap = { ayar: { iban: a.iban || "", acName: a.ac_name || "", bank: a.bank || "" } };
      if (admin) {
        const bekleyen = await db("odemeler?d=eq.bekle&order=id.desc&limit=20");
        const onayli = await db("odemeler?d=eq.ok&order=created_at.asc&limit=1000&select=user_id,plan,created_at");
        const GUN = { "Aylık Plan": 30, "6 Aylık Plan": 180, "Yıllık Plan": 365 };
        cevap.bitisler = {};
        for (const o of onayli) cevap.bitisler[o.user_id] = Math.max(cevap.bitisler[o.user_id] || 0, Date.parse(o.created_at)) + (GUN[o.plan] || 30) * 86400000;
        cevap.odemeler = bekleyen.map((o) => ({ ...o, tarih: new Date(o.created_at).toLocaleDateString("tr-TR") }));
      }
      if (!admin) {
        const id = encodeURIComponent(s.sub);
        const liste = await db("odemeler?user_id=eq." + id + "&d=eq.ok&order=created_at.asc&select=plan,created_at");
        const GUN = { "Aylık Plan": 30, "6 Aylık Plan": 180, "Yıllık Plan": 365 };
        let bitis = 0;
        for (const o of liste) bitis = Math.max(bitis, Date.parse(o.created_at)) + (GUN[o.plan] || 30) * 86400000;
        cevap.bitis = bitis;
        try { cevap.duyuru = (await db("duyurular?or=(user_id.is.null,user_id.eq." + id + ")&order=id.desc&limit=1"))[0] || null; } catch (e) { console.error("duyuru:", e.message); }
        const son = (await db("odemeler?user_id=eq." + id + "&order=id.desc&limit=1&select=id,d"))[0];
        cevap.red = son && son.d === "red" ? son.id : 0;
        if (bitis && bitis < Date.now()) await db("kullanicilar?id=eq." + id + "&durum=eq.Aktif&hediye=not.is.true", { method: "PATCH", body: JSON.stringify({ durum: "Süresi Doldu" }) });
      }
      return res.status(200).json(cevap);
    }
    if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });
    const b = req.body || {};

    if (b.action === "bildir") {
      if (admin) return res.status(400).json({ error: "Bu işlem üye hesabıyla yapılır" });
      const plan = PLANLAR[b.plan];
      if (!plan) return res.status(400).json({ error: "Geçersiz plan" });
      const dekont = typeof b.dekont === "string" && b.dekont.startsWith("data:image/") && b.dekont.length < 1500000 ? b.dekont : null;
      if (!dekont) return res.status(400).json({ error: "Dekont fotoğrafı zorunludur." });
      const u = (await db("kullanicilar?id=eq." + encodeURIComponent(s.sub) + "&select=id,ad,email"))[0];
      if (!u) return res.status(404).json({ error: "Üye bulunamadı" });
      const var_ = await db("odemeler?user_id=eq." + encodeURIComponent(u.id) + "&d=eq.bekle&select=id");
      if (var_.length) return res.status(409).json({ error: "Onay bekleyen bir bildiriminiz zaten var." });
      await db("odemeler", { method: "POST", body: JSON.stringify({ user_id: u.id, ad: u.ad, email: u.email, plan: plan[0], tutar: plan[1], dekont }) });
      await gonder("narciinsaat@gmail.com", "Yeni ödeme bildirimi - Lisan Öğren", "<p>Yeni bir ödeme bildirimi var (" + plan[0] + ", " + plan[1] + " TL). Yönetici panelinden dekontu kontrol edin.</p>").catch((e) => console.error("mail:", e.message));
      return res.status(200).json({ ok: true });
    }

    if (b.action === "mezhep") {
      if (admin) return res.status(200).json({ admin: true });
      const id = "kullanicilar?id=eq." + encodeURIComponent(s.sub);
      if (b.sec) {
        if (!["Hanefi", "Şafii", "Maliki", "Hanbeli", "Bilmiyorum, genel anlat"].includes(b.sec)) return res.status(400).json({ error: "Geçersiz" });
        await db(id, { method: "PATCH", body: JSON.stringify({ mezhep: b.sec }) });
      }
      const u = (await db(id + "&select=mezhep"))[0];
      return res.status(200).json({ mezhep: (u && u.mezhep) || null });
    }

    if (b.action === "sure") {
      if (admin) return res.status(200).json({ saniye: 0 });
      const gun = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
      const k = (await db("deneme_sure?user_id=eq." + encodeURIComponent(s.sub) + "&gun=eq." + gun))[0];
      // İki cihaz aynı anda açıksa süre iki kat sayılmaz: yalnızca geçen gerçek zaman eklenir
      const fark = k ? Math.round((Date.now() - Date.parse(k.son)) / 1000) : 0;
      const saniye = (k ? k.saniye : 0) + (fark > 0 && fark <= 40 ? fark : 0);
      await db("deneme_sure?on_conflict=user_id,gun", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({ user_id: s.sub, gun, saniye, son: new Date().toISOString() }) });
      return res.status(200).json({ saniye });
    }

    if (!admin) return res.status(403).json({ error: "Yetkisiz" });

    if (b.action === "ayar") {
      await db("odeme_ayar", { method: "POST", headers: { Prefer: "resolution=merge-duplicates" },
        body: JSON.stringify({ id: 1, iban: String(b.iban || "").trim(), ac_name: String(b.acName || "").trim(), bank: String(b.bank || "").trim() }) });
      return res.status(200).json({ ok: true });
    }

    if (b.action === "reddet") {
      if (!/^\d+$/.test(String(b.id))) return res.status(400).json({ error: "Geçersiz id" });
      const o = (await db("odemeler?id=eq." + b.id + "&d=eq.bekle&select=id,email"))[0];
      if (!o) return res.status(404).json({ error: "Bekleyen ödeme bulunamadı" });
      await db("odemeler?id=eq." + o.id, { method: "PATCH", body: JSON.stringify({ d: "red" }) });
      if (o.email) await gonder(o.email, "Ödeme bildiriminiz onaylanmadı - Lisan Öğren", "<p>Gönderdiğiniz dekont doğrulanamadı. Lütfen doğru dekontu uygulamadan tekrar yükleyin.</p><p>Soru için: hizlidil.destek@gmail.com</p>").catch((e) => console.error("mail:", e.message));
      return res.status(200).json({ ok: true });
    }

    if (b.action === "duyuru" || b.action === "askiya" || b.action === "hediye") {
      const email = String(b.email || "").trim();
      let uye = null;
      if (email) {
        uye = (await db("kullanicilar?email=ilike." + encodeURIComponent(email.replace(/[%_*]/g, "\\$&")) + "&select=id"))[0];
        if (!uye) return res.status(404).json({ error: "Üye bulunamadı" });
      }
      if (b.action === "duyuru") {
        const metin = String(b.metin || "").trim().slice(0, 500);
        if (!metin) return res.status(400).json({ error: "Mesaj boş" });
        await db("duyurular", { method: "POST", body: JSON.stringify({ user_id: uye ? uye.id : null, metin }) });
      } else {
        if (!uye) return res.status(400).json({ error: "E-posta gerekli" });
        const veri = b.action === "askiya" ? { durum: "Askıya Alındı", hediye: false } : { plan: String(b.plan || "Aylık Plan").slice(0, 40), durum: "Aktif", hediye: true };
        await db("kullanicilar?id=eq." + uye.id, { method: "PATCH", body: JSON.stringify(veri) });
      }
      return res.status(200).json({ ok: true });
    }

    if (b.action === "onayla") {
      if (!/^\d+$/.test(String(b.id))) return res.status(400).json({ error: "Geçersiz id" });
      const o = (await db("odemeler?id=eq." + b.id + "&d=eq.bekle&select=id,user_id,plan,tutar"))[0];
      if (!o) return res.status(404).json({ error: "Bekleyen ödeme bulunamadı" });
      const u = (await db("kullanicilar?id=eq." + o.user_id + "&select=odeme"))[0];
      if (!u) return res.status(404).json({ error: "Üye bulunamadı" });
      const toplam = (parseInt(String(u.odeme || "0").replace(/[^0-9]/g, ""), 10) || 0) + o.tutar;
      await db("kullanicilar?id=eq." + o.user_id, { method: "PATCH", body: JSON.stringify({ plan: o.plan, durum: "Aktif", odeme: "₺" + toplam }) });
      await db("odemeler?id=eq." + o.id, { method: "PATCH", body: JSON.stringify({ d: "ok" }) });
      return res.status(200).json({ ok: true });
    }
    return res.status(400).json({ error: "Geçersiz işlem" });
  } catch (e) {
    console.error("odeme:", e.message);
    return res.status(500).json({ error: "Sunucu hatası" });
  }
}
