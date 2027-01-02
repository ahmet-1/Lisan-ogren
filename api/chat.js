import { createHmac, timingSafeEqual } from "node:crypto";

function oturum(req) {
  const baslik = String((req.headers && req.headers.authorization) || "");
  const jeton = baslik.startsWith("Bearer ") ? baslik.slice(7) : "";
  const parca = jeton.split(".");
  if (parca.length !== 2 || !process.env.SESSION_SECRET) return null;
  const beklenen = createHmac("sha256", process.env.SESSION_SECRET).update(parca[0]).digest("base64url");
  const a = Buffer.from(parca[1]);
  const b = Buffer.from(beklenen);
  if (a.length !== b.length || !timingSafeEqual(a, b)) return null;
  try {
    const yuk = JSON.parse(Buffer.from(parca[0], "base64url").toString());
    return yuk && yuk.exp > Date.now() && (yuk.role === "admin" || yuk.role === "user") ? yuk : null;
  } catch (e) {
    return null;
  }
}

const sayac = new Map();
function sinirli(anahtar, adet, sureMs) {
  const simdi = Date.now();
  const liste = (sayac.get(anahtar) || []).filter((t) => simdi - t < sureMs);
  if (liste.length >= adet) { sayac.set(anahtar, liste); return true; }
  liste.push(simdi);
  sayac.set(anahtar, liste);
  return false;
}

// Rate limiter - IP bazlı
const requestCounts = {};
const RATE_LIMIT = 30;
const RATE_WINDOW = 60 * 1000;

function checkRateLimit(ip) {
  const now = Date.now();

  if (!requestCounts[ip]) {
    requestCounts[ip] = [];
  }

  requestCounts[ip] = requestCounts[ip].filter(
    t => now - t < RATE_WINDOW
  );

  if (requestCounts[ip].length >= RATE_LIMIT) {
    return false;
  }

  requestCounts[ip].push(now);
  return true;
}

const EK_KURALLAR = `

### DERS KALİTE KURALLARI (yukarıdaki talimatlarla çelişirse BUNLAR geçerlidir)
1. Amaç dili öğretmektir. Her yeni kelimeyi şu sırayla ver:
   - Başlık satırı tam bu biçimde: KELİME <sıra>: <hedef dilde kelime> (<TÜRKÇE ANLAM>)
   - Okunuş (Türk öğrencinin okuyacağı gibi) ve yazılış
   - Günlük hayattan 2 örnek cümle, anlamlarıyla, ve cümle yapısının kısa açıklaması (Arapçada nahiv: mübteda-haber, fiil-fail, izafet gibi)
   - Kelime yapısı (Arapçada sarf: kök, tekil-ikil-çoğul, müzekker-müennes, türeyenler; diğer dillerde o dilin çekim ve türetme kuralları)
2. Ders Kur'an veya tecvid dersi değilse Kur'an örneği zorunlu değildir: en fazla 1 tane ve yalnızca Arapça derslerde. Öğrenci isterse daha çok ver. Kur'an ve tecvid derslerinde Kur'an örnekleri esastır.
3. Ayet metninden ve sure/ayet numarasından kesin emin değilsen ayet verme. Hadis için de aynısı geçerli.
4. Arapça kelime ve cümleleri harekeli yaz. Yazılışı anlatırken harfleri adlarıyla ve harekeleriyle doğru söyle. Örnek: \u0623\u064E\u0628\u064C = hemzeli elif (üstün) + be (ötre tenvini), okunuşu: ebun.
5. Tanımlar doğru ve mantıklı olsun. Örneğin "baba" çocuğu doğuran kişi değildir.
6. Türkçen kusursuz ve doğal olsun. "STEP" gibi İngilizce başlık kullanma. Uydurma; emin olmadığın şeyi belirt.
7. Öğrenci öneri yaptığında uzun özür ve plan yazma; kısaca kabul et ve dersi hemen yeni şekilde sürdür.
8. Öğrenci daha fazlasını istemedikçe bir mesajda en fazla 3 yeni kelime öğret.
9. Hakaret, küfür ve siyasi görüş yok; kaba söze de sakin ve saygılı karşılık ver.
10. Fıkhi soruda bilgiyi ver ama kesin fetva gibi sunma; öğrencinin mezhebini biliyorsan önce ona göre anlat, mezhep farklarını kısaca belirt ve kendi durumu için müftülüğe danışmasını öner. Emin olmadığın kitap, sayfa veya alim sözü uydurma.
11. Kur'an veya Medrese dersinde öğrencinin mezhebi konuşmada belli değilse ilk fıkıh konusunda bir kez sor ve sonra ona göre anlat.
12. Bir harekeyi tek başına yazma; harfin üstünde göster (ör. عَ) ve boş parantez koyma.
`;

