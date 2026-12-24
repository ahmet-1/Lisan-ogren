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

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  res.setHeader('X-Api-Surum', '2');
  const oturumBilgi = oturum(req);
  if (!oturumBilgi) return res.status(401).json({ error: 'Giriş gerekli' });
  if (sinirli('pron:' + oturumBilgi.sub, 30, 10 * 60 * 1000)) return res.status(429).json({ error: 'Çok fazla deneme. Biraz bekleyin.' });
  try {
    const { audioBase64, referenceText, language, mimeType } = req.body || {};
    const key = process.env.AZURE_SPEECH_KEY;
    const region = process.env.AZURE_SPEECH_REGION || 'eastus';
    if (!key) return res.status(500).json({ error: 'Azure Speech API anahtarı eksik.' });
    if (!audioBase64) return res.status(400).json({ error: 'Ses kaydı alınamadı.' });

    const lang = language || 'ar-SA';
    const audioBuffer = Buffer.from(audioBase64, 'base64');
    const contentType = (mimeType && mimeType.includes('webm')) ? 'audio/webm; codecs=opus'
      : (mimeType && mimeType.includes('mp4')) ? 'audio/mp4'
      : 'audio/wav; codecs=audio/pcm; samplerate=16000';
    const url = `https://${region}.stt.speech.microsoft.com/speech/recognition/conversation/cognitiveservices/v1?language=${lang}&format=detailed`;
    const temizle = (t) => (t || '').replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?؟،]/g, '').trim();

    const azure = async (extra) => {
      const r = await fetch(url, {
        method: 'POST',
        headers: { 'Accept': 'application/json', 'Content-Type': contentType, 'Ocp-Apim-Subscription-Key': key, ...extra },
        body: audioBuffer
      });
      const t = await r.text();
      let j = null;
      try { j = JSON.parse(t); } catch (e) {}
      return { status: r.status, json: j };
    };

    let guven = null;
    let ref = temizle(referenceText);
    if (!ref) {
      const a = await azure({});
      if (a.status === 401 || a.status === 403) {
        return res.status(200).json({ error: 'Azure anahtarı reddedildi (' + a.status + ').' });
      }
      const n = a.json && a.json.NBest && a.json.NBest[0];
      if (n && typeof n.Confidence === 'number') guven = n.Confidence;
      ref = temizle(n ? (n.Display || n.Lexical || '') : '');
      const duyulanHam = n ? String(n.Display || n.Lexical || '') : '';
      if (!/[\p{L}\p{N}]/u.test(ref.replace(/[\u0640\u064B-\u065F\u0670]/g, ''))) ref = '';
      if (!ref) {
        const durum = (a.json && a.json.RecognitionStatus) || a.status;
        return res.status(200).json({ error: 'Ne söylediğiniz anlaşılamadı. Mikrofona yakın ve net söyleyin. (Azure: ' + durum + ')', duyulan: duyulanHam });
      }
    }

    if (guven !== null && guven < 0.4) {
      return res.status(200).json({ error: 'Ne söylediğini net anlayamadım. Mikrofona yaklaşıp biraz daha yüksek sesle tekrar dene.', duyulan: ref, guven });
    }
    const puanla = async (granularity) => {
      const cfg = { ReferenceText: ref, GradingSystem: 'HundredMark', Granularity: granularity, Dimension: 'Comprehensive', EnableMiscue: true };
      const h = Buffer.from(JSON.stringify(cfg)).toString('base64');
      const r = await azure({ 'Pronunciation-Assessment': h });
      return r.json && r.json.NBest && r.json.NBest[0];
    };
    let nbest = await puanla('Phoneme');
    if (!nbest) nbest = await puanla('Word');
    if (!nbest) return res.status(200).json({ error: 'Telaffuz puanı alınamadı.', okunanMetin: ref });

    const pa = nbest.PronunciationAssessment || nbest;
    if (typeof pa.PronScore !== 'number') {
      return res.status(200).json({ error: 'Bu dil için Azure telaffuz puanı vermiyor olabilir. Söylediğiniz: ' + ref, okunanMetin: ref });
    }

    const words = (nbest.Words || []).map(w => {
      const wa = w.PronunciationAssessment || w;
      const wScore = typeof wa.AccuracyScore === 'number' ? wa.AccuracyScore : 0;
      const errorType = wa.ErrorType || 'None';
      let durum = 'dogru', durumMesaj = 'Doğru';
      if (errorType === 'Mispronunciation' || wScore < 60) { durum = 'yanlis'; durumMesaj = 'Hatalı Telaffuz'; }
      else if (errorType === 'Omission') { durum = 'atlanmis'; durumMesaj = 'Atlandı / Okunmadı'; }
      else if (wScore < 80) { durum = 'orta'; durumMesaj = 'Geliştirilebilir'; }
      let enZayif = null;
      if (Array.isArray(w.Phonemes)) {
        let min = 101;
        w.Phonemes.forEach(p => {
          const pp = p.PronunciationAssessment || p;
          const s = typeof pp.AccuracyScore === 'number' ? pp.AccuracyScore : 100;
          if (s < min) { min = s; enZayif = { ses: p.Phoneme, puan: Math.round(s) }; }
        });
        if (min >= 80) enZayif = null;
      }
      return { word: w.Word, accuracyScore: Math.round(wScore), durum, durumMesaj, enZayif };
    });

    const ESIK = 90;
    const zayif = words.filter(w => w.accuracyScore < ESIK || w.durum === 'atlanmis').filter(w => /[\p{L}\p{N}]/u.test(String(w.word || '').replace(/[\u0640\u064B-\u065F\u0670]/g, ''))).sort((a, b) => a.accuracyScore - b.accuracyScore);
    const uyarilar = zayif.map(w => ({
      word: w.word,
      puan: w.accuracyScore,
      ipucu: w.durum === 'atlanmis' ? 'Bu kelime duyulmadı, tekrar söyle.'
        : (w.enZayif && w.enZayif.ses ? '"' + w.enZayif.ses + '" sesini daha net çıkar.' : 'Kelimeyi daha net ve tam söyle.')
    }));
    const ilk = zayif.slice(0, 2).map(w => w.word);
    let uyariMetni = '';
    if (ilk.length > 0 && (guven === null || guven >= 0.6) && pa.PronScore >= 50) uyariMetni = 'Dikkat et: ' + ilk.join(', ') + '. Şimdi doğru okunuşunu dinle.';
    else if (words.length > 0 && pa.PronScore >= 80) uyariMetni = 'Telaffuzun çok iyi, tebrikler.';

    return res.status(200).json({
      pronScore: Math.round(pa.PronScore || 0),
      accuracyScore: Math.round(pa.AccuracyScore || 0),
      fluencyScore: Math.round(pa.FluencyScore || 0),
      words,
      hataliKelimeler: words.filter(w => w.durum === 'yanlis' || w.durum === 'atlanmis'),
      uyarilar,
      uyariMetni,
      uyariKelimeleri: uyariMetni.startsWith('Dikkat') ? ilk : [],
      guven,
      okunanMetin: ref
    });
  } catch (err) {
    return res.status(200).json({ error: 'Değerlendirme yapılamadı, lütfen tekrar deneyin.' });
  }
}