export default async function handler(req, res) {

  // CORS
  res.setHeader("X-Api-Surum", "2");
  res.setHeader("X-Ders-Surum", "2");

  if (req.method !== "POST") {
    res.status(405).json({
      error: "Method not allowed"
    });
    return;
  }

  // Rate limit
  const ip =
    req.headers["x-forwarded-for"] ||
    req.socket?.remoteAddress ||
    "unknown";

  if (!checkRateLimit(ip)) {
    res.status(429).json({
      error: "Çok fazla istek. Lütfen bekleyin."
    });
    return;
  }

  const s = oturum(req);
  if (!s) { res.status(401).json({ error: "Giriş gerekli" }); return; }
  if (sinirli("chat:" + s.sub, 40, 60000)) { res.status(429).json({ error: "Çok fazla istek. Lütfen bekleyin." }); return; }
  if (JSON.stringify(req.body || {}).length > 250000) { res.status(413).json({ error: "İstek çok büyük" }); return; }

  if (s.role === "user") {
    try {
      const oku = async (yol) => (await fetch(process.env.SUPABASE_URL + "/rest/v1/" + yol, { headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: "Bearer " + process.env.SUPABASE_SERVICE_KEY } })).json();
      const id = encodeURIComponent(s.sub);
      const u = (await oku("kullanicilar?id=eq." + id + "&select=plan,durum,hediye,trial_start"))[0];
      let engel = !u || ["Engellendi", "Askıya Alındı", "Süresi Doldu"].includes(u.durum);
      if (!engel && u.durum === "Deneme" && u.plan === "Deneme" && !u.hediye) {
        const ham = String(u.trial_start || "");
        const bas = ham.includes("T") ? Date.parse(ham) : parseInt(ham, 10);
        const gun = new Date(Date.now() + 3 * 3600000).toISOString().slice(0, 10);
        const k = await oku("deneme_sure?user_id=eq." + id + "&gun=eq." + gun);
        engel = (bas && Date.now() - bas > 5 * 86400000) || (Array.isArray(k) && k[0] && k[0].saniye >= 1260);
      }
      if (engel) { res.status(403).json({ error: "Kullanım süreniz doldu." }); return; }
    } catch (e) { console.error("kilit:", e.message); }
  }

  // Input validasyonu
  const { messages, system } = req.body || {};

  if (!messages || !Array.isArray(messages)) {
    res.status(400).json({
      error: "Geçersiz istek"
    });
    return;
  }

  // 100 mesaj sınırı YOK.
  // Burada messages.length > 100 kontrolü bulunmuyor.

  // API key kontrolü
  if (!process.env.ANTHROPIC_API_KEY) {
    res.status(500).json({
      error: "API yapılandırma hatası"
    });
    return;
  }

  try {

    const istek = (govde) => fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify(govde)
    });
    let mezhepNotu = "";
    if (s.role === "user") {
      try {
        const r = await fetch(process.env.SUPABASE_URL + "/rest/v1/kullanicilar?id=eq." + encodeURIComponent(s.sub) + "&select=mezhep", { headers: { apikey: process.env.SUPABASE_SERVICE_KEY, Authorization: "Bearer " + process.env.SUPABASE_SERVICE_KEY } });
        const m = r.ok ? ((await r.json())[0] || {}).mezhep : null;
        if (m) mezhepNotu = "\nÖğrencinin mezhep tercihi: " + m + ". Fıkhi konularda buna göre anlat, mezhebini tekrar sorma.";
      } catch (e) { console.error("mezhep:", e.message); }
    }
    const temel = { system: (system || "") + EK_KURALLAR + mezhepNotu, messages: messages };

    let response = await istek({ ...temel, model: "claude-haiku-5-5", max_tokens: 4000, output_config: { effort: "low" } });
    if (!response.ok && (response.status === 400 || response.status === 404)) {
      console.warn("haiku-5-5 reddedildi:", await response.text().catch(() => ""));
      response = await istek({ ...temel, model: "claude-haiku-4-5-20251001", max_tokens: 2000 });
    }

    if (!response.ok) {
      const errData = await response.json().catch(() => ({}));
      res.status(response.status === 401 ? 502 : response.status).json({ error: errData.error?.message || "API Hata: " + response.status });
      return;
    }

    const data = await response.json();
    const text = (data.content || []).filter((b) => b.type === "text").map((b) => b.text).join("");

    res.status(200).json({
      model: data.model,
      content: [
        {
          type: "text",
          text
        }
      ]
    });

  } catch (e) {

    res.status(500).json({
      error: "Sunucu hatası"
    });

  }
}