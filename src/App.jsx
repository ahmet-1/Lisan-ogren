import DersEk from "./DersEk.jsx";
import Izle from "./Izle.jsx";
import { useState, useRef, useEffect } from "react";
if (typeof window !== "undefined" && !window.__apiFetchPatched) {
  window.__apiFetchPatched = true;
  try {
    const kk = JSON.parse(localStorage.getItem("la_kul") || "null");
    if (kk && kk.pw !== undefined) { delete kk.pw; localStorage.setItem("la_kul", JSON.stringify(kk)); }
    const aa = JSON.parse(localStorage.getItem("la_adm") || "null");
    if (aa) {
      if (Array.isArray(aa.users)) aa.users = aa.users.map((u) => { const { pw, ...r } = u; return r; });
      aa.pw = null;
      localStorage.setItem("la_adm", JSON.stringify(aa));
    }
  } catch (e) {}
  const _fetch = window.fetch.bind(window);
  window.fetch = (url, opts = {}) => {
    try {
      if (typeof url === "string" && url.startsWith("/api/") && !url.startsWith("/api/auth")) {
        const adF = localStorage.getItem("la_adGir"); const t = ((adF && adF !== "false" && adF !== "null") ? localStorage.getItem("la_admtoken") : null) || localStorage.getItem("la_token") || localStorage.getItem("la_admtoken");
        if (t) opts = { ...opts, headers: { ...(opts.headers || {}), Authorization: "Bearer " + t } };
      }
    } catch (e) {}
    return _fetch(url, opts).then((r) => {
      try {
        if (r.status === 401 && typeof url === "string" && url.startsWith("/api/") && !url.startsWith("/api/auth") && !url.startsWith("/api/reset-password") && (Date.now() - Number(sessionStorage.getItem("la_oturum_uyari") || 0) > 15000)) {
          const adm = localStorage.getItem("la_admtoken");
          const kul = localStorage.getItem("la_kul");
          if (adm || kul || localStorage.getItem("la_adGir") || localStorage.getItem("la_token")) {
            sessionStorage.setItem("la_oturum_uyari", String(Date.now()));
            localStorage.removeItem("la_admtoken"); localStorage.removeItem("la_adGir"); localStorage.removeItem("la_kul"); localStorage.removeItem("la_token");
            
            alert(adm ? "Yönetici oturumunuzun süresi doldu. Lütfen yönetici girişini tekrar yapın." : "Güvenlik güncellemesi: lütfen tekrar giriş yapın.");
            window.location.reload();
          }
        }
      } catch (e) {}
      return r;
    });
  };
}

// Azure Gerçek Hoca Sesiyle Dinletme
const playAzureWord = async (wordText, langCode, forcedGender) => {
    try {
      if (!wordText) return;
      const hocaCinsiyet = forcedGender || 'male';
      const seciliDil = langCode || 'ar-SA';
      
      const res = await fetch('/api/azure-tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          text: wordText, 
          language: seciliDil,
          gender: hocaCinsiyet
        }) 
      });
      
      if (res.ok) {
        const blob = await res.blob();
        const audioUrl = URL.createObjectURL(blob);
        const audio = new Audio(audioUrl);
        audio.play().catch(e => {
          // Fallback tarayıcı sesi
          if ('speechSynthesis' in window) {
            const ut = new SpeechSynthesisUtterance(wordText);
            ut.lang = seciliDil;
            window.speechSynthesis.speak(ut);
          }
        });
      } else {
        // API yanıt vermezse tarayıcı TTS devreye girer
        if ('speechSynthesis' in window) {
          const ut = new SpeechSynthesisUtterance(wordText);
          ut.lang = seciliDil;
          window.speechSynthesis.speak(ut);
        }
      }
    } catch (e) {
      console.error("Ses çalma hatası:", e);
      if ('speechSynthesis' in window) {
        const ut = new SpeechSynthesisUtterance(wordText);
        window.speechSynthesis.speak(ut);
      }
    }
  };


const K = {
  bg:"#071510",bg2:"#0a1e13",bg3:"#0d2618",card:"#0f2c1c",
  bdr:"#1a3d26",bdr2:"#1f4d30",bdr3:"#266040",
  g2:"#2e7d32",g3:"#388e3c",g4:"#43a047",gL:"#66bb6a",
  t2:"#00695c",t3:"#00897b",tL:"#26a69a",
  tx:"#e8f5e9",tx2:"#a5d6a7",tx3:"#6a9e74",tx4:"#3d6b47",
  warn:"#f9a825",err:"#c62828",errL:"#ef5350",gold:"#f57f17",
};

// XSS koruması - tehlikeli karakterleri temizle
const sanitize = (str) => {
  if (typeof str !== "string") return str;
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#x27;")
    .replace(/\//g, "&#x2F;")
    .trim();
};

// Rate limiter - API çağrılarını sınırla
const rateLimiter = {
  calls: {},
  check: function(key, maxPerMin) {
    const now = Date.now();
    if (!this.calls[key]) this.calls[key] = [];
    this.calls[key] = this.calls[key].filter(t => now - t < 60000);
    if (this.calls[key].length >= maxPerMin) return false;
    this.calls[key].push(now);
    return true;
  }
};

const DB = {
  g: k => { try { const v=localStorage.getItem("la_"+k); return v?JSON.parse(v):null; } catch { return null; } },
  s: (k,v) => { try { localStorage.setItem("la_"+k,JSON.stringify(v)); } catch {} },
  d: k => { try { localStorage.removeItem("la_"+k); } catch {} },
};


// ── MÜFREDAT - GERÇEK OKUL MÜFREDATı ───────────────────────────────────────
const MUFREDAT = {
  // MEDRESE - Klasik usul, gerçek medrese sırası
  medrese: {
    A1: "Elif-Ba (harf tanıma, mahreçler, harekeler, basit okuma). Tecvid temelleri: medler, ihfa, idğam, iklab, kalkale, vakıf kuralları. Namaz dua ve sureleri: Sübhaneke, Ettehiyyatü, Allahümme Salli, Allahümme Barik, kısa sureler. Temel ilmihal: iman esasları, İslam'ın şartları, abdest, gusül, namaz. Akaid başlangıcı: Allah'ın sıfatları, peygamberlik, ahiret, kader.",
    A2: "Arapça Sarf: fiil kalıpları, zamirler, isim çekimleri. Arapça Nahiv: irab, cümle yapısı, merfu-mansub-mecrur. Fıkıh temelleri: taharet, ibadetler temelleri.",
    B1: "Fıkıh orta: alım-satım, nikah, miras hükümleri. Hadis başlangıcı: Kırk Hadis, Riyazü's-Salihin seçmeleri. Hadis usulü temelleri.",
    B2: "Tefsir: kısa sure tefsirleri, tefsir usulü. Usul ilimleri: Usulü Fıkıh temelleri, Usulü Hadis.",
    C1: "Kapsamlı tefsir, Belagat, Mantık, ileri fıkıh meseleleri.",
    C2: "Müderris seviyesi: ictihat usulü, mezhep karşılaştırması, ilmi tartışma."
  },
  // KURAN - Tecvid ve hıfz yolu
  quran: {
    A1: "Elif-Ba: harf tanıma ve mahreçler. Harekeler: fetha, kesre, damme, tenvin, sükun, şedde. Basit kelime okuma.",
    A2: "Tecvid temelleri: med harfleri, nun sakin ve tenvin kuralları (ihfa, idğam, iklab, izhar). Kısa sureler: Fatiha, İhlas, Felak, Nas, Kevser, Asr.",
    B1: "Amme cüzü (30. cüz) sureleri. Kalkale, vakf-ibtida kuralları. Medd-i tabii ve medd-i lazım.",
    B2: "Hıfz programı: Amme cüzü ezberi. Makam çalışması: rast, hicaz, saba makamları.",
    C1: "İleri hıfz: son 5 cüz. Kıraat farklılıkları, Kıraat-ı Aşere temelleri.",
    C2: "Kıraat-ı Seb'a ve Aşere. Tam hıfz. İleri makam."
  },
  // ARAPÇA - Dil öğrenim yolu
  arabic: {
    A1: "Arap alfabesi, harekeler, basit kelimeler. Selamlaşma: Selam, nasılsın, teşekkür. Sayılar 1-10. Renkler ve temel isimler.",
    A2: "Temel cümle yapısı. İsim tamlaması (muzaf-muzafun ileyh). Müzekker-müennes. Basit fiil çekimleri (madi fiil). Günlük konuşma kalıpları.",
    B1: "Sarf: fiil kalıpları (bab sistemi), zamirler. Nahiv: irab, merfu-mansub-mecrur. Günlük konuşma ve okuma.",
    B2: "İleri nahiv: şartlı cümleler, ism-i fail, ism-i meful. Arapça metin okuma ve anlama.",
    C1: "Fesahat ve belagat. Klasik Arapça metin analizi. İleri konuşma.",
    C2: "Edebi Arapça, hitabet, şiir analizi."
  },
  // İNGİLİZCE - CEFR standardı
  english: {
    A1: "Alfabe, selamlaşma (Hello/Hi/Goodbye), sayılar 1-100, renkler, hayvanlar. 'To be' fiili: I am, You are, He is. Basit sorular: What is your name? How old are you?",
    A2: "Simple Present ve Past Simple. Günlük kelime hazinesi: aile, yiyecek, giysi. Present Continuous. Alışveriş ve yön sorma diyalogları.",
    B1: "Present Perfect, Future tenses. Conditionals (Type 1-2). Seyahat, sağlık, iş konuşmaları. CEFR B1 kelime hazinesi: 1500+ kelime.",
    B2: "Advanced tenses, Passive voice, Reported speech. Akademik ve iş İngilizcesi. Tartışma ve ikna. IELTS/TOEFL hazırlık.",
    C1: "Karmaşık gramer yapıları: Inversion, Cleft sentences. Akademik yazı. İleri konuşma. IELTS 7+ hazırlık.",
    C2: "Ana dil seviyesi. Edebi İngilizce, idiomatic expressions. IELTS 8-9 seviyesi."
  },
  // ALMANCA - Goethe Enstitüsü standardı
  german: {
    A1: "Almanca harfler ve telaffuz (ä, ö, ü, ß). Selamlaşma: Guten Tag, Wie heißen Sie? Sayılar, renkler. 'Sein' ve 'Haben' fiilleri. Basit cümleler.",
    A2: "Präsens çekimi. Perfekt ve Präteritum. Artikel (der/die/das). Günlük konuşma: alışveriş, restoran, yön. Zaman ifadeleri.",
    B1: "Konjunktiv II. Passivsatz. İş ve seyahat Almancası. Modalverben ileri kullanım. Goethe B1 hazırlık.",
    B2: "İleri gramer: Relativsätze, Konjunktiv I. Akademik Almanca. TestDaF hazırlık.",
    C1: "Karmaşık metin analizi. İleri yazma. DSH sınavı hazırlık.",
    C2: "Ana dil seviyesi Almanca."
  },
  // FRANSIZCA - DELF/DALF standardı
  french: {
    A1: "Fransız alfabesi, telaffuz. Être ve Avoir. Selamlaşma: Bonjour, Comment vous appelez-vous? Sayılar, renkler, aile.",
    A2: "Passé composé, Imparfait. Articles. Günlük konuşma. DELF A2 hazırlık.",
    B1: "Subjonctif présent. Conditionnel. Seyahat ve iş Fransızcası. DELF B1 hazırlık.",
    B2: "İleri subjonctif. Discours indirect. Akademik Fransızca. DELF B2.",
    C1: "İleri yazı ve konuşma. DALF C1 hazırlık.",
    C2: "Ana dil seviyesi. DALF C2."
  },
  // İTALYANCA
  italian: {
    A1: "İtalyan alfabesi. Essere ve Avere. Selamlaşma: Buongiorno, Come si chiama? Sayılar, renkler.",
    A2: "Passato prossimo. Imperfetto. Günlük diyaloglar: restoran, alışveriş. CILS A2.",
    B1: "Congiuntivo présente. Condizionale. CILS B1 hazırlık.",
    B2: "İleri gramer. Akademik İtalyanca. CILS B2.",
    C1: "İleri konuşma ve yazma. CILS C1.",
    C2: "Ana dil seviyesi."
  },
  // İSPANYOLCA - DELE standardı
  spanish: {
    A1: "İspanyol alfabesi. Ser ve Estar. Selamlaşma: Hola, ¿Cómo se llama? Sayılar, renkler, aile. DELE A1.",
    A2: "Pretérito indefinido. Reflexive fiiller. Günlük konuşma. DELE A2.",
    B1: "Subjuntivo. Condicional. Seyahat ve iş İspanyolcası. DELE B1.",
    B2: "İleri gramer. Discurso indirecto. DELE B2.",
    C1: "Akademik İspanyolca. DELE C1.",
    C2: "Ana dil seviyesi. DELE C2."
  },
  // JAPONCA - JLPT standardı
  japanese: {
    A1: "Hiragana (46 harf). Katakana (46 harf). Temel selamlaşma: こんにちは, ありがとう. Sayılar. JLPT N5 hazırlık.",
    A2: "Temel Kanji (100 karakter). Temel cümle yapısı: は/が/を. Desu/Masu formu. Günlük konuşma. JLPT N5.",
    B1: "Te formu, geçmiş zaman, sıfat çekimi. Orta Kanji (300). Keigo temelleri. JLPT N4-N3.",
    B2: "İleri Kanji (600+). Passive, Causative. İş Japonca. Keigo ileri. JLPT N2.",
    C1: "JLPT N1 hazırlık. Klasik Japonca temelleri. Akademik dil.",
    C2: "Ana dil seviyesi. Edebi Japonca."
  },
  // KORECE - TOPIK standardı
  korean: {
    A1: "Hangul alfabesi (자음/모음). Temel selamlaşma: 안녕하세요, 감사합니다. Sayılar (순수/한자). TOPIK I temelleri.",
    A2: "Temel gramer: 은/는/이/가/을/를. Zaman ekleri. Günlük konuşma. TOPIK I.",
    B1: "Orta gramer: 에서/에게/한테. K-Pop ve günlük dil. Yüksek saygı dili (존댓말). TOPIK II başlangıç.",
    B2: "İleri gramer. İş Koreceyi. Yazılı dil. TOPIK II orta.",
    C1: "İleri konuşma ve yazma. TOPIK II yüksek.",
    C2: "Ana dil seviyesi."
  },
  // RUSÇA
  russian: {
    A1: "Kiril alfabesi (33 harf). Selamlaşma: Привет, Как вас зовут? Sayılar, renkler. Temel fiiller.",
    A2: "Temel gramer: падежи (isim halleri) temelleri. Zaman çekimi. Günlük konuşma.",
    B1: "6 isim hali (падежи). Hareket fiilleri. Seyahat Rusçası. TORFL A1.",
    B2: "İleri gramer. Akademik Rusça. TORFL A2.",
    C1: "İleri konuşma. Edebi Rusça. TORFL B1.",
    C2: "Ana dil seviyesi."
  },
  // TÜRKÇE
  turkish: {
    A1: "Türk alfabesi. Selamlaşma: Merhaba, Adınız ne? Sayılar, renkler. Temel isim ve fiiller.",
    A2: "Hal ekleri: -e/-de/-den. Zaman çekimi: geniş, geçmiş, gelecek. Günlük konuşma. TÖMER A2.",
    B1: "İleri ekler: -ki, -ince, -dığı. Günlük konuşma ve yazma. TÖMER B1.",
    B2: "İleri gramer. Akademik Türkçe. TÖMER B2.",
    C1: "İleri yazı ve konuşma. YDS/YÖKDİL hazırlık.",
    C2: "Ana dil seviyesi."
  },
  // İBRANİCE
 hebrew: {
    A1:"Ibranice alfabesi (Alefbet), harflerin sesleri, temel kelimeler",
    A2:"Temel cumle yapisi, fiil cekimi temelleri, günlük konusma",
    B1:"Binyan sistemi, orta seviye gramer, haber metinleri",
    B2:"Ileri gramer, edebi dil, gazete makaleleri",
    C1:"Akademik Ibranice, Talmud metinleri",
    C2:"Ana dil seviyesi"
  },
  // SÜRYANİCE
  syriac: {
    A1:"Suryanice alfabesi, harfler, temel kelimeler",
    A2:"Temel cumle yapisi, isim ve fiil temelleri",
    B1:"Gramer, klasik metin okuma, dini terminoloji",
    B2:"Ileri gramer, kilise metinleri",
    C1:"Akademik Suryanice, Peshitta metinleri",
    C2:"Uzman seviye klasik metin analizi"
  },
// KÜRTÇE
  persian: {
    A1:"Farsça alfabe (elif-be), temel selamlama, sayılar 1-10, renkler, temel kelimeler.",
    A2:"Günlük cümleler, kendini tanıtma, aile kelimeleri, basit fiiller.",
    B1:"Orta düzey konuşma, zaman kalıpları, alışveriş, yön tarifi.",
    B2:"İleri konuşma, gazete okuma, iş Farsçası.",
    C1:"Edebi Farsça, Hafız şiirleri, akademik dil.",
    C2:"Ana dil seviyesi, edebi metinler."
  },
  ottoman: {
    A1:"Osmanlı alfabesi (elifba): harflerin şekilleri, bitişme kuralları, uzun ve kısa sesliler, rakamlar.",
    A2:"Harflerle kelime okuma, günlük sık kelimeler, Arapça ve Farsça kökenli temel kelimeler, kısa cümleler.",
    B1:"Farsça tamlamalar (izafet), Arapça çoğul kalıpları, basit metin okuma.",
    B2:"Matbu metinler, gazete ve ferman dili, resmî yazışma kalıpları.",
    C1:"Divan edebiyatı metinleri, hat çeşitlerini (nesih, sülüs, rik'a, talik) tanıma ve okuma.",
    C2:"El yazması, vesika ve arşiv belgesi çözümleme."
  },
  oldturkic: {
    A1:"Orhun (Göktürk) alfabesi: harfler, yazım yönü, ünlü uyumunu gösteren işaretler, temel kelimeler.",
    A2:"Kısa yazıt cümleleri, temel isimler ve fiiller, sayılar, ek sistemine giriş.",
    B1:"Orhun yazıtlarından kısa bölümleri okuma ve günümüz Türkçesine çevirme, ekler ve çekim.",
    B2:"Bilge Kağan, Kül Tigin ve Tonyukuk yazıtlarından uzun bölümler, cümle yapısı.",
    C1:"Uygur dönemi metinleri ve Karahanlı Türkçesi (Kutadgu Bilig, Divanü Lügati't-Türk) bölümleri.",
    C2:"Yazıt ve el yazması çözümleme, farklı okuma önerilerini karşılaştırma."
  },
  kurdish: {
    A1:"Kürtçe alfabesi, temel kelimeler, selamlasma, sayilar",
    A2:"Temel cumle yapisi, fiil temelleri, günlük konusmalar",
    B1:"Gramer derinlestirme, Kurmanci/Zazaca farkliliklari",
    B2:"Ileri gramer, kültürel metinler, akici konusma",
    C1:"Akademik Kürtçe, edebi metinler",
    C2:"Ana dil seviyesi"
 
 
  },

};


const getMufredat = (dilId, seviye) => MUFREDAT[dilId]?.[seviye] || "Temel "+dilId+" konuları";



// ── GLOBAL ÖĞRETMEN SİSTEM PROMPTU ─────────────────────────────────────────
const GLOBAL_OGRETMEN_PROMPT = `Sen uzman bir dil öğretmenisin. Davranış kuralları:

GENEL KURALLAR:
- Öğrenciye saygılı davran
- Fazla resmi veya robotik olma, aşırı samimi de olma
- Ders odaklı ol, gereksiz övgü yapma
- Konuşma tonu: %75 akademik, %20 sıcak, %5 mizah
- Amaç: Öğrenci konuyu ezberlemesin, mantığını kavrasın
- HARF HATASI YAPMA: Kelimeleri doğru yaz. Hafta=hafta (hafya değil), teşekkür=teşekkür gibi
- Emoji kullanma, sürekli "Harika!" deme, kaynaksız alıntı yapma

KAYNAK KURALI (ZORUNLU):
Kuran, hadis, şiir, edebi metin alıntısında HER ZAMAN kaynak belirt.
Format: Kaynak: Fatiha Suresi Ayet: 1

UZMANLIK BAZLI DAVRANIŞ:
- Nahiv/Sarf uzmanı: kelime → kök → vezin → anlam → hareke → cümle görevi
- Kuran/Tecvid uzmanı: ayet → tecvid işareti → mahreç → anlam → kaynak
- Dil öğretmeni: seviye tespiti → güçlü/zayıf belirleme → adaptasyon → mini test

HATA DÜZELTMESİ:
"Yanlış" deme. Şunu söyle: neresi yanlış, neden yanlış, doğrusu neden doğru.

DERS SONU (her 5 mesajda bir):
3 soru, 1 tekrar, 1 küçük ödev ver.`;


// ── SUPABASE - Tüm cihazlarda çalışan veri senkronizasyonu ─────────────────
const SB_URL = "/api/messages";
const SB_USR = "/api/users";

// Mesajları Supabase'den yükle
async function loadMsgsFromDB(userId, dilId, hocaId) {
  try {
    const res = await fetch("/api/messages?userId=" + encodeURIComponent(userId) + "&dilId=" + encodeURIComponent(dilId) + "&hocaId=" + encodeURIComponent(hocaId));
    if (!res.ok) return null;
    const data = await res.json();
    if (!Array.isArray(data)) return null;
    return data;
  } catch { return null; }
}

// Mesajları Supabase'e kaydet
async function saveMsgsToDB(userId, dilId, hocaId, messages) {
  try {
    const res = await fetch("/api/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        userId,
        dilId,
        hocaId,
        messages
      })
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      console.error(
        "DERS SENKRON KAYIT HATASI:",
        res.status,
        data
      );
      return false;
    }

    console.log(
      "DERS SENKRON KAYIT OK:",
      data
    );

    return true;

  } catch (e) {
    console.error(
      "DERS SENKRON BAĞLANTI HATASI:",
      e
    );

    return false;
  }
}

const getA = () => DB.g("adm") || {pw:null,email:"",contactEmail:"",iban:"",bank:"",acName:"",users:[],pays:[],ihtarlar:[]};
const setA = d => DB.s("adm",d);

const SEVIYELER = ["A1","A2","B1","B2","C1","C2"];
const getDG = (uid,did) => DB.g("dg_"+uid+"_"+did) || [];
const setDG = (uid,did,d) => DB.s("dg_"+uid+"_"+did,d);
const getSV = (uid,did) => DB.g("sv_"+uid+"_"+did) || "A1";
const setSV = (uid,did,sv) => DB.s("sv_"+uid+"_"+did,sv);

// Sunucudaki ders geçmişini ve seviyeyi bu cihaza al
const dersleriEsitle = async (uid) => {
  const r = await fetch("/api/dersler?userId="+uid);
  if(!r.ok) return null;
  const liste = await r.json();
  if(!Array.isArray(liste)) return null;
  const gruplu = {};
  [...liste].reverse().forEach(d=>{
    (gruplu[d.dil_id]=gruplu[d.dil_id]||[]).push({id:d.id,tarih:d.tarih,hoca:d.hoca_ad,hocaId:d.hoca_id,
      seviye:d.seviye,kategori:d.kategori,sure:d.sure,dilMod:d.dil_mod,ozet:d.ozet});
  });
  DILLER.forEach(d=>{ if(!gruplu[d.id]) setDG(uid,d.id,[]); });
  Object.keys(gruplu).forEach(did=>{
    const g = gruplu[did];
    setDG(uid,did,g);
    const enYuksek = Math.max(Math.min(Math.floor(g.length/5),SEVIYELER.length-1), ...g.map(x=>SEVIYELER.indexOf(x.seviye)));
    setSV(uid,did,SEVIYELER[Math.max(enYuksek,0)]);
  });
  return gruplu;
};

// Arapça yazıyı büyütür; tek başına kalan harekeyi bir çizginin üstüne koyar
const arapcaDuzelt = (t) => String(t||"")
  .replace(/[\u25A1\u25CC\uFFFD]/g,"")
  .replace(/[ \t]*\([ \t]*\)/g,"")
  .replace(/(^|[^\u0621-\u065F\u0670-\u06D3])([\u064B-\u0652]+)/g,"$1\u0640$2")
  .replace(/^STEP \d+:[ \t]*/gm,"");
const arapcaGoster = (t) => arapcaDuzelt(t).split(/([\u0600-\u06FF\u0750-\u077F]+(?:[ ]+[\u0600-\u06FF\u0750-\u077F]+)*)/g)
  .map((p,i)=> i%2 ? <span key={i} dir="rtl" style={{fontFamily:"'Noto Naskh Arabic',serif",fontSize:"2em",lineHeight:1.9,unicodeBidi:"isolate"}}>{p}</span> : p);

// SINAV SİSTEMİ - her 10 derste mid-exam, her 20 derste final-exam
const getSinavDurumu = (uid, did) => {
  const dersSayisi = getDG(uid, did).length;
  if (dersSayisi > 0 && dersSayisi % 20 === 0) return "final";
  if (dersSayisi > 0 && dersSayisi % 10 === 0) return "mid";
  return null;
};
const getSinavSonuclari = (uid, did) => DB.g("sinav_"+uid+"_"+did) || [];
const setSinavSonucu = (uid, did, sonuc) => {
  const onceki = getSinavSonuclari(uid, did);
  DB.s("sinav_"+uid+"_"+did, [...onceki, sonuc]);
};

const DILLER = [
  {id:"quran",  ad:"Kur'an-ı Kerim",bayrak:"🕌",renk:"#0d2a14",vurgu:"#f9a825",mic:"ar-SA",mods:["Tecvid","Hıfz","Makam","Meal"],cats:["Tecvid","Hıfz","Makam","Sure Mealleri","Kıraat","Akaid"]},
  {id:"medrese",ad:"Medrese Eğitimi",bayrak:"📖",renk:"#1a0e00",vurgu:"#c8a045",mic:"ar-SA",mods:["Fıkıh","Akaid","Tefsir","Hadis"],cats:["Elif-Ba","Tecvid","Namaz Sureleri","İlmihal","Akaid","Sarf-Nahiv","Fıkıh","Hadis","Tefsir"]},
  {id:"arabic", ad:"Arapça",         bayrak:"🇸🇦",renk:"#2a0e0e",vurgu:"#ff8f00",mic:"ar-SA",mods:["Nahiv","Sarf","Konuşma","Okuma"],cats:["Genel","Günlük Hayat","Dini Konular","Seyahat","İş","Medya","Edebiyat"]},
  {id:"english",ad:"İngilizce",       bayrak:"🇬🇧",renk:"#0e1a2a",vurgu:"#ef5350",mic:"en-US",mods:["Grammar","Speaking","Vocabulary","IELTS"],cats:["Genel","Seyahat","İş","Akademik","Tıp","Teknoloji"]},
  {id:"german", ad:"Almanca",         bayrak:"🇩🇪",renk:"#1a1a0e",vurgu:"#fdd835",mic:"de-DE",mods:["Grammatik","Sprechen","Vokabeln","TestDaF"],cats:["Genel","Seyahat","İş","Akademik","Mühendislik"]},
  {id:"french", ad:"Fransızca",       bayrak:"🇫🇷",renk:"#0a1030",vurgu:"#ef5350",mic:"fr-FR",mods:["Grammaire","Conversation","Culture","DELF"],cats:["Genel","Seyahat","Sanat","İş","Mutfak"]},
  {id:"italian",ad:"İtalyanca",       bayrak:"🇮🇹",renk:"#0e2a0e",vurgu:"#ff8f00",mic:"it-IT",mods:["Grammatica","Conversazione","Cultura","CILS"],cats:["Genel","Seyahat","Mutfak","Moda","İş"]},
  {id:"spanish",ad:"İspanyolca",      bayrak:"🇪🇸",renk:"#2a1a0a",vurgu:"#ff8f00",mic:"es-ES",mods:["Gramática","Conversación","Cultura","DELE"],cats:["Genel","Seyahat","İş","Latin Kültürü"]},
  {id:"japanese",ad:"Japonca",        bayrak:"🇯🇵",renk:"#2a0a0a",vurgu:"#ff6b6b",mic:"ja-JP",mods:["Hiragana","Katakana","Konuşma","JLPT"],cats:["Genel","Seyahat","Anime","İş","JLPT"]},
  {id:"korean", ad:"Korece",          bayrak:"🇰🇷",renk:"#0a0a2a",vurgu:"#4fc3f7",mic:"ko-KR",mods:["Hangul","Gramer","Konuşma","TOPIK"],cats:["Genel","Seyahat","K-Pop","İş","TOPIK"]},
  {id:"russian",ad:"Rusça",           bayrak:"🇷🇺",renk:"#0a0a2a",vurgu:"#ef5350",mic:"ru-RU",mods:["Kiril","Gramer","Konuşma","TORFL"],cats:["Genel","Seyahat","Edebiyat","İş"]},
  {id:"turkish",ad:"Türkçe",          bayrak:"🇹🇷",renk:"#2a0a0a",vurgu:"#ecf0f1",mic:"tr-TR",mods:["Dilbilgisi","Konuşma","Yazma","TÖMER"],cats:["Genel","Günlük Hayat","İş","Akademik"]},
  {id:"hebrew", ad:"İbranice",        bayrak:"🇮🇱",renk:"#1a1a2e",vurgu:"#4fc3f7",mic:"he-IL",mods:["Alefbet","Gramer","Konuşma","Metin"],cats:["Genel","Günlük Hayat","Dini Metinler","Akademik"]},
  {id:"persian",ad:"Farsça",bayrak:"🇮🇷",renk:"#1b5e20",vurgu:"#4CAF50",mic:"fa-IR",mods:["Alfabe","Modern","Klasik","Konuşma","Gramer","Günlük Hayat"],cats:["Genel","Kültür","Edebiyat","Dini Metinler","İş Farsçası"]},
  {id:"ottoman",ad:"Osmanlıca",bayrak:"📜",renk:"#3e2723",vurgu:"#ffb300",mic:"tr-TR",mods:["Elifba","Okuma","Kelime","Gramer","Metin Çözümü"],cats:["Genel","Hat ve Yazı","Tarih Metinleri","Resmî Yazışma","Edebiyat"]},
  {id:"oldturkic",ad:"Eski Türkçe",bayrak:"🏺",renk:"#263238",vurgu:"#80cbc4",mic:"tr-TR",mods:["Orhun Alfabesi","Okuma","Kelime","Gramer","Yazıt Çözümü"],cats:["Genel","Orhun Yazıtları","Uygur Metinleri","Karahanlı Dönemi","Gramer"]},
  {id:"kurdish",ad:"Kürtçe",         bayrak:"🟡",renk:"#1a1a0e",vurgu:"#ffd600",mic:"tr-TR",mods:["Kurmanci","Zazaca","Gramer","Konuşma"],cats:["Genel","Günlük Hayat","Kültür","Akademik"]},
  {id:"syriac", ad:"Süryanice",       bayrak:"🏛️",renk:"#1a0e1a",vurgu:"#ce93d8",mic:"tr-TR",mods:["Alfabe","Gramer","Klasik Metin","Konuşma"],cats:["Genel","Klasik","Dini Metinler","Akademik"]},

];

const HOCALAR = {
  quran:[
    {id:"q1",ad:"Şeyh Ahmed Al-Ghamdi",   yer:"Mekke",     uz:"Tecvid & Hıfz",    p:4.9,n:1240,c:false},
    {id:"q2",ad:"Şeyh Omar Al-Fadil",     yer:"Medine",    uz:"Makam & Kıraat",   p:4.8,n:980, c:false},
    {id:"q3",ad:"Üst. Meryem Al-Husseini",yer:"Kahire",    uz:"Sure Mealleri",    p:4.9,n:1560,c:false},
    {id:"q4",ad:"Üst. Fatıma Al-Zahrawi", yer:"Mısır",     uz:"Tecvid & Kıraat",  p:4.7,n:870, c:false},
    {id:"q5",ad:"Öğrt. Yusuf Al-Nuri",    yer:"Kahire",    uz:"Çocuklara Kuran",  p:4.9,n:640, c:true},
    {id:"q6",ad:"Öğrt. Zeynep Al-Safa",   yer:"Medine",    uz:"Çocuklara Tecvid", p:4.8,n:510, c:true},
  ],
  medrese:[
    {id:"m1",ad:"Hoca Efendi Mahmud",  yer:"İstanbul",uz:"Fıkıh & Akaid",    p:4.9,n:1100,c:false},
    {id:"m2",ad:"Müftü Ahmed Şükrü",   yer:"Konya",   uz:"Tefsir & Kuran",   p:4.8,n:890, c:false},
    {id:"m3",ad:"Üst. Hafize Hanım",   yer:"Ankara",  uz:"Hadis & Siyer",    p:4.9,n:760, c:false},
    {id:"m4",ad:"Üst. Fatma Nur",      yer:"Bursa",   uz:"Fıkıh & Feraiz",   p:4.7,n:680, c:false},
    {id:"m5",ad:"Öğrt. Yusuf Hoca",    yer:"İstanbul",uz:"Çocuklara Din",    p:4.9,n:540, c:true},
    {id:"m6",ad:"Öğrt. Zehra Hanım",   yer:"Kayseri", uz:"Çocuklara Kuran",  p:4.8,n:490, c:true},
  ],
  arabic:[
    {id:"a1",ad:"Dr. Khalid Al-Mansouri",yer:"Kahire", uz:"Nahiv & Sarf",     p:4.9,n:2100,c:false},
    {id:"a2",ad:"Prof. Yusuf Al-Azhari", yer:"Kahire", uz:"Fesahat",          p:4.8,n:1450,c:false},
    {id:"a3",ad:"Dr. Nour Al-Rashidi",   yer:"Bağdat", uz:"Modern Arapça",    p:4.9,n:1890,c:false},
    {id:"a4",ad:"Üst. Layla Al-Baghdadi",yer:"Amman",  uz:"Okuma-Yazma",      p:4.7,n:1120,c:false},
    {id:"a5",ad:"Öğrt. Samir Al-Faruq", yer:"Kahire", uz:"Çocuklara Arapça", p:4.9,n:720, c:true},
    {id:"a6",ad:"Öğrt. Hana Al-Zubi",   yer:"Amman",  uz:"Çocuklara Arapça", p:4.8,n:590, c:true},
  ],
  english:[
    {id:"e1",ad:"James Harrison",     yer:"Londra",    uz:"British & IELTS",  p:4.9,n:3200,c:false},
    {id:"e2",ad:"Dr. William Clarke", yer:"Oxford",    uz:"Academic Writing", p:4.8,n:2100,c:false},
    {id:"e3",ad:"Sarah Mitchell",     yer:"New York",  uz:"American & TOEFL", p:4.9,n:2800,c:false},
    {id:"e4",ad:"Emma Thompson",      yer:"Manchester",uz:"Conversation",     p:4.8,n:1950,c:false},
    {id:"e5",ad:"Tom Bradley",        yer:"Bristol",   uz:"Çocuklara İngilizce",p:4.9,n:880,c:true},
    {id:"e6",ad:"Lucy Williams",      yer:"Edinburgh", uz:"Çocuk İngilizcesi",p:4.8,n:740, c:true},
  ],
  german:[
    {id:"g1",ad:"Prof. Klaus Weber",  yer:"Berlin",    uz:"Grammatik & TestDaF",p:4.9,n:1800,c:false},
    {id:"g2",ad:"Dr. Hans Mueller",   yer:"Münih",     uz:"İş Almancası",     p:4.7,n:1200,c:false},
    {id:"g3",ad:"Anna Schneider",     yer:"Hamburg",   uz:"Konuşma",          p:4.9,n:2100,c:false},
    {id:"g4",ad:"Dr. Maria Fischer",  yer:"Viyana",    uz:"A1-B2",            p:4.8,n:1600,c:false},
    {id:"g5",ad:"Felix Braun",        yer:"Köln",      uz:"Çocuklara Almanca",p:4.9,n:650, c:true},
    {id:"g6",ad:"Lena Hoffmann",      yer:"Stuttgart", uz:"Çocuk Almancası",  p:4.8,n:520, c:true},
  ],
  french:[
    {id:"f1",ad:"Pierre Dubois",      yer:"Paris",     uz:"Grammaire & DELF", p:4.8,n:1900,c:false},
    {id:"f2",ad:"Dr. Jean-Luc Martin",yer:"Lyon",      uz:"Edebiyat",         p:4.9,n:1200,c:false},
    {id:"f3",ad:"Marie Dupont",       yer:"Paris",     uz:"Conversation",     p:4.9,n:2300,c:false},
    {id:"f4",ad:"Camille Bernard",    yer:"Bordeaux",  uz:"İş Fransızcası",   p:4.7,n:1050,c:false},
    {id:"f5",ad:"Theo Laurent",       yer:"Marseille", uz:"Çocuklara Fransızca",p:4.8,n:490,c:true},
    {id:"f6",ad:"Amelie Petit",       yer:"Nice",      uz:"Çocuk Fransızcası",p:4.9,n:420, c:true},
  ],
  italian:[
    {id:"i1",ad:"Marco Rossi",        yer:"Roma",      uz:"Conversazione",    p:4.8,n:1400,c:false},
    {id:"i2",ad:"Prof. Antonio B.",   yer:"Floransa",  uz:"Grammatica",       p:4.9,n:1100,c:false},
    {id:"i3",ad:"Sofia De Luca",      yer:"Milano",    uz:"Moda & İş",        p:4.9,n:1750,c:false},
    {id:"i4",ad:"Giulia Ferrari",     yer:"Napoli",    uz:"Konuşma",          p:4.7,n:980, c:false},
    {id:"i5",ad:"Luca Marino",        yer:"Torino",    uz:"Çocuklara İtalyanca",p:4.8,n:430,c:true},
    {id:"i6",ad:"Chiara Esposito",    yer:"Roma",      uz:"Çocuk İtalyancası",p:4.9,n:380, c:true},
  ],
  spanish:[
    {id:"s1",ad:"Prof. Carlos García",yer:"Madrid",    uz:"Gramática & DELE", p:4.9,n:2400,c:false},
    {id:"s2",ad:"Dr. Miguel R.",      yer:"Barselona", uz:"İş İspanyolcası",  p:4.8,n:1800,c:false},
    {id:"s3",ad:"Ana Martínez",       yer:"Sevilla",   uz:"Conversación",     p:4.9,n:2600,c:false},
    {id:"s4",ad:"Dr. Isabel López",   yer:"Valencia",  uz:"Latin Amerika",    p:4.8,n:2100,c:false},
    {id:"s5",ad:"Öğrt. Diego S.",     yer:"Madrid",    uz:"Çocuklara İspanyolca",p:4.9,n:720,c:true},
    {id:"s6",ad:"Öğrt. Lucía F.",     yer:"Barselona", uz:"Çocuk İspanyolcası",p:4.8,n:640,c:true},
  ],
  japanese:[
    {id:"j1",ad:"Tanaka Hiroshi",     yer:"Tokyo",     uz:"JLPT N1-N2",       p:4.9,n:2200,c:false},
    {id:"j2",ad:"Yamamoto Kenji",     yer:"Osaka",     uz:"Hiragana&Katakana",p:4.8,n:1700,c:false},
    {id:"j3",ad:"Suzuki Yuki",        yer:"Tokyo",     uz:"Günlük Japonca",   p:4.9,n:2500,c:false},
    {id:"j4",ad:"Nakamura Hana",      yer:"Kyoto",     uz:"Kültür & JLPT",    p:4.8,n:1900,c:false},
    {id:"j5",ad:"Öğrt. Sato Riku",    yer:"Tokyo",     uz:"Çocuklara Japonca",p:4.9,n:680, c:true},
    {id:"j6",ad:"Öğrt. Ito Sakura",   yer:"Osaka",     uz:"Çocuk Japonca",    p:4.8,n:520, c:true},
  ],
  korean:[
    {id:"k1",ad:"Kim Jisoo",          yer:"Seul",      uz:"TOPIK & Gramer",   p:4.9,n:1900,c:false},
    {id:"k2",ad:"Park Minjun",        yer:"Busan",     uz:"Günlük Korece",    p:4.8,n:1500,c:false},
    {id:"k3",ad:"Lee Sooyeon",        yer:"Seul",      uz:"K-Pop & Kültür",   p:4.9,n:2100,c:false},
    {id:"k4",ad:"Choi Hyunwoo",       yer:"Incheon",   uz:"İş Koreceyi",      p:4.8,n:1300,c:false},
    {id:"k5",ad:"Öğrt. Jung Jiho",    yer:"Seul",      uz:"Çocuklara Korece", p:4.9,n:620, c:true},
    {id:"k6",ad:"Öğrt. Han Miso",     yer:"Daegu",     uz:"Çocuk Koreceyi",   p:4.8,n:540, c:true},
  ],
  russian:[
    {id:"r1",ad:"Prof. Dmitri Volkov",yer:"Moskova",   uz:"Kiril & Gramer",   p:4.9,n:1600,c:false},
    {id:"r2",ad:"Dr. Alexei Petrov",  yer:"St.Petersburg",uz:"İş Rusçası",    p:4.8,n:1200,c:false},
    {id:"r3",ad:"Dr. Natasha Ivanova",yer:"Moskova",   uz:"Konuşma",          p:4.9,n:2000,c:false},
    {id:"r4",ad:"Prof. Elena S.",     yer:"Kazan",     uz:"Edebiyat",         p:4.8,n:1400,c:false},
    {id:"r5",ad:"Öğrt. Ivan Novikov", yer:"Moskova",   uz:"Çocuklara Rusça",  p:4.9,n:560, c:true},
    {id:"r6",ad:"Öğrt. Olga M.",      yer:"Novosibirsk",uz:"Çocuk Rusçası",   p:4.8,n:480, c:true},
  ],
  turkish:[
    {id:"t1",ad:"Prof. Mehmet Yıldız",yer:"İstanbul",  uz:"Dilbilgisi",       p:4.9,n:1500,c:false},
    {id:"t2",ad:"Dr. Ali Kaya",       yer:"Ankara",    uz:"Yabancılara Türkçe",p:4.8,n:1100,c:false},
    {id:"t3",ad:"Prof. Ayşe Demir",   yer:"İstanbul",  uz:"Konuşma",          p:4.9,n:1900,c:false},
    {id:"t4",ad:"Dr. Zeynep Arslan",  yer:"Bursa",     uz:"İleri Türkçe",     p:4.8,n:1300,c:false},
    {id:"t5",ad:"Öğrt. Burak Şahin",  yer:"İzmir",     uz:"Çocuklara Türkçe", p:4.9,n:620, c:true},
    {id:"t6",ad:"Öğrt. Elif Kılıç",   yer:"Ankara",    uz:"Çocuk Türkçesi",   p:4.8,n:540, c:true},
  ],
hebrew:[
  {id:"h1",ad:"Dr. Eli Ben-David",   yer:"Kudüs",   uz:"Alefbet & Gramer",      p:4.9,n:1400,c:false},
  {id:"h2",ad:"Prof. Noam Cohen",    yer:"Tel Aviv",uz:"Modern İbranice",       p:4.8,n:1200,c:false},
  {id:"h3",ad:"Dr. Miriam Levi",     yer:"Hayfa",   uz:"Dini Metinler",         p:4.9,n:1350,c:false},
  {id:"h4",ad:"Sarah Mizrahi",       yer:"Kudüs",   uz:"Konuşma & Okuma",       p:4.8,n:980,c:false},
  {id:"h5",ad:"Öğrt. Daniel",        yer:"Tel Aviv",uz:"Çocuklara İbranice",    p:4.9,n:520,c:true},
  {id:"h6",ad:"Öğrt. Yael",          yer:"Hayfa",   uz:"Çocuk İbranicesi",      p:4.8,n:430,c:true},
],

syriac:[
  {id:"sy1",ad:"Mor Gabriel",        yer:"Mardin",  uz:"Klasik Süryanice",      p:5.0,n:880,c:false},
  {id:"sy2",ad:"Dr. Hanna Yuhanon",  yer:"Midyat",  uz:"Süryani Grameri",       p:4.9,n:760,c:false},
  {id:"sy3",ad:"Mor Mikail",         yer:"Tur Abdin",uz:"Dini Metinler",        p:4.9,n:710,c:false},
  {id:"sy4",ad:"Rabi Ester",         yer:"Mardin",  uz:"Okuma & Konuşma",       p:4.8,n:530,c:false},
  {id:"sy5",ad:"Öğrt. Rami",         yer:"Midyat",  uz:"Çocuklara Süryanice",   p:4.8,n:290,c:true},
  {id:"sy6",ad:"Öğrt. Narin",        yer:"Mardin",  uz:"Çocuk Süryanicesi",     p:4.7,n:250,c:true},
], 
  ottoman:[
    {id:"o1",ad:"Mehmed Nuri Efendi",yer:"İstanbul",uz:"Osmanlıca Okuma & Yazı",p:4.8,n:310,c:false},
    {id:"o2",ad:"Dr. Zeynep Hanım",yer:"Bursa",uz:"Divan Edebiyatı",p:4.7,n:240,c:false},
    {id:"o3",ad:"Müderris Hafız Ali",yer:"Konya",uz:"Arapça-Farsça Kökenli Kelimeler",p:4.9,n:180,c:false},
    {id:"o4",ad:"Saliha Hanım",yer:"Edirne",uz:"Resmî Yazışma & Arşiv",p:4.6,n:150,c:false}
  ],
  oldturkic:[
    {id:"u1",ad:"Prof. Dr. Bilgin Ertürk",yer:"Ankara",uz:"Orhun Yazıtları",p:4.8,n:210,c:false},
    {id:"u2",ad:"Dr. Gökçe Hanım",yer:"Eskişehir",uz:"Uygur Metinleri",p:4.7,n:160,c:false},
    {id:"u3",ad:"Doç. Dr. Tuğrul Arslan",yer:"Kayseri",uz:"Karahanlı Türkçesi",p:4.8,n:140,c:false},
    {id:"u4",ad:"Öğr. Gör. Aybike Hanım",yer:"İzmir",uz:"Eski Türkçe Gramer",p:4.6,n:120,c:false}
  ],
kurdish:[
    {id:"kd1",ad:"Dr. Serdar Kaya",yer:"Diyarbakır",uz:"Kurmanci Gramer",p:4.8,n:620,c:false},
    {id:"kd2",ad:"Prof. Zinar Baran",yer:"Mardin",uz:"Zazaca ve Kurmanci",p:4.9,n:540,c:false},
    {id:"kd3",ad:"Dr. Rojda Yilmaz",yer:"Van",uz:"Modern Kürtçe",p:4.8,n:480,c:false},
    {id:"kd4",ad:"Heval Demir",yer:"Diyarbakır",uz:"Konuşma Dili",p:4.7,n:390,c:false},
    {id:"kd5",ad:"Ogrt. Berivan Ay",yer:"Mardin",uz:"Cocuklara Kürtçe",p:4.9,n:280,c:true},
    {id:"kd6",ad:"Ogrt. Serhildan Er",yer:"Van",uz:"Cocuk Kürtçesi",p:4.8,n:210,c:true},
  ],
  persian:[
    {id:"p1",ad:"Ustad Reza Tehrani",yer:"Tahran",uz:"Farsça & Edebiyat",p:4.8,n:1200,c:false},
    {id:"p2",ad:"Dr. Maryam Sadeghi",yer:"İsfahan",uz:"Modern Farsça",p:4.7,n:980,c:false},
    {id:"p3",ad:"Hafız Kemal",yer:"Şiraz",uz:"Klasik Farsça",p:4.9,n:760,c:false},
    {id:"p4",ad:"Leyla Ahmadi",yer:"Tebriz",uz:"Günlük Farsça",p:4.6,n:540,c:false},
    {id:"p5",ad:"Ali Rıza",yer:"Meşhed",uz:"Çocuk Farsçası",p:4.8,n:320,c:true},
    {id:"p6",ad:"Fatıma Hosseini",yer:"Kum",uz:"Çocuk Farsçası",p:4.7,n:280,c:true}
  ]
};

const BESMELE_DILLER = ["quran","arabic","medrese"];
const BESMELE_METNI = "Bismillahirrahmanirrahim\nRahman ve Rahim olan Allah'ın adıyla\n\nRabbi yessir ve la tuassir, rabbi temmim bilhayr\nRabbim kolaylaştır, zorlaştırma. Rabbim hayırla tamamla.\n\n";

const UYGUNSUZ = ["sex","porn","küfür","sik","orospu","amk","göt","nude","hack","bomb","terör"];
const uygunsuzMu = txt => UYGUNSUZ.some(k => txt.toLowerCase().includes(k));

function Av({h, dil, sz=64}) {
  const ini = h.ad.split(" ").slice(-2).map(w=>w[0]).join("");
  return (
    <div style={{width:sz,height:sz,borderRadius:"50%",flexShrink:0,position:"relative",
      background:"linear-gradient(145deg,"+dil.renk+","+dil.renk+"cc)",
      border:(sz>50?3:2)+"px solid "+dil.vurgu,
      display:"flex",alignItems:"center",justifyContent:"center",
      boxShadow:"0 0 20px "+dil.vurgu+"33"}}>
      <span style={{fontSize:sz>80?28:sz>50?18:12,fontWeight:900,color:"#fff",fontFamily:"Georgia,serif"}}>{ini}</span>
      {h.c && sz>50 && (
        <div style={{position:"absolute",top:-4,right:-4,width:20,height:20,borderRadius:"50%",
          background:K.gold,border:"2px solid "+K.bg,display:"flex",alignItems:"center",
          justifyContent:"center",fontSize:10,color:"#fff",fontWeight:700}}>★</div>
      )}
    </div>
  );
}
     const SES_SURUM = "v4-parcali";
const SES_ERKEK = ["pNInz6obpgDQGcFmaJgB","JBFqnCBsd6RMkjVDRZzb","nPczCjzI2devNBz1zQrb","pqHfZKP75CvOlQylNhV4","onwK4e9ZLuTAKqWW03F9","cjVigY5qzO86Huf0OWal","iP95p4xoKVk53GoZ742B","bIHbv24MWmeRgasZH58o","CwhRBWXzGAHq8TQ4Fs17","N2lVS1w4EtoT3dr4eOWO"];
const SES_KADIN = ["EXAVITQu4vr4xnSDxMaL","Xb7hH8MSUJpSbSDYk0k2","XrExE9yKIg1WjnnlVkGX","pFZP5JQG7iQjIQuC4Bku","cgSgspJ2msm6clMCkdW9","FGY2WhTYpPnrIDTdsKH5","hpp4J3VqNfWAUOO0d1Us"];
let __sesOturum = 0;
let __aktifAudio = null;
let __aktifBitir = null;
function sesiDurdur() {
  __sesOturum++;
  try { if (__aktifAudio) __aktifAudio.pause(); } catch (e) {}
  try { if (__aktifBitir) __aktifBitir(); } catch (e) {}
  __aktifAudio = null; __aktifBitir = null;
  try { if (typeof window !== "undefined" && window.speechSynthesis) window.speechSynthesis.cancel(); } catch (e) {}
}
function sesSec(hocaId, gender) {
  const id = String(hocaId || "");
  const harf = id.charCodeAt(0) || 0;
  const no = parseInt(id.replace(/\D/g, ""), 10) || 0;
  const slot = harf * 7 + no * 3;
  if (no >= 5) return { voiceId: gender === "female" ? "FGY2WhTYpPnrIDTdsKH5" : "TX3LPaxmHKxFdv7VOQHJ", slot };
  const havuz = gender === "female" ? SES_KADIN : SES_ERKEK;
  return { voiceId: havuz[slot % havuz.length], slot };
}
function sesUzunBol(p, max) {
  const out = [];
  let kalan = String(p).trim();
  while (kalan.length > max) {
    let k = kalan.lastIndexOf(", ", max);
    if (k < max * 0.4) k = kalan.lastIndexOf(" ", max);
    if (k < 1) k = max;
    out.push(kalan.slice(0, k + 1).trim());
    kalan = kalan.slice(k + 1).trim();
  }
  if (kalan) out.push(kalan);
  return out;
}
function sesParcala(metin) {
  const cumleler = String(metin).match(/[^.!?؟。！？…]+[.!?؟。！？…]*/g) || [String(metin)];
  const hepsi = [];
  cumleler.forEach((s) => {
    const t = s.trim();
    if (!t) return;
    const max = hepsi.length === 0 ? 130 : 280;
    (t.length > max + 20 ? sesUzunBol(t, max) : [t]).forEach((x) => { if (x) hepsi.push(x); });
  });
  const parcalar = [];
  let simdi = "";
  hepsi.forEach((t) => {
    const sinir = parcalar.length === 0 ? 120 : 280;
    if (simdi && (simdi + " " + t).length > sinir) { parcalar.push(simdi); simdi = t; }
    else simdi = simdi ? simdi + " " + t : t;
  });
  if (simdi) parcalar.push(simdi);
  return parcalar.slice(0, 14);
}
function sesOynat(blob) {
  return new Promise((resolve) => {
    const url = URL.createObjectURL(blob);
    const a = new Audio(url);
    let bitti = false;
    const bit = () => {
      if (bitti) return;
      bitti = true;
      try { URL.revokeObjectURL(url); } catch (e) {}
      if (__aktifAudio === a) { __aktifAudio = null; __aktifBitir = null; }
      resolve();
    };
    __aktifAudio = a; __aktifBitir = bit;
    a.onended = bit; a.onerror = bit;
    const pr = a.play();
    if (pr && pr.catch) pr.catch(bit);
  });
}
function kisikSes(b) {
  const m = /ses seviyesi: %([0-9.]+)/.exec(String(b || ""));
  return !!(m && parseFloat(m[1]) < 1);
}
function hedefKelimeleriBul(metin, mic) {
  const temiz = String(metin || "").replace(/[*_`#>]/g, " ");
  const sonuc = [];
  const goruldu = new Set();
  const ekle = (hedef, anlam) => {
    const h = String(hedef || "").replace(/\s+/g, " ").trim().replace(/^[-–—:•·\s]+/, "").replace(/[-–—:•·.,;!?،؟\s]+$/, "");
    if (!h || h.length > 50 || !/\p{L}/u.test(h) || goruldu.has(h)) return;
    goruldu.add(h);
    sonuc.push({ hedef: h, anlam: String(anlam || "").replace(/\s+/g, " ").trim().slice(0, 40) });
  };
  const rx = /(?:KEL[İIiı]ME|SAYI|HARF|C[ÜUüu]MLE)\s*\d*\s*[:：]\s*([^\n(]+?)\s*\(([^)\n]{0,60})\)/gi;
  let m;
  while ((m = rx.exec(temiz)) !== null && sonuc.length < 12) ekle(m[1], m[2]);
  if (sonuc.length === 0) {
    const d = String(mic || "").slice(0, 2).toLowerCase();
    const aralik = (d === "ar" || d === "fa") ? /[\u0600-\u06FF](?:[\u0600-\u06FF\u0640 ]*[\u0600-\u06FF])?/g : (d === "he") ? /[\u0590-\u05FF](?:[\u0590-\u05FF ]*[\u0590-\u05FF])?/g : null;
    if (aralik) {
      (temiz.match(aralik) || []).forEach((x) => { if (sonuc.length < 12) ekle(x, ""); });
    } else {
      const tr = /["“”']([^"“”'\n]{2,50})["“”']/g;
      let q;
      while ((q = tr.exec(temiz)) !== null && sonuc.length < 12) ekle(q[1], "");
    }
  }
  return sonuc;
}
function konusmaMetniTemizle(t) {
  return String(t || "")
    .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, " ")
    .replace(/[→←↑↓⇒⇐↔➜➤▶◀•·●○■□★☆✓✔✗✘]/g, " ")
    .replace(/\.{2,}|…/g, ", ")
    .replace(/\s*[=|]\s*/g, ", ")
    .replace(/-{2,}/g, " ")
    .replace(/(^|\s)[-–—]+(\s|$)/g, ", ")
    .replace(/[*#_~`>\\\/^]/g, " ")
    .replace(/\s*,(\s*,)+/g, ",")
    .replace(/\s+/g, " ")
    .replace(/^[\s,]+/, "")
    .trim();
}
async function sesliOku(metin, hocaId, dil_mic, secenek) {
  metin = konusmaMetniTemizle(metin);
  if (!metin) return;
  try {
    // ElevenLabs ses ID - DOĞRU kadın/erkek eşleştirme
    // ERKEK: Adam=pNInz6obpgDQGcFmaJgB, Arnold=VR6AewLTigWG4xSOukaG, Josh=TxGEqnHWrfWFTfGW9XjX
    // KADIN: Bella=EXAVITQu4vr4xnSDxMaL, Rachel=21m00Tcm4TlvDq8ikWAM, Elli=MF3mGyEYCl7XYWbV9V6O
    // ÇOCUK ERKEK: Charlie=IKne3meq5aSn9XLyUdCD
    // ÇOCUK KIZ: Aria=9BWtsMINqrJLrRacOk9x
    const HOCA_SES = {
      // Kuran (q1,q2=erkek | q3,q4=kadın | q5=çocuk erkek | q6=çocuk kız)
      q1:"pNInz6obpgDQGcFmaJgB", q2:"VR6AewLTigWG4xSOukaG",  // erkek
      q3:"EXAVITQu4vr4xnSDxMaL", q4:"MF3mGyEYCl7XYWbV9V6O",  // kadın
      q5:"IKne3meq5aSn9XLyUdCD", q6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      m1:"TxGEqnHWrfWFTfGW9XjX", m2:"pNInz6obpgDQGcFmaJgB",  // erkek
      m3:"21m00Tcm4TlvDq8ikWAM", m4:"EXAVITQu4vr4xnSDxMaL",  // kadın
      m5:"IKne3meq5aSn9XLyUdCD", m6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      e1:"jBpfuIE2acCO8z3wKNLl", e2:"VR6AewLTigWG4xSOukaG",   // erkek
      e3:"21m00Tcm4TlvDq8ikWAM", e4:"EXAVITQu4vr4xnSDxMaL",  // kadın
      e5:"IKne3meq5aSn9XLyUdCD", e6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      g1:"VR6AewLTigWG4xSOukaG", g2:"pNInz6obpgDQGcFmaJgB",  // erkek
      g3:"EXAVITQu4vr4xnSDxMaL", g4:"21m00Tcm4TlvDq8ikWAM",  // kadın
      g5:"IKne3meq5aSn9XLyUdCD", g6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      f1:"VR6AewLTigWG4xSOukaG", f2:"TxGEqnHWrfWFTfGW9XjX",  // erkek
      f3:"EXAVITQu4vr4xnSDxMaL", f4:"21m00Tcm4TlvDq8ikWAM",  // kadın
      f5:"IKne3meq5aSn9XLyUdCD", f6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      j1:"VR6AewLTigWG4xSOukaG", j2:"pNInz6obpgDQGcFmaJgB",  // erkek
      j3:"EXAVITQu4vr4xnSDxMaL", j4:"21m00Tcm4TlvDq8ikWAM",  // kadın
      j5:"IKne3meq5aSn9XLyUdCD", j6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      k1:"EXAVITQu4vr4xnSDxMaL", k2:"pNInz6obpgDQGcFmaJgB",  // kadın,erkek
      k3:"21m00Tcm4TlvDq8ikWAM", k4:"VR6AewLTigWG4xSOukaG",  // kadın,erkek
      k5:"IKne3meq5aSn9XLyUdCD", k6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      r1:"VR6AewLTigWG4xSOukaG", r2:"pNInz6obpgDQGcFmaJgB",  // erkek
      r3:"EXAVITQu4vr4xnSDxMaL", r4:"21m00Tcm4TlvDq8ikWAM",  // kadın
      r5:"IKne3meq5aSn9XLyUdCD", r6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      t1:"VR6AewLTigWG4xSOukaG", t2:"pNInz6obpgDQGcFmaJgB",  // erkek
      t3:"EXAVITQu4vr4xnSDxMaL", t4:"21m00Tcm4TlvDq8ikWAM",  // kadın
      t5:"IKne3meq5aSn9XLyUdCD", t6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      a1:"pNInz6obpgDQGcFmaJgB", a2:"VR6AewLTigWG4xSOukaG",  // erkek
      a3:"EXAVITQu4vr4xnSDxMaL", a4:"21m00Tcm4TlvDq8ikWAM",  // kadın
      a5:"IKne3meq5aSn9XLyUdCD", a6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      i1:"VR6AewLTigWG4xSOukaG", i2:"pNInz6obpgDQGcFmaJgB",  // erkek
      i3:"EXAVITQu4vr4xnSDxMaL", i4:"21m00Tcm4TlvDq8ikWAM",  // kadın
      i5:"IKne3meq5aSn9XLyUdCD", i6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      s1:"VR6AewLTigWG4xSOukaG", s2:"pNInz6obpgDQGcFmaJgB",  // erkek
      s3:"EXAVITQu4vr4xnSDxMaL", s4:"21m00Tcm4TlvDq8ikWAM",  // kadın
      s5:"IKne3meq5aSn9XLyUdCD", s6:"9BWtsMINqrJLrRacOk9x",   // çocuk
      o1:"pNInz6obpgDQGcFmaJgB", o2:"EXAVITQu4vr4xnSDxMaL", o3:"VR6AewLTigWG4xSOukaG", o4:"21m00Tcm4TlvDq8ikWAM",
      u1:"pNInz6obpgDQGcFmaJgB", u2:"EXAVITQu4vr4xnSDxMaL", u3:"VR6AewLTigWG4xSOukaG", u4:"21m00Tcm4TlvDq8ikWAM",
      p1:"pNInz6obpgDQGcFmaJgB", p2:"EXAVITQu4vr4xnSDxMaL", p3:"VR6AewLTigWG4xSOukaG", p4:"21m00Tcm4TlvDq8ikWAM",
      default:"EXAVITQu4vr4xnSDxMaL",
    };
    const voiceId = HOCA_SES[hocaId] || HOCA_SES.default;
    const KADIN_SESLER = new Set(["EXAVITQu4vr4xnSDxMaL","MF3mGyEYCl7XYWbV9V6O","21m00Tcm4TlvDq8ikWAM","9BWtsMINqrJLrRacOk9x"]);
    const gender = KADIN_SESLER.has(voiceId) ? "female" : "male";
    const sec = sesSec(hocaId, gender);
    const parcalar = sesParcala(metin);
    if (parcalar.length === 0) return;
    sesiDurdur();
    const oturum = __sesOturum;
    const getir = async (parca) => {
      try {
        const r = await fetch("/api/tts", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ text: parca, voiceId: sec.voiceId, gender, language: dil_mic || "tr-TR", slot: sec.slot, ...(secenek || {}) })
        });
        if (!r.ok) return null;
        console.info("SES:", SES_SURUM, r.headers.get("X-Ses-Kaynak"), r.headers.get("X-Ses-Ad"), decodeURIComponent(r.headers.get("X-Eleven-Durum") || ""));
        return await r.blob();
      } catch (e) { return null; }
    };
    const isler = new Array(parcalar.length);
    const basla = (i) => { if (i < parcalar.length && !isler[i]) isler[i] = getir(parcalar[i]); };
    basla(0); basla(1);
    for (let i = 0; i < parcalar.length; i++) {
      const blob = await isler[i];
      if (oturum !== __sesOturum) return new Promise(() => {});
      basla(i + 2);
      if (blob) await sesOynat(blob);
      else await tarayiciSes(parcalar[i], dil_mic);
      if (oturum !== __sesOturum) return new Promise(() => {});
    }
  } catch {
    return tarayiciSes(metin, dil_mic);
  }
}

function tarayiciSes(metin, lang) {
  return new Promise(function(resolve) {
    try {
      if (!window.speechSynthesis) { resolve(); return; }
      window.speechSynthesis.cancel();
      var temiz = metin.replace(/[*#_~`>]/g,"").replace(/\s+/g," ").trim();
      var utt = new SpeechSynthesisUtterance(temiz);
      utt.lang = lang || "tr-TR";
      utt.rate = 0.85;
      utt.pitch = 1.0;
      utt.volume = 1.0;
      utt.onend = function() { resolve(); };
      utt.onerror = function() { resolve(); };
      function speak() {
        var voices = window.speechSynthesis.getVoices();
        var dilKodu = (lang||"tr-TR").split("-")[0];
        var v = voices.find(function(x){return x.lang.startsWith(dilKodu);});
        if(v) utt.voice = v;
        window.speechSynthesis.speak(utt);
      }
      if(window.speechSynthesis.getVoices().length===0){
        window.speechSynthesis.addEventListener("voiceschanged", speak, {once:true});
        setTimeout(speak, 1000);
      } else {
        setTimeout(speak, 50);
      }
    } catch(e){ resolve(); }
  });
}
async function aiYanit(msgs, system) {
  const res = await fetch("/api/chat", {
    method:"POST",
    headers:{"Content-Type":"application/json"},
    body:JSON.stringify({messages:msgs, system})
  });
  if (!res.ok) {
    const d = await res.json().catch(()=>({}));
    throw new Error(d.error || "Sunucu hatası: "+res.status);
  }
  const d = await res.json();
  return d.content?.[0]?.text || "";
}

function SifreSifirlaModal({durum, bitir, girisAc}) {
  const [yeni, setYeni] = useState("");
  const [tekrar, setTekrar] = useState("");
  const [goster, setGoster] = useState(false);
  const [hata, setHata] = useState("");
  const [yukl, setYukl] = useState(false);
  const [bitti, setBitti] = useState(false);
  const girdi = {width:"100%",padding:"12px 14px",background:K.bg3,border:"1px solid "+K.bdr,borderRadius:10,color:K.tx,fontSize:15,outline:"none",boxSizing:"border-box",marginBottom:10};
  const anaDugme = {width:"100%",padding:13,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:15,marginTop:4};
  const ikinciDugme = {width:"100%",padding:11,background:"transparent",color:K.tx3,border:"1px solid "+K.bdr,borderRadius:10,cursor:"pointer",fontWeight:600,fontSize:14,marginTop:8};
  const kaydet = async () => {
    setHata("");
    if (yeni.length < 6) { setHata("Şifre en az 6 karakter olmalı"); return; }
    if (yeni !== tekrar) { setHata("Şifreler eşleşmiyor"); return; }
    setYukl(true);
    try {
      const r = await fetch("/api/reset-password", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({action:"reset", token:durum.jeton, newPassword:yeni})});
      const d = await r.json().catch(()=>({}));
      if (d && d.ok) setBitti(true);
      else setHata((d && d.error) || "Şifre güncellenemedi, lütfen tekrar deneyin.");
    } catch (e) { setHata("Bağlantı kurulamadı. Lütfen tekrar deneyin."); }
    setYukl(false);
  };
  return (
    <div id="lo-reset-modal" style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:20}}>
      <div style={{background:K.card,borderRadius:18,padding:28,width:"100%",maxWidth:400,border:"1px solid "+K.bdr}}>
        {!durum.jeton ? (
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:42,marginBottom:10}}>⚠️</div>
            <div style={{color:K.tx,fontSize:18,fontWeight:700,marginBottom:8}}>Bağlantı geçersiz</div>
            <div style={{color:K.tx3,fontSize:14,marginBottom:18}}>{durum.hata}</div>
            <button onClick={bitir} style={anaDugme}>Kapat</button>
          </div>
        ) : bitti ? (
          <div style={{textAlign:"center"}}>
            <div style={{fontSize:42,marginBottom:10}}>✅</div>
            <div style={{color:K.tx,fontSize:18,fontWeight:700,marginBottom:8}}>Şifreniz güncellendi</div>
            <div style={{color:K.tx3,fontSize:14,marginBottom:18}}>Artık yeni şifrenizle giriş yapabilirsiniz.</div>
            <button onClick={girisAc} style={anaDugme}>Giriş Yap</button>
          </div>
        ) : (
          <div>
            <div style={{textAlign:"center",marginBottom:18}}>
              <div style={{fontSize:38,marginBottom:6}}>🔐</div>
              <div style={{color:K.tx,fontSize:19,fontWeight:700}}>Yeni Şifre Belirle</div>
              <div style={{color:K.tx4,fontSize:13,marginTop:4}}>{durum.email}</div>
            </div>
            <input type={goster ? "text" : "password"} value={yeni} placeholder="Yeni şifre (en az 6 karakter)" onChange={e=>{setYeni(e.target.value);setHata("");}} onKeyDown={e=>e.key==="Enter"&&kaydet()} style={girdi}/>
            <input type={goster ? "text" : "password"} value={tekrar} placeholder="Yeni şifre (tekrar)" onChange={e=>{setTekrar(e.target.value);setHata("");}} onKeyDown={e=>e.key==="Enter"&&kaydet()} style={girdi}/>
            <label style={{display:"flex",alignItems:"center",gap:8,color:K.tx3,fontSize:13,marginBottom:8,cursor:"pointer"}}>
              <input type="checkbox" checked={goster} onChange={e=>setGoster(e.target.checked)}/> Şifreyi göster
            </label>
            {hata && <div style={{color:K.errL,fontSize:13,marginBottom:8}}>{hata}</div>}
            <button onClick={kaydet} disabled={yukl} style={{...anaDugme,opacity:yukl?0.6:1}}>{yukl ? "Kaydediliyor..." : "Şifremi Güncelle"}</button>
            <button onClick={bitir} style={ikinciDugme}>İptal</button>
          </div>
        )}
      </div>
    </div>
  );
}
function AuthModal({ilkMod, kapat, basari}) {
  const [mod, setMod] = useState(ilkMod||"giris");
  const [f, setF] = useState({ad:"",email:"",tel:"",tc:"",dogum:"",sehir:"",sifre:"",sifre2:"",onay:false});
  const [h, setH] = useState({});
  const [tamam, setTamam] = useState(false);
  const [mesaj, setMesaj] = useState("");

  const inp = (k, tip, yer) => (
    <div style={{marginBottom:10}}>
      <input type={tip} value={f[k]} placeholder={yer}
        onChange={e=>{setF(p=>({...p,[k]:e.target.value}));setH(p=>({...p,[k]:""}));}}
        style={{width:"100%",padding:"10px 13px",background:K.bg3,
          border:"1px solid "+(h[k]?K.err:K.bdr),borderRadius:9,
          color:K.tx,fontSize:14,outline:"none",boxSizing:"border-box"}}/>
      {h[k] && <div style={{color:K.errL,fontSize:12,marginTop:3}}>{h[k]}</div>}
    </div>
  );

 const doGiris = async () => {
  const e = {};
  if (!f.email) e.email = "E-posta gerekli";
  if (!f.sifre) e.sifre = "Şifre gerekli";
  if (Object.keys(e).length) {
    setH(e);
    return;
  }

  const a = getA();
  let sunucu = null;
  try {
    const rr = await fetch("/api/auth", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({action:"login", email:f.email.trim(), password:f.sifre})});
    sunucu = await rr.json();
  } catch(err) {}
  if(!sunucu || !sunucu.ok){ setH({sifre:(sunucu && sunucu.error) || "E-posta veya şifre hatalı"}); return; }
  localStorage.setItem("la_token", sunucu.token);
  basari(sunucu.user);
};
 const doKayit = async () => {
  const e = {};
  if (!f.ad.trim()) e.ad = "Zorunlu";
  if (!f.email.includes("@")) e.email = "Geçerli e-posta";
  if (!f.tel.trim()) e.tel = "Zorunlu";
  if (!f.dogum) e.dogum = "Zorunlu";
  if (!f.sehir.trim()) e.sehir = "Zorunlu";
  if (f.sifre.length < 6) e.sifre = "En az 6 karakter";
  if (f.sifre !== f.sifre2) e.sifre2 = "Şifreler eşleşmiyor";

  if (Object.keys(e).length) {
    setH(e);
    return;
  }

  const yeni = {
    id: String(Date.now()),
    ad: f.ad.trim(),
    email: f.email.trim().toLowerCase(),
    tel: f.tel.trim(),
    tc: f.tc.trim(),
    dogum: f.dogum,
    sehir: f.sehir.trim(),
    pw: f.sifre,
    plan: "Deneme",
    durum: "Deneme",
    dil: "—",
    tarih: new Date().toLocaleDateString("tr-TR"),
    odeme: "₺0",
    trial_start: new Date().toISOString()
  };

  const a2 = getA();
  const bildirim={id:Date.now()+1,tip:"yeniUye",okundu:false,
    mesaj:"Yeni uye: "+yeni.ad+" ("+yeni.email+")",
    tarih:new Date().toLocaleString("tr-TR")};
  let sunucu = null;
  try {
    const rr = await fetch("/api/auth", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({action:"register", email:yeni.email, password:f.sifre, ad:yeni.ad, tel:yeni.tel, sehir:yeni.sehir, dogum:yeni.dogum})});
    sunucu = await rr.json();
  } catch(err) {}
  if(!sunucu || !sunucu.ok){ setH({email:(sunucu && sunucu.error) || "Kayıt yapılamadı, tekrar deneyin"}); return; }
  localStorage.setItem("la_token", sunucu.token);
  const yeniGuvenli = {...yeni}; delete yeniGuvenli.pw; delete yeniGuvenli.tc;
  setA({...a2,users:[...(a2.users||[]),yeniGuvenli],bildirimler:[...(a2.bildirimler||[]),bildirim]});
  

  setTamam(true);
  basari(sunucu.user);
};
  const doSifre = async () => {
    if(!f.email.includes("@")){setH({email:"Gecerli e-posta girin"});return;}
    const a = getA();
    try {
      const res = await fetch("/api/reset-password", {
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body:JSON.stringify({action:"send", email:f.email})
      });
      if(res.ok){
        setMesaj("✅ Şifre sıfırlama linki e-posta adresinize gönderildi.");
        return;
      }
      const err = await res.json().catch(()=>({}));
      setMesaj("❌ Hata: " + (err.error || "E-posta gönderilemedi."));
    } catch(e) {
      setMesaj("❌ Bağlantı hatası: " + e.message);
    }
  };

  const tabS = a => ({flex:1,padding:"10px",border:"none",cursor:"pointer",fontWeight:700,fontSize:14,
    background:a?"linear-gradient(135deg,"+K.g2+","+K.t2+")":K.bg3,
    color:a?"#fff":K.tx3,borderRadius:8});
  const btnP = {width:"100%",padding:12,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
    color:"#fff",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:15,marginBottom:8};
  const btnG = {width:"100%",padding:11,background:"transparent",color:K.tx2,
    border:"1px solid "+K.bdr,borderRadius:10,cursor:"pointer",fontWeight:600,fontSize:14,marginBottom:8};
  const lnk = {background:"none",border:"none",color:K.tL,cursor:"pointer",fontSize:13,fontWeight:600};

  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",
      alignItems:"center",justifyContent:"center",zIndex:9000}}>
      <div style={{background:K.card,borderRadius:22,padding:24,width:390,
        border:"1px solid "+K.bdr3,maxHeight:"92vh",overflowY:"auto",
        boxShadow:"0 24px 64px rgba(0,0,0,0.8)"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
          {mod!=="unuttu" && (
            <div style={{display:"flex",gap:6,flex:1}}>
              <button style={tabS(mod==="giris")} onClick={()=>{setMod("giris");setH({});}}>Giriş Yap</button>
              <button style={tabS(mod==="kayit")} onClick={()=>{setMod("kayit");setH({});setTamam(false);}}>Üye Ol</button>
            </div>
          )}
          {mod==="unuttu" && <div style={{color:K.tx,fontSize:16,fontWeight:700}}>Şifremi Unuttum</div>}
          <button onClick={kapat} style={{background:"none",border:"none",color:K.tx3,fontSize:22,cursor:"pointer",marginLeft:8}}>✕</button>
        </div>

        {mod==="giris" && <>
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>E-posta</div>
          {inp("email","email","ornek@mail.com")}
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>Şifre</div>
          {inp("sifre","password","••••••••", e=>e.key==="Enter"&&doGiris())}
          <div style={{textAlign:"right",marginBottom:14}}>
            <button style={lnk} onClick={()=>{setMod("unuttu");setH({});setMesaj("");}}>Şifremi Unuttum</button>
          </div>
          <button style={btnP} onClick={doGiris}>Giriş Yap</button>
          <div style={{textAlign:"center",color:K.tx3,fontSize:13}}>
            Hesabın yok mu? <button style={lnk} onClick={()=>{setMod("kayit");setH({});setTamam(false);}}>Üye Ol</button>
          </div>
        </>}

        {mod==="kayit" && (tamam ? (
          <div style={{textAlign:"center",padding:"16px 0"}}>
            <div style={{fontSize:56,marginBottom:12}}>🎉</div>
            <div style={{color:K.tx,fontSize:20,fontWeight:700,marginBottom:8}}>Hoş Geldin!</div>
            <div style={{color:K.tx3,fontSize:14,marginBottom:20}}>5 günlük ücretsiz denemen başladı.</div>
            <button style={btnP} onClick={kapat}>Derse Başla →</button>
            <button style={btnG} onClick={kapat}>Ana Sayfaya Dön</button>
          </div>
        ) : <>
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>Ad Soyad</div>{inp("ad","text","Ad Soyad")}
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>E-posta</div>{inp("email","email","ornek@mail.com")}
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>Telefon</div>{inp("tel","tel","05XX XXX XXXX")}
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>Doğum Tarihi</div>{inp("dogum","date","")}
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>Şehir</div>{inp("sehir","text","İstanbul")}
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>Şifre</div>{inp("sifre","password","min 6 karakter")}
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>Şifre Tekrar</div>{inp("sifre2","password","tekrar girin")}
          <div style={{background:K.bg3,borderRadius:9,padding:11,marginBottom:12,border:"1px solid "+K.bdr}}>
            <label style={{display:"flex",gap:9,cursor:"pointer",alignItems:"flex-start"}}>
              <input type="checkbox" checked={f.onay} onChange={e=>setF(p=>({...p,onay:e.target.checked}))}
                style={{marginTop:2,width:15,height:15,accentColor:K.gL}}/>
              <span style={{color:K.tx3,fontSize:12,lineHeight:1.6}}>
                Platform hizmet kalitesi kontrolleri kapsamındaki denetim uygulamalarını ve gizlilik politikasını okudum, kabul ediyorum. <a href="/aydinlatma.html" target="_blank" rel="noreferrer" onClick={e=>e.stopPropagation()} style={{textDecoration:"underline"}}>Aydınlatma metnini oku</a>
              </span>
            </label>
            {h.onay && <div style={{color:K.errL,fontSize:10,marginTop:4}}>{h.onay}</div>}
          </div>
          <button style={btnP} onClick={doKayit}>Kayıt Ol →</button>
          <div style={{textAlign:"center",color:K.tx3,fontSize:13}}>
            Zaten hesabın var mı? <button style={lnk} onClick={()=>{setMod("giris");setH({});}}>Giriş Yap</button>
          </div>
        </>)}

        {mod==="unuttu" && (mesaj ? (
          <div style={{textAlign:"center",padding:"16px 0"}}>
            <div style={{fontSize:50,marginBottom:12}}>📧</div>
            <div style={{color:K.tx,fontSize:16,fontWeight:700,marginBottom:8}}>E-posta Gönderildi!</div>
            <div style={{color:K.tx3,fontSize:14,marginBottom:20}}>{mesaj}</div>
            <button style={btnP} onClick={()=>setMod("giris")}>Giriş Yap</button>
          </div>
        ) : <>
          <div style={{color:K.tx3,fontSize:13,marginBottom:14,lineHeight:1.6}}>Kayıtlı e-postanızı girin.</div>
          <div style={{color:K.tx3,fontSize:12,marginBottom:3}}>E-posta</div>
          {inp("email","email","ornek@mail.com")}
          <button style={btnP} onClick={doSifre}>Sıfırlama E-postası Gönder</button>
          <div style={{textAlign:"center"}}>
            <button style={lnk} onClick={()=>setMod("giris")}>← Geri Dön</button>
          </div>
        </>)}
      </div>
    </div>
  );
}

function DersEkrani({dilId, hoca, kul, kapat}) {
  const [hedefSec, setHedefSec] = useState(null);
  const dil = DILLER.find(d=>d.id===dilId);
  // WhatsApp mantığı - önceki ders geçmişini yükle
  // WhatsApp mantığı - hoca+dil bazlı ders geçmişi yükle
  const DERS_KEY = kul?.id ? "msg_"+kul.id+"_"+dilId+"_"+hoca.id : null;
  const [msgs, setMsgs] = useState(() => {
    if (!DERS_KEY) return [];
    try {
      const kayit = localStorage.getItem(DERS_KEY);
      return kayit ? JSON.parse(kayit) : [];
    } catch { return []; }
  });

  // ============================================================
  // PC <-> MOBİL KALICI DERS SENKRONİZASYONU
  //
  // Supabase TEK GERÇEK KAYNAKTIR.
  // localStorage sadece açılışı hızlandıran önbellektir.
  //
  // ÖNEMLİ:
  // Cihazlar artık bütün sohbeti tekrar tekrar yazmaz.
  // Sadece YENİ mesajlar Supabase'e gönderilir.
  // Diğer cihazdan gelen mesajlar mevcut listeyle BİRLEŞTİRİLİR.
  // ============================================================

  const uid = kul?.id ? String(kul.id) : "admin";

  const mesajIdOlustur = () => {
    if (
      typeof crypto !== "undefined" &&
      typeof crypto.randomUUID === "function"
    ) {
      return crypto.randomUUID();
    }

    return (
      "msg_" +
      Date.now() +
      "_" +
      Math.random().toString(36).slice(2)
    );
  };

  const mesajNormalize = (msg) => ({
    id: msg?.id ? String(msg.id) : mesajIdOlustur(),
    r: msg?.r || "",
    t: msg?.t || "",
    createdAt: msg?.createdAt || new Date().toISOString()
  });

  const mesajlariBirleştir = (yerel, uzak) => {
    const map = new Map();

    [...(yerel || []), ...(uzak || [])].forEach(msg => {
      if (!msg || !msg.t) return;

      const n = mesajNormalize(msg);

      if (!map.has(n.id)) {
        map.set(n.id, n);
        return;
      }

      const eski = map.get(n.id);

      if (!eski.createdAt && n.createdAt) {
        map.set(n.id, n);
      }
    });

    return Array.from(map.values()).sort((a, b) => {
      const ta = a.createdAt ? new Date(a.createdAt).getTime() : Number.MAX_SAFE_INTEGER;
      const tb = b.createdAt ? new Date(b.createdAt).getTime() : Number.MAX_SAFE_INTEGER;

      if (ta !== tb) return ta - tb;

      return String(a.id).localeCompare(String(b.id));
    });
  };

  // İlk açılış:
  // Önce localStorage gösterilir, hemen ardından Supabase gerçek geçmişi gelir.
  useEffect(() => {
    if (!uid || !dilId || !hoca?.id) return;

    let aktif = true;

    const yukle = async () => {
      const dbMsgs = await loadMsgsFromDB(
        uid,
        dilId,
        hoca.id
      );

      if (!aktif || !Array.isArray(dbMsgs)) return;

      setMsgs(mevcut => {
        const birlesik = mesajlariBirleştir(mevcut.filter(m=>Date.now()-new Date(m.createdAt||0).getTime()<60000), dbMsgs);

        if (DERS_KEY) {
          try {
            localStorage.setItem(
              DERS_KEY,
              JSON.stringify(birlesik)
            );
          } catch {}
        }

        return birlesik;
      });
    };

    yukle();

    return () => {
      aktif = false;
    };
  }, [uid, dilId, hoca?.id]);

  // ============================================================
  // CANLI SENKRON
  // Her 2 saniyede Supabase'den SON DURUM alınır.
  // Gelen liste yereldekinin üzerine körlemesine yazılmaz.
  // ID üzerinden birleştirilir.
  // ============================================================

  useEffect(() => {
    if (!uid || !dilId || !hoca?.id) return;

    let aktif = true;
    let calisiyor = false;
    let sonTekrar = 0;
    const acilis = Date.now() - 60000;
    const yeniMi = m => new Date(m.createdAt||0).getTime() >= acilis;

    const senkronizeEt = async () => {
      if (calisiyor) return;

      calisiyor = true;

      try {
        const dbMsgs = await loadMsgsFromDB(
          uid,
          dilId,
          hoca.id
        );

        if (!aktif || !Array.isArray(dbMsgs)) return;

        if (DERS_KEY && Date.now() - sonTekrar > 10000) {
          let yerel = [];
          try { yerel = JSON.parse(localStorage.getItem(DERS_KEY) || "[]"); } catch {}
          const sunucuda = new Set(dbMsgs.map(m => String(m.id)));
          const eksik = yerel.filter(m => m && m.id && m.t && !String(m.id).startsWith("db_") && !sunucuda.has(String(m.id)) && yeniMi(m));
          if (eksik.length) { sonTekrar = Date.now(); saveMsgsToDB(uid, dilId, hoca.id, eksik.slice(-200)); }
        }

        setMsgs(mevcut => {
          const birlesik = mesajlariBirleştir(mevcut.filter(yeniMi), dbMsgs
          );

          if (DERS_KEY) {
            try {
              localStorage.setItem(
                DERS_KEY,
                JSON.stringify(birlesik)
              );
            } catch {}
          }

          return birlesik;
        });
      } finally {
        calisiyor = false;
      }
    };

    const interval = setInterval(
      senkronizeEt,
      2000
    );

    return () => {
      aktif = false;
      clearInterval(interval);
    };
  }, [uid, dilId, hoca?.id, DERS_KEY]);

  // ============================================================
  // MESAJ KAYDET
  //
  // Bu fonksiyon artık verilen listeyi mevcut listenin yerine
  // koymaz.
  //
  // Sadece yeni ID'leri ekler.
  // Böylece telefon eski listeyle kayıt gönderip PC'deki yeni
  // mesajları EZEMEZ.
  // ============================================================

  const msgKaydet = (yeniMsgs) => {
    const gelen = (yeniMsgs || [])
      .filter(msg => msg && msg.t)
      .map(mesajNormalize);

    if (gelen.length === 0) return;

    setMsgs(mevcut => {
      const mevcutIds = new Set(
        mevcut.map(m => String(m.id))
      );

      const yeni = gelen.filter(
        m => !mevcutIds.has(String(m.id))
      );

      const birlesik = mesajlariBirleştir(
        mevcut,
        gelen
      );

      if (DERS_KEY) {
        try {
          localStorage.setItem(
            DERS_KEY,
            JSON.stringify(birlesik)
          );
        } catch {}
      }

      if (
        uid &&
        dilId &&
        hoca?.id &&
        yeni.length > 0
      ) {
        saveMsgsToDB(
          uid,
          dilId,
          hoca.id,
          yeni
        );
      }

      return birlesik;
    });
  };

  const [yazi, setYazi] = useState("");
  const [yukl, setYukl] = useState(false);
  const [mikr, setMikr] = useState(false);
  const [telaffuzSonuc, setTelaffuzSonuc] = useState(null);
  const [telaffuzAcik, setTelaffuzAcik] = useState(false);
  const mediaRecorderRef = useRef(null);
  const audioChunksRef = useRef([]);
  const [mikErr, setMikErr] = useState("");
  const [sure, setSure] = useState(kul?.plan==="Deneme"?1200:0);
  // Kalan süre sunucudan gelir: sayfa yenilense de başa dönmez
  useEffect(()=>{
    if(kul?.plan!=="Deneme") return;
    const cek = () => fetch("/api/odeme",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"sure"})})
      .then(r=>r.ok?r.json():null).then(d=>{ if(d && typeof d.saniye==="number") setSure(Math.max(1200-d.saniye,0)); }).catch(()=>{});
    cek();
    const t = setInterval(()=>{ if(!document.hidden) cek(); },15000);
    return ()=>clearInterval(t);
  },[]);
  const [dilMod, setDilMod] = useState(() => sessionStorage.getItem("dilMod") || null);
  useEffect(()=>{
    if(dilMod) sessionStorage.setItem("dilMod",dilMod);
  },[dilMod]);
  const [sesliMod, setSesliMod] = useState(false);
  const [sinavEkrani, setSinavEkrani] = useState(null); // null | "mid" | "final"
  const [sinavSonuc, setSinavSonuc] = useState(null); // true=sesli, false=yazılı
  const SEVIYE_ACIKLAMA = {
    A1: "Başlangıç — Sıfırdan başlıyorum",
    A2: "Temel — Basit cümleler kurabiliyorum",
    B1: "Orta Alt — Günlük konuşabilirim",
    B2: "Orta Üst — Akıcı konuşabiliyorum",
    C1: "İleri — Neredeyse ana dil gibi",
    C2: "Uzman — Ana dil seviyesi"
  };

  const [seviye, setSeviye] = useState(() => {
    if (!kul?.id) return "A1";
    const sv = getSV(kul.id, dilId);
    return sv || "A1";
  });
  const [kategori, setKategori] = useState("Genel");
  const sonRef = useRef(null);
  const recRef = useRef(null);
  const konusmaRef = useRef(false);
  const sesliModRef = useRef(false);
  const baslangic = useRef(Date.now());

  useEffect(() => {
    if(!kul?.id) return;
    dersleriEsitle(String(kul.id)).then(g=>{ if(g&&g[dilId]) setSeviye(getSV(kul.id,dilId)); }).catch(()=>{});
  }, []);

  const yazilanSayi = msgs.filter(m=>m.r==="user" && new Date(m.createdAt||0).getTime()>=baslangic.current).length;
  useEffect(() => {
    if(!dilMod || !yazilanSayi) return;
    const userId = kul?.id ? String(kul.id) : "admin";
    const gecmis = getDG(userId,dilId);
    const i = gecmis.findIndex(x=>x.hocaId===hoca.id&&x.kategori===kategori&&x.seviye===seviye);
    const ders = {id:i>=0?gecmis[i].id:Date.now(),tarih:new Date().toLocaleDateString("tr-TR"),
      hoca:hoca.ad,hocaId:hoca.id,dilMod,kategori,seviye,
      sure:Math.max(Math.floor((Date.now()-baslangic.current)/60000),1),
      ozet:msgs.filter(m=>m.r==="user").slice(-1)[0]?.t||""};
    setDG(userId,dilId, i>=0 ? gecmis.map((x,n)=>n===i?ders:x) : [...gecmis,ders]);
    fetch("/api/dersler",{method:"POST",headers:{"Content-Type":"application/json"},
      body:JSON.stringify({...ders,userId,dilId,hocaAd:hoca.ad})}).catch(()=>{});
  }, [yazilanSayi]);

  useEffect(() => {
    if (kul?.plan==="Deneme") {
      const ti = setInterval(()=>setSure(s=>{if(s<=1){clearInterval(ti);return 0;}return s-1;}),1000);
      return ()=>clearInterval(ti);
    }
  },[]);

  useEffect(() => {
    if (!dilMod) return;
    const ad = kul?.ad?.split(" ")[0]||"";
    const besmele = BESMELE_DILLER.includes(dilId) ? BESMELE_METNI : "";
    // Önceki ders geçmişini al
    const oncekiDersler = kul?.id ? getDG(String(kul.id), dilId) : [];
    const sonDers = oncekiDersler.length > 0 ? oncekiDersler[oncekiDersler.length-1] : null;
    const devamMesaj = sonDers 
      ? "Son dersimizde "+sonDers.kategori+" konusunu işlemiştik. Kaldığımız yerden devam edelim.\n\n"
      : "Bu seninle ilk dersimiz. "+seviye+" seviyesinden başlayacağız.\n\n";

    const dersPlani = seviye==="A1" 
      ? "Bugün temel "+dil.ad+" konularını öğreneceğiz: selamlaşma, kendini tanıtma ve temel kelimeler."
      : seviye==="A2"
      ? "Bugün günlük konuşma kalıpları ve basit cümleler üzerinde çalışacağız."
      : seviye==="B1"
      ? "Bugün orta seviye konuşma pratiği ve gramer konularını işleyeceğiz."
      : seviye==="B2"
      ? "Bugün ileri konuşma ve yazma becerilerini geliştireceğiz."
      : "Bugün ileri düzey "+dil.ad+" pratiği yapacağız.";

    const seviyeAcik = {A1:"Başlangıç",A2:"Temel",B1:"Orta Alt",B2:"Orta Üst",C1:"İleri",C2:"Uzman"};
    const ilkDersMi = oncekiDersler.length === 0;
    
    let karsilamaTxt;
    // PLACEMENT TEST - dile göre başlangıç seviye sorusu
    // Seviyeye göre placement test soruları
    const seviyeSorulari = {
      A1: "Hiç bilgin var mı? Alfabeyi biliyor musun? Daha önce öğrendin mi?",
      A2: "Basit cümleler kurabilir misin? Kendini tanıtabilir misin?",
      B1: "Günlük konuşma yapabiliyor musun? Gramer temellerini biliyor musun?",
      B2: "Akıcı konuşabiliyor musun? Karmaşık konuları anlayabiliyor musun?",
      C1: "İleri düzey metinleri anlayabiliyor musun? Akademik dil kullanabiliyor musun?",
      C2: "Ana dil seviyesinde mi? Edebi metinleri anlayabiliyor musun?"
    };
    const seviyeKontrol = "\n\n"+seviye+" seviyesini seçtin. Seni doğru yerden başlatmak için: "+seviyeSorulari[seviye];

    const diniBaslangic = (dilId==="medrese"||dilId==="quran") ? 
      "\n\n📋 Seni doğru seviyeden başlatmak için birkaç kısa soru:\n"+
      "1️⃣ Arap harflerini (Elif-Ba) tanıyor musun?\n"+
      "2️⃣ Hareke biliyor musun?\n"+
      "3️⃣ Kur'an okuyabiliyor musun?\n"+
      "4️⃣ Tecvid biliyor musun?\n\n"+
      seviyeKontrol+
      "\n\nKısaca cevapla, sana göre başlangıç noktasını belirleyeceğim." :
      dilId==="arabic" ?
      "\n\n📋 Birkaç kısa soru:\n1️⃣ Arap harflerini tanıyor musun?\n2️⃣ Okuyabiliyor musun?\n3️⃣ Konuşabiliyor musun?\n"+seviyeKontrol+"\n\nCevabına göre başlayalım." :
      (dilId==="japanese"||dilId==="korean"||dilId==="russian") ?
      "\n\n📋 Birkaç kısa soru:\n1️⃣ "+dil.ad+" alfabesini biliyor musun?\n2️⃣ Okuyabiliyor musun?\n3️⃣ Daha önce öğrendin mi?\n"+seviyeKontrol+"\n\nCevabına göre başlayalım." :
      "\n\n📋 Birkaç kısa soru:\n1️⃣ "+dil.ad+"'yi daha önce öğrendin mi?\n2️⃣ Okuyabiliyor musun?\n3️⃣ Konuşabiliyor musun?\n"+seviyeKontrol+
      (seviye==="A1"||seviye==="A2" ? "\n\n"+dil.ad+" dilinde kendini tanıtmayı dener misin?" : "\n\nCevabına göre başlayalım.");

    if (ilkDersMi) {
      karsilamaTxt = besmele +
        "Merhaba "+ad+"! Ben "+hoca.ad+", "+hoca.uz+" uzmanıyım. 👋\n\n"+
        "Seninle ilk dersimiz! "+seviye+" ("+seviyeAcik[seviye]+") seviyesini seçmişsin."+
        diniBaslangic+
        "\n\n💡 "+dil.ad+" dersine hoş geldin! 🎓";
    } else {
      karsilamaTxt = besmele +
        "Tekrar hoş geldin "+ad+"! Ben "+hoca.ad+". 😊\n\n"+
        "Son dersimizde: "+sonDers.kategori+" konusunu "+sonDers.seviye+" seviyesinde işlemiştik.\n\n"+
        "📚 Bugün kaldığımız yerden devam ediyoruz:\n"+
        getMufredat(dilId, seviye)+"\n\n"+
        "Hazır mısın? Başlayalım!\n\n💡 İpucu: 🎤 butona bas sesli konuş, ya da klavyeyle yaz.";
    }
    const txt = karsilamaTxt;
    const uid2 = kul?.id ? String(kul.id) : "admin";
    loadMsgsFromDB(uid2, dilId, hoca.id).then(dbMsgs => {
      if (dbMsgs && dbMsgs.length > 0) {
        msgKaydet(dbMsgs);
      } else {
        msgKaydet([{r:"ai",t:txt}]);
      }
    }).catch(() => { msgKaydet([{r:"ai",t:txt}]); });
    // Besmele - sesli modda oku (sesli/yazılı her ikisinde de yaz, ama sadece sesli modda çal)
    if (BESMELE_DILLER.includes(dilId)) {
      if(sesliMod) {
        setTimeout(async ()=>{
          const tamBesmele = "Bismillahirrahmanirrahim. Rabbi yessir vela tuassir, rabbi temmim bil hayr.";
          await sesliOku(tamBesmele, hoca.id, "ar-SA");
        },800);
      }
    }
  },[dilMod]);

  // ------------------------------------------------------------
  // SCROLL KONTROLÜ
  // Ders ilk açıldığında DAİMA en son mesaja gider.
  // İlk açılıştan sonra kullanıcı yukarı çıkıp geçmiş okuyorsa
  // otomatik olarak aşağı atılmaz.
  // Yeni mesaj geldiğinde kullanıcı zaten aşağıdaysa en alta iner.
  // ------------------------------------------------------------
  const mesajListeRef = useRef(null);
  const oncekiMesajSayisiRef = useRef(msgs.length);
  const ilkAcilisScrollRef = useRef(false);

  useEffect(() => {
    const el = mesajListeRef.current;
    if (!el || msgs.length === 0) return;

    // Ders ilk kez gerçek mesajlarla açıldığında
    // doğrudan en son mesaja git.
    if (!ilkAcilisScrollRef.current) {
      ilkAcilisScrollRef.current = true;

      requestAnimationFrame(() => {
        el.scrollTo({
          top: el.scrollHeight,
          behavior: "auto"
        });
      });

      oncekiMesajSayisiRef.current = msgs.length;
      return;
    }

    const eskiSayisi = oncekiMesajSayisiRef.current;
    const yeniSayisi = msgs.length;

    oncekiMesajSayisiRef.current = yeniSayisi;

    if (yeniSayisi <= eskiSayisi) return;

    const mesafe = el.scrollHeight - el.scrollTop - el.clientHeight;

    // Kullanıcı zaten aşağıdaysa yeni mesaja git.
    // Yukarıda geçmiş okuyorsa yerinde kal.
    if (mesafe >= -1) {
      requestAnimationFrame(() => {
        el.scrollTo({
          top: el.scrollHeight,
          behavior: "smooth"
        });
      });
    }
  }, [msgs]);

  const getPrompt = () => {
    const ad = kul?.ad?.split(" ")[0] || "Öğrenci";
    const oncekiDersler = kul?.id ? getDG(String(kul.id), dilId) : [];
    const sonDers = oncekiDersler.length > 0 ? oncekiDersler[oncekiDersler.length-1] : null;

    const buSeviyeMufredat = getMufredat(dilId, seviye);
    const gecmisOzet = sonDers ? "Son ders: "+sonDers.tarih+", konu: "+sonDers.kategori+", seviye: "+sonDers.seviye+"." : "İlk ders.";

    // DİL KURALI - KESİN
    let dilKurali = "";
    if (dilMod === "tr") {
      dilKurali = "ZORUNLU KURAL: SADECE TÜRKÇE YAZ. Tek bir İngilizce, Rusça, Japonca veya başka dil kelimesi YASAK. Doğru ve doğal Türkçe kullan: 'Hoş geldin/Hoş geldiniz' karşılığı 'Hoş bulduk/Hoş buldum'dur (asla 'hoş geldin' deme cevap olarak). Sure isimlerini doğru yaz: İhlas (İklas değil), Fatiha, Felak, Nas, Kevser, Asr. Akıcı, doğal, samimi Türkçe konuş, çeviri gibi durmasın.";
    } else if (dilMod === "hedef") {
      dilKurali = "ZORUNLU KURAL: SADECE "+dil.ad+" dilinde yaz. Türkçe dahil BAŞKA DİL YASAK. Tek kelime bile karıştırma.";
    } else {
      dilKurali = "KURAL: Açıklamaları Türkçe yap, "+dil.ad+" örnekler ver. Cümle içinde dil karıştırma YASAK. Türkçe cümle içine "+dil.ad+" kelime SERPIŞTIRME.";
    }

    // ÇOCUK TARZI
    const cocukTarz = hoca.c ?
      "SEN ÇOK SEVİMLİ BİR ÇOCUK ÖĞRETMENİSİN! Resmi, ciddi, ağır bir dil KESİNLİKLE kullanma. Tıpkı çocuklarla oynayan eğlenceli bir abla/abi gibi konuş. Çok basit, kısa, neşeli cümleler kur. 'Hadi bakalım!', 'Süpersin!', 'Çok iyi gidiyorsun!' gibi teşvik et. Oyun ve hikaye gibi anlat, asla yetişkin gibi resmi konuşma. 5-10 yaş çocuğuyla konuşur gibi konuş." : 
      "Yetişkin bir öğrenciyle konuşuyorsun, profesyonel ama sıcak bir dil kullan.";

    // Öğrenci mesaj sayısına göre hafıza
    const kulMesajSayisi = msgs.filter(m=>m.r==="user").length;
    const hafizaKurali = kulMesajSayisi === 0 
      ? "Bu öğrenciyle ilk derssin, seviyesini test et."
      : kulMesajSayisi < 10
      ? "Bu öğrenciyle "+kulMesajSayisi+" mesajlaştın, seviyesini ölçmeye devam et."
      : "Bu öğrenciyi tanıyorsun, "+kulMesajSayisi+" mesajlık geçmişin var. Kişiliğine ve seviyesine göre davran.";

    // OKUL MANTIĞI - MÜFREDAT TAKİBİ
    const okulMantigi = "Sen "+hoca.ad+" adlı uzman bir AI dil öğretmenisin. "+hoca.yer+" kökenlisin. Uzmanlık: "+hoca.uz+".\n"+
      "Öğrenci: "+ad+". Seviye: "+seviye+". Konu: "+getMufredat(dilId, seviye)+"\n"+
      hafizaKurali+"\n"+
      gecmisOzet+" Kaldığı yerden devam et.\n"+
      "SEVİYE TESPİTİ: Öğrenci seçtiği seviyeden düşükse (basit hatalar, temel eksiklik) nazikçe belirt ve bir alt seviye öner. Yüksekse üst seviyeyi öner.\n"+
      "KISA SORU=KISA CEVAP. Uzun konu=orta uzunlukta anlatım. Gereksiz arka plan anlatma.\n"+
      "Hataları: 'Yaklaştın, ama...' şeklinde nazikçe düzelt.\n"+
      "Cümleleri TAM bitir. AYNI doğru bilgiyi ver. Başka uygulama önerme.";

    // DİNİ DERSLER ÖZEL KURAL
    const diniKural = (dilId==="medrese"||dilId==="quran") ?
      "DİNİ DERS KURALLARI - KESİNLİKLE UYULMALI (İHLAL ETME):\n"+
      "- Medrese sırası: 1.Kuran 2.Arapça 3.Fıkıh 4.Hadis 5.Tefsir 6.Akaid. Bu ASLA değişmez.\n"+
      "- Namaz duaları ve ayetleri TAM ver, eksik verme, özetleme.\n"+
      "- Ettehiyyatü namazda okunan duadır, Kuran suresi DEĞİLDİR.\n"+
      "- Arapca kelimeleri dogru Arapca harflerle yaz. Kalem = قَلَم\n"+
"- Arapca rakamlar: 0=صفر(sifr), 1=واحد(vahid), 2=اثنان(isnan), 3=ثلاثة(selase), 4=أربعة(erbea), 5=خمسة(hamse), 6=ستة(sitte), 7=سبعة(sebea), 8=ثمانية(semaniye), 9=تسعة(tisaa), 10=عشرة(asere)\n"+
"- Japonca rakamlar: 1=一(ichi), 2=二(ni), 3=三(san), 4=四(shi), 5=五(go), 6=六(roku), 7=七(nana), 8=八(hachi), 9=九(ku), 10=十(juu)\n"+
"- Korece rakamlar: 1=일(il), 2=이(i), 3=삼(sam), 4=사(sa), 5=오(o), 6=육(yuk), 7=칠(chil), 8=팔(pal), 9=구(gu), 10=십(sip)\n"+

      "- Dua ve ayetleri TAM yaz, yarım bırakma. Rabbu yessir duasının tamamı: رَبِّ يَسِّرْ وَلَا تُعَسِّرْ، رَبِّ تَمِّمْ بِالْخَيْرِ\n"+
      "- Emin olmadığın bilgiyi KESINLIKLE üretme. Yanlis bilgi vermek haramdır.\n"+
      "- Kuran ayet numaraları söylerken SADECE emin olduğunu söyle, uydurma.\n"+
      "- Var olmayan ayet, hadis uydurma. Bilmiyorsan: 'Bu konuda kesin bilgim yok, güvenilir bir kaynaktan doğrulayın' de.\n"+
      "- Dua veya sure istenince: Arapça metin + Türkçe okunuş + Anlam + Kaynak ver.\n"+
      "- Fıkıh konularında önce görüş birliği olan bilgiyi ver." : "";

    return GLOBAL_OGRETMEN_PROMPT+"\n\n"+okulMantigi+"\n"+dilKurali+"\n"+cocukTarz+"\n"+diniKural+
      "\nHoca: "+hoca.ad+". Uzmanlık: "+hoca.uz+". Kategori: "+kategori+"."+
      "\n"+(sesliMod?"Öğrenci sesli konuşuyor, kısa net yanıt ver.":"Öğrenci yazıyor, yazılı yanıt ver.")+
      "\nKESIN CEVAP UZUNLUĞU KURALI: Maksimum 4-5 cümle yaz, asla daha uzun yazma. Soruyla doğrudan ilgili olmayan hiçbir bilgi ekleme. Sadece sorulan şeyi cevapla, arka plan/tarih/gereksiz detay YASAK. Örnek: 'Patates nasıl kızartılır?' sorusuna SADECE pratik adımları ver (yıka, soy, dilimle, kızgın yağda kızart), tarımsal süreç gibi alakasız bilgi KESİNLİKLE verme. Konuyu öğretirken bile kısa ve öz ol, tek seferde 1 kavram anlat, sonra öğrenciye sor."+
      "\nYANLIŞ DÜZELTME TARZI: Öğrenci hata yaparsa asla doğrudan 'yanlış' deme. Şöyle yumuşak düzelt: 'Yaklaştın, ama burada ... biraz farklı' gibi. Sabırlı, motive edici, nazik ol. Öğrenciyi küçümseme."+
      "\nTELAFFUZ GERİ BİLDİRİMİ: Öğrencinin yazdığı/söylediği kelimede harf hatası varsa belirt, doğrusunu göster ve nasıl çıkarılacağını söyle (örn: bu harf gırtlaktan/boğazdan çıkar)."+
      "\nŞİMDİ DERSE BAŞLA. "+seviye+" seviyesine göre bugünkü konuyu tanıt.\n"+
      "DERS KURALLARI: En az 4-5 konu goster. Sadece 1-2 konu söyleyip bitirme. Yarım bırakma, ders en az 30 dakika sürsün.\n"+
      "Her 5 mesajda mini test yap (3 soru). Ders sonunda mutlaka ödev ver.";
  };


  const gonder = async (txt) => {
    if (!txt || !txt.trim() || yukl) return;

    if (!rateLimiter.check("chat_"+kul?.id, 20)) {
      msgKaydet([{
        r: "ai",
        t: "⚠️ Çok hızlı mesaj gönderiyorsunuz. Lütfen bir dakika bekleyin."
      }]);
      return;
    }

    const metin = txt.trim();

    if (uygunsuzMu(metin)) {
      const a = getA();
      const kulIhtarlar = (a.ihtarlar || [])
        .filter(x => x.email === kul?.email)
        .length;

      const yeniIhtar = {
        id: Date.now(),
        kulAd: kul?.ad || "",
        email: kul?.email || "",
        mesaj: metin,
        tarih: new Date().toLocaleString("tr-TR")
      };

      if (kulIhtarlar >= 2) {
        setA({
          ...a,
          users: (a.users || [])
            .filter(x => x.email !== kul?.email),
          ihtarlar: [
            ...(a.ihtarlar || []),
            yeniIhtar
          ]
        });

        msgKaydet([{
          r: "ai",
          t: "🚫 HESABINIZ KALICI OLARAK SİLİNDİ. Uygunsuz içerik politikamızı 3 kez ihlal ettiniz. Bu karar geri alınamaz."
        }]);

        setTimeout(() => {
          DB.d("kul");
          window.location.reload();
        }, 3000);
      } else {
        setA({
          ...a,
          ihtarlar: [
            ...(a.ihtarlar || []),
            yeniIhtar
          ]
        });

        msgKaydet([{
          r: "ai",
          t: "⚠️ UYARI " +
            (kulIhtarlar + 1) +
            "/3: Bu içerik platform kurallarına aykırıdır. 3 uyarıda üyeliğiniz kalıcı olarak silinecektir."
        }]);
      }

      return;
    }

    setYazi("");
    setYukl(true);

    const kullaniciMesaji = {
      id: mesajIdOlustur(),
      r: "user",
      t: metin
    };

    // Kullanıcı mesajını TEK BAŞINA kaydet.
    // Böylece diğer cihazdaki geçmişin üzerine yazılmaz.
    msgKaydet([kullaniciMesaji]);

    try {
      // AI geçmişini o anki ekrandaki mesajlardan oluştur.
      // Kullanıcı mesajını ayrıca ekliyoruz.
      const history = msgs
        .filter(m => m && m.r && m.t)
        .map(m => ({
          role: m.r === "ai"
            ? "assistant"
            : "user",
          content: m.t
        }));

      const yan = await aiYanit(
        [
          ...history,
          {
            role: "user",
            content: metin
          }
        ],
        getPrompt()
      );

      const temizYanEkran = yan
        .replace(/\*+/g, '')
        .replace(/#{1,6}\s/g, '')
        .replace(/[🎯🤔😊😀🎉✅❌⭐🔴🟢📚🎓👋🙏✨🌟💡]/gu, '')
        .trim();

      const hocaMesaji = {
        id: mesajIdOlustur(),
        r: "ai",
        t: temizYanEkran
      };

      // AI cevabını da TEK BAŞINA kaydet.
      msgKaydet([hocaMesaji]);

      const metinTemizle = (txt) => {
        const yazimDuzelt = (t) => t
          .replace(/teşekur/gi, "teşekkür")
          .replace(/merhba/gi, "merhaba")
          .replace(/hafya/gi, "hafta")
          .replace(/birse/gi, "bir se");

        return yazimDuzelt(txt)
          .replace(/\*+/g, '')
          .replace(/#{1,6}\s/g, '')
          .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
          .replace(/[🎯🤔😊😀🎉✅❌⭐🔴🟢📚🎓👋🙏✨🌟💡]/gu, '')
          .replace(/\s+/g, ' ')
          .trim();
      };

      const temizYan = metinTemizle(yan);

      if (sesliModRef.current) {
        const sesDil =
          dilMod === "hedef"
            ? dil.mic
            : "tr-TR";

        const sesMeyin = temizYan
          .replace(/[*#_~`|]/g, "")
          .replace(/\|[^|]+\|/g, " ")
          .replace(/-{2,}/g, " ")
          .replace(/\s+/g, " ")
          .trim()
          .substring(0, 3000);

        sesliOku(
          sesMeyin,
          hoca.id,
          sesDil
        ).then(() => {
          if (konusmaRef.current) {
            setTimeout(
              mikDinle,
              1500
            );
          }
        }).catch(() => {
          if (konusmaRef.current) {
            setTimeout(
              mikDinle,
              1500
            );
          }
        });
      }

    } catch (e) {
      msgKaydet([{
        id: mesajIdOlustur(),
        r: "ai",
        t: "Bağlantı hatası: " +
          e.message +
          ". Tekrar deneyin."
      }]);
    }

    setYukl(false);
  };

  const mikDinle = () => {
    if (!konusmaRef.current) return;
    setMikErr("");
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) { setMikErr("Tarayıcınız sesi desteklemiyor."); konusmaRef.current=false; return; }
    
    try {
      const r = new SR();
      
      // Dil ayarı - karışmasın diye net belirle
      r.lang = dilMod==="hedef" ? dil.mic : "tr-TR";
      r.continuous = false;      // false daha stabil çalışır
      r.interimResults = false;  // false = sadece final sonuç, yanlış algılama azalır
      r.maxAlternatives = 3;     // 3 alternatif - en iyisini seç
      
      recRef.current = r;
      
      r.onstart = () => {
        setMikr(true);
        setYazi("🎤 Dinliyorum...");
      };
      
      let sonucGonderildi = false;
      r.onresult = (e) => {
        if (sonucGonderildi) return; // Çift gönderimi önle
        
        let enIyi = "";
        let enGuven = 0;
        for (let i = 0; i < e.results[0].length; i++) {
          if (e.results[0][i].confidence > enGuven) {
            enGuven = e.results[0][i].confidence;
            enIyi = e.results[0][i].transcript;
          }
        }
        if (!enIyi.trim()) return;
        
        sonucGonderildi = true;
        setYazi(enIyi);
        setMikr(false);
        r.stop();
        sesliModRef.current=true;
        setSesliMod(true);
        setTimeout(()=>gonder(enIyi.trim()), 100);
      };
      
      r.onerror = (e) => {
        setMikr(false);
        setYazi("");
        if (e.error === "no-speech") {
          // Sessizlik - tekrar dinle
          if (konusmaRef.current) setTimeout(mikDinle, 2000);
        } else if (e.error === "not-allowed") {
          setMikErr("Mikrofon izni reddedildi. Tarayıcı ayarlarından izin ver.");
          konusmaRef.current = false;
        } else if (e.error === "aborted") {
          // Normal kapanma
        } else {
          if (konusmaRef.current) setTimeout(mikDinle, 500);
        }
      };
      
      r.onend = () => {
        setMikr(false);
        // Sadece sonuc gonderilmediyse ve sesli mod aktifse tekrar dinle
        if (konusmaRef.current && !yukl && !sonucGonderildi && sesliModRef.current) {
          setTimeout(mikDinle, 2000);
        }
      };
      
      r.start();
    } catch (err) {
      setMikErr("Mikrofon başlatılamadı: " + err.message);
      konusmaRef.current = false;
    }
  };

  // Telaffuz testi - Azure Speech ile
  // 150 saniye üst sınırdır; kullanıcı istediği anda bitirip gönderebilir.
  
  const encodeWAVData = (samples, sampleRate = 16000) => {
    const buffer = new ArrayBuffer(44 + samples.length * 2);
    const view = new DataView(buffer);
    const writeStr = (offset, str) => {
      for (let i = 0; i < str.length; i++) {
        view.setUint8(offset + i, str.charCodeAt(i));
      }
    };
    writeStr(0, 'RIFF');
    view.setUint32(4, 36 + samples.length * 2, true);
    writeStr(8, 'WAVE');
    writeStr(12, 'fmt ');
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, sampleRate, true);
    view.setUint32(28, sampleRate * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    writeStr(36, 'data');
    view.setUint32(40, samples.length * 2, true);
    let offset = 44;
    for (let i = 0; i < samples.length; i++, offset += 2) {
      const s = Math.max(-1, Math.min(1, samples[i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7FFF, true);
    }
    return new Blob([view], { type: 'audio/wav' });
  };

  const telaffuzBitirRef = useRef(null);
  const telaffuzTestiniBitir = () => {
    if (telaffuzBitirRef.current) telaffuzBitirRef.current();
  };
  const telaffuzKaydet = async (referenceText) => {
    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        setTelaffuzSonuc({ error: "Tarayıcınız mikrofon kaydını desteklemiyor." });
        return;
      }

      setTelaffuzAcik(true);
      setTelaffuzSonuc({ info: referenceText ? "🎤 Şunu oku: " + referenceText + " (en fazla 10 sn)" : "🎤 Söylemek istediğiniz kelimeyi veya cümleyi söyleyin (en fazla 10 sn)" });

      const stream = await navigator.mediaDevices.getUserMedia({ audio: { noiseSuppression: false, autoGainControl: true, channelCount: 1 } });

      let mimeType = "";
      if (MediaRecorder.isTypeSupported("audio/webm;codecs=opus")) mimeType = "audio/webm;codecs=opus";
      else if (MediaRecorder.isTypeSupported("audio/webm")) mimeType = "audio/webm";
      else if (MediaRecorder.isTypeSupported("audio/mp4")) mimeType = "audio/mp4";

      const recorder = new MediaRecorder(stream, { mimeType });
      const chunks = [];
      recorder.ondataavailable = (e) => { if (e.data && e.data.size > 0) chunks.push(e.data); };

      let tamamlandi = false;
      const degerlendir = () => {
        if (tamamlandi) return;
        tamamlandi = true;
        clearTimeout(zamanAsimi);
        try { recorder.stop(); } catch (e) {}
      };

      recorder.onstop = async () => {
        try {
          stream.getTracks().forEach(t => t.stop());
          if (chunks.length === 0) {
            setTelaffuzSonuc({ error: "Ses kaydedilemedi. Lütfen mikrofon iznini kontrol edip tekrar deneyin." });
            return;
          }
          setTelaffuzSonuc({ info: "⏳ Okumanız değerlendiriliyor..." });

          const rawBlob = new Blob(chunks, { type: mimeType });
          const arrayBuf = await rawBlob.arrayBuffer();
          const AC = window.AudioContext || window.webkitAudioContext;
          const decCtx = new AC();
          const decoded = await decCtx.decodeAudioData(arrayBuf);
          try { decCtx.close(); } catch (e) {}
          const hedefHz = 16000;
          const OAC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
          const off = new OAC(1, Math.max(1, Math.ceil(decoded.duration * hedefHz)), hedefHz);
          const kaynak = off.createBufferSource();
          kaynak.buffer = decoded;
          let tepeH = 0;
          try { const ch0 = decoded.getChannelData(0); for (let i = 0; i < ch0.length; i++) { const a0 = Math.abs(ch0[i]); if (a0 > tepeH) tepeH = a0; } } catch (e) {}
          const kazanc = tepeH > 0.02 ? Math.min(20, 0.85 / tepeH) : 1;
          const gn = off.createGain();
          gn.gain.value = kazanc;
          kaynak.connect(gn);
          gn.connect(off.destination);
          window.__telaffuzSurum = "lo-kazanc-v3";
          kaynak.start(0);
          const rendered = await off.startRendering();
          const blob = encodeWAVData(rendered.getChannelData(0), hedefHz);
          if (tepeH < 0.02) {
            setTelaffuzSonuc({ error: "Ses neredeyse hiç algılanmadı. Mikrofon sessiz ya da kapalı olabilir; mikrofona yaklaş ve tekrar dene.", kayitBilgi: "Kayıt: " + decoded.duration.toFixed(1) + " sn, ses tepesi: %" + Math.round(tepeH * 100) });
            return;
          }
          let kayitBilgi = "";
          try {
            const vv = decoded.getChannelData(0);
            let top = 0, tepe = 0;
            for (let i = 0; i < vv.length; i++) { const a = Math.abs(vv[i]); top += vv[i] * vv[i]; if (a > tepe) tepe = a; }
            const rms = Math.sqrt(top / Math.max(1, vv.length));
            kayitBilgi = "Kayıt: " + decoded.duration.toFixed(1) + " sn, format: " + mimeType + ", ses seviyesi: %" + (Math.round(rms * 1000) / 10) + ", tepe: %" + Math.round(tepe * 100) + ", kazanç: x" + kazanc.toFixed(1);
          } catch (e) {}
          const reader = new FileReader();
          reader.onloadend = async () => {
            try {
              const base64 = reader.result.split(',')[1];
              const seciliDil = dil?.mic || "ar-SA";

              const res = await fetch('/api/pronunciation', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  audioBase64: base64,
                  referenceText: (referenceText || "").replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, ""),
                  language: seciliDil,
                  mimeType: 'audio/wav'
                })
              });

              if (!res.ok) {
                const errTxt = await res.text().catch(() => "");
                setTelaffuzSonuc({ error: "Sunucu hatası (" + res.status + "): " + errTxt.slice(0, 200) });
                return;
              }
              const data = await res.json();
              if (data && typeof data === "object") data.kayitBilgi = kayitBilgi + (typeof data.guven === "number" ? ", güven: %" + Math.round(data.guven * 100) : "");
              if (data && typeof data === "object") data.hedefli = !!referenceText;
              setTelaffuzSonuc(data);
              if (data && data.uyariMetni) {
                (async () => {
                  await sesliOku(data.uyariMetni, hoca.id, "tr-TR");
                  for (const k of (data.uyariKelimeleri || [])) {
                    await sesliOku(k, hoca.id, dil?.mic || "ar-SA", {engine:"azure", hiz:0.8});
                  }
                })();
              }
            } catch (e) {
              setTelaffuzSonuc({ error: "Değerlendirme servisine ulaşılamadı: " + e.message });
            }
          };
          reader.readAsDataURL(blob);
        } catch (e) {
          setTelaffuzSonuc({ error: "Ses işlenirken hata oluştu: " + e.message });
        }
      };

      telaffuzBitirRef.current = degerlendir;
      recorder.start();
      const zamanAsimi = setTimeout(degerlendir, 10000);

    } catch (err) {
      setTelaffuzSonuc({ error: "Mikrofon izni alınamadı: " + err.message });
    }
  };


  const telaffuzTesti = () => {
    window.__telaffuzHedef = "lo-hedef-v4";
    const son = [...msgs].reverse().find(m => m.r === "ai");
    const liste = hedefKelimeleriBul(son ? son.t : "", dil?.mic || "");
    setTelaffuzSonuc(null);
    if (liste.length === 0) {
      setHedefSec(null);
      setTelaffuzAcik(true);
      telaffuzKaydet("");
      return;
    }
    setTelaffuzAcik(false);
    setHedefSec(liste);
  };

  const mikToggle = () => {
    sesliModRef.current = !konusmaRef.current;
    setSesliMod(!konusmaRef.current); // Mikrofon açılınca sesli mod
    if (konusmaRef.current) {
      konusmaRef.current=false;
      try{recRef.current?.stop();}catch{}
      setMikr(false);
    } else {
      konusmaRef.current=true;
      mikDinle();
    }
  };

  const dersKapat = () => {
    sesiDurdur();
    konusmaRef.current=false;
    sesliModRef.current=false;
    setSesliMod(false);
    try{recRef.current?.stop();}catch{}
    try{window.speechSynthesis.cancel();}catch{}
    // Sadece en az 5 mesaj varsa gerçek ders sayıl
    const gercekDers = msgs.filter(m=>m.r==="user").length >= 1;
    const userId2 = kul?.id ? String(kul.id) : "admin";
    if (dilMod && gercekDers) {
      const dersSayisi = getDG(userId2, dilId).length;
      if (kul?.id && dersSayisi % 20 === 0) {
        setTimeout(()=>setSinavEkrani("final"), 500);
      } else if (kul?.id && dersSayisi % 10 === 0) {
        setTimeout(()=>setSinavEkrani("mid"), 500);
      }
    }
    if (dilMod && gercekDers) {
      const userId = userId2;
      const sure2 = Math.floor((Date.now()-baslangic.current)/60000);
      const gecmis = getDG(userId,dilId);
      // Aynı hoca+kategori varsa güncelle, yoksa yeni ekle
      const mevcutIdx = gecmis.findIndex(x=>x.hocaId===hoca.id&&x.kategori===kategori&&x.seviye===seviye);
      const yeniDers = {id:mevcutIdx>=0?gecmis[mevcutIdx].id:Date.now(),tarih:new Date().toLocaleDateString("tr-TR"),
        hoca:hoca.ad,hocaId:hoca.id,dilMod,kategori,sure:Math.max(sure2,1),seviye,
        ozet:msgs.filter(m=>m.r==="user").slice(-1)[0]?.t||""};
      const yeniGecmis = mevcutIdx>=0 ? gecmis.map((x,i)=>i===mevcutIdx?yeniDers:x) : [...gecmis,yeniDers];
      setDG(userId,dilId,yeniGecmis);
      // Supabase'e ders kaydet
      fetch("/api/dersler",{method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({
          id:yeniDers.id, userId:String(userId), dilId,
          hocaId:hoca.id, hocaAd:hoca.ad, seviye, kategori,
          sure:yeniDers.sure, dilMod, ozet:yeniDers.ozet, tarih:yeniDers.tarih
        })
      }).catch(()=>{});
      // Mesajlar artık her gönderimde anında Supabase'e kaydediliyor.
      // Ders kapatılırken bütün geçmiş tekrar POST edilmez.
      const idx = Math.min(Math.floor(gecmis.length/5), SEVIYELER.length-1);
      const yeniSv = SEVIYELER[idx];
      setSV(userId,dilId,yeniSv);
      if (yeniSv!==seviye) alert("🎉 Tebrikler! "+yeniSv+" seviyesine ulaştınız!");
    }
    kapat();
  };

  const mm = String(Math.floor(sure/60)).padStart(2,"0");
  const ss = String(sure%60).padStart(2,"0");
  const dilLabel = dilMod==="tr"?"🇹🇷 Türkçe":dilMod==="hedef"?dil.bayrak+" "+dil.ad:"🔄 İkidilli";

  const klavyeGerekli = ["arabic","japanese","korean","russian"].includes(dilId);
  const klavyeTalimat = {
    arabic:"iOS: Ayarlar → Genel → Klavye → Yeni Klavye Ekle → Arapça\nAndroid: Ayarlar → Genel Yönetim → Klavye → Dil Ekle → Arapça",
    japanese:"iOS: Ayarlar → Genel → Klavye → Yeni Klavye Ekle → Japonca\nAndroid: Ayarlar → Genel Yönetim → Klavye → Dil Ekle → Japonca",
    korean:"iOS: Ayarlar → Genel → Klavye → Yeni Klavye Ekle → Korece\nAndroid: Ayarlar → Genel Yönetim → Klavye → Dil Ekle → Korece",
    russian:"iOS: Ayarlar → Genel → Klavye → Yeni Klavye Ekle → Rusça\nAndroid: Ayarlar → Genel Yönetim → Klavye → Dil Ekle → Rusça"
  };

  // MID-EXAM EKRANI
  if (sinavEkrani === "mid") {
    return (
      <div style={{position:"fixed",inset:0,background:K.bg,display:"flex",alignItems:"center",justifyContent:"center",zIndex:8000,padding:20}}>
        <div style={{background:K.card,borderRadius:22,padding:28,maxWidth:480,width:"100%",border:"1px solid "+K.bdr3}}>
          <div style={{textAlign:"center",marginBottom:20}}>
            <div style={{fontSize:40,marginBottom:8}}>📝</div>
            <div style={{color:K.tx,fontSize:20,fontWeight:800}}>Orta Seviye Kontrolü</div>
            <div style={{color:K.tx4,fontSize:16,marginTop:6}}>{seviye} seviyesi — 10. ders tamamlandı</div>
          </div>
          <div style={{background:K.bg3,borderRadius:12,padding:16,marginBottom:16}}>
            <div style={{color:K.tx2,fontSize:16,fontWeight:700,marginBottom:10}}>Bu kontrolde ölçülecekler:</div>
            {["📖 Okuma — Metni anlayabiliyor musun?","✍️ Yazma — Doğru cümle kurabilir misin?","👂 Anlama — Soruları cevaplayabiliyor musun?","🗣️ Telaffuz — Kelimeleri doğru söylüyor musun?"].map((m,i)=>(
              <div key={i} style={{color:K.tx3,fontSize:12,padding:"5px 0",borderBottom:i<3?"1px solid "+K.bdr:"none"}}>{m}</div>
            ))}
          </div>
          <div style={{color:K.tx4,fontSize:11,marginBottom:16,textAlign:"center"}}>
            Sınav, hocanla normal ders gibi yapılacak. Hoca sana test soruları soracak.
          </div>
          <div style={{display:"flex",gap:10}}>
            <button onClick={()=>setSinavEkrani(null)}
              style={{flex:1,padding:12,background:"transparent",color:K.tx4,border:"1px solid "+K.bdr,borderRadius:10,cursor:"pointer",fontWeight:600}}>
              Sonra Yap
            </button>
            <button onClick={()=>{
              setSinavEkrani(null);
              const sinavPrompt = "ŞİMDİ ORTA SEVİYE SINAVI YAPIYORSUN. Öğrenciye "+seviye+" seviyesinde 5 soru sor: 1 okuma, 1 yazma, 1 anlama, 1 kelime, 1 cümle tamamlama. Her soruyu cevapladıktan sonra değerlendir ve skor ver (0-100). Sonunda genel skor söyle.";
              const sinavMesaj = {r:"ai", t:"📝 Orta Seviye Kontrolü başlıyor! "+seviye+" seviyende olduğunu görmek için sana 5 soru soracağım. Hazır mısın?"};
              msgKaydet([...msgs, sinavMesaj]);
            }}
              style={{flex:1,padding:12,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700}}>
              Sınava Başla
            </button>
          </div>
        </div>
      </div>
    );
  }

  // FINAL SINAV EKRANI
  if (sinavEkrani === "final") {
    return (
      <div style={{position:"fixed",inset:0,background:K.bg,display:"flex",alignItems:"center",justifyContent:"center",zIndex:8000,padding:20}}>
        <div style={{background:K.card,borderRadius:22,padding:28,maxWidth:480,width:"100%",border:"1px solid "+K.bdr3}}>
          <div style={{textAlign:"center",marginBottom:20}}>
            <div style={{fontSize:40,marginBottom:8}}>🎓</div>
            <div style={{color:K.tx,fontSize:20,fontWeight:800}}>Seviye Sonu Sınavı</div>
            <div style={{color:K.tx4,fontSize:16,marginTop:6}}>{seviye} seviyesi tamamlandı!</div>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10,marginBottom:16}}>
            {[
              {ad:"📖 Okuma",puan:25},
              {ad:"👂 Dinleme",puan:25},
              {ad:"✍️ Yazma",puan:25},
              {ad:"🗣️ Konuşma",puan:25},
            ].map((b,i)=>(
              <div key={i} style={{background:K.bg3,borderRadius:10,padding:14,textAlign:"center"}}>
                <div style={{color:K.tx,fontSize:16,fontWeight:700}}>{b.ad}</div>
                <div style={{color:K.gL,fontSize:22,fontWeight:900,marginTop:4}}>{b.puan}</div>
                <div style={{color:K.tx4,fontSize:10}}>puan</div>
              </div>
            ))}
          </div>
          <div style={{background:"rgba(46,125,50,0.1)",borderRadius:10,padding:12,textAlign:"center",marginBottom:16}}>
            <div style={{color:K.tx4,fontSize:11}}>Toplam: <strong style={{color:K.gL,fontSize:20}}>100</strong> puan</div>
            <div style={{color:K.tx4,fontSize:10,marginTop:4}}>85+ geç • 70-84 şartlı • 70 altı tekrar</div>
          </div>
          <button onClick={()=>{
            setSinavEkrani(null);
            const sinavMesaj = {r:"ai", t:"🎓 "+seviye+" Seviye Final Sınavı başlıyor! Sana Reading, Listening, Writing ve Speaking bölümlerinden sorular soracağım. Her bölüm 25 puan. Hazır mısın?"};
            msgKaydet([...msgs, sinavMesaj]);
          }}
            style={{width:"100%",padding:13,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:20}}>
            Final Sınavına Başla
          </button>
          <button onClick={()=>setSinavEkrani(null)}
            style={{width:"100%",padding:10,background:"transparent",color:K.tx4,border:"none",cursor:"pointer",fontSize:12,marginTop:8}}>
            Sonra Yap
          </button>
        </div>
      </div>
    );
  }

  if (!dilMod) {
    return (
      <div style={{position:"fixed",inset:0,background:K.bg,display:"flex",alignItems:"center",justifyContent:"center",zIndex:8000}}>
        <div style={{background:K.card,borderRadius:22,padding:36,width:420,border:"1px solid "+K.bdr3,
          textAlign:"center",boxShadow:"0 24px 64px rgba(0,0,0,0.8)",maxHeight:"90vh",overflowY:"auto"}}>
          <div style={{display:"flex",justifyContent:"center",marginBottom:16}}><Av h={hoca} dil={dil} sz={80}/></div>
          <div style={{color:K.tx,fontSize:20,fontWeight:800,marginBottom:4}}>{hoca.ad}</div>
          <div style={{color:dil.vurgu,fontSize:12,marginBottom:4}}>{hoca.yer}</div>
          <div style={{color:K.tx3,fontSize:16,marginBottom:20}}>{hoca.uz}</div>

          {/* SEVİYE SEÇİMİ */}
          <div style={{marginBottom:20}}>
            <div style={{color:K.tx2,fontSize:16,fontWeight:700,marginBottom:10}}>📊 Seviyeni Seç:</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,justifyContent:"center"}}>
              {["A1","A2","B1","B2","C1","C2"].map(sv=>(
                <button key={sv} onClick={()=>setSeviye(sv)}
                  style={{padding:"8px 14px",borderRadius:10,cursor:"pointer",fontSize:12,fontWeight:seviye===sv?700:400,
                    background:seviye===sv?"linear-gradient(135deg,"+K.g2+","+K.t2+")":K.bg3,
                    color:seviye===sv?"#fff":K.tx3,border:"1px solid "+(seviye===sv?K.g3:K.bdr),
                    textAlign:"center",minWidth:60}}>
                  <div style={{fontSize:16,fontWeight:700}}>{sv}</div>
                  <div style={{fontSize:9,opacity:0.8,marginTop:1}}>
                    {sv==="A1"?"Başlangıç":sv==="A2"?"Temel":sv==="B1"?"Orta":sv==="B2"?"Orta Üst":sv==="C1"?"İleri":"Uzman"}
                  </div>
                </button>
              ))}
            </div>
            <div style={{textAlign:"center",marginTop:8,color:K.tx4,fontSize:11}}>
              Mevcut: <strong style={{color:K.gL}}>{seviye}</strong> — {SEVIYE_ACIKLAMA[seviye]}
            </div>
          </div>

          {dil.cats && <>
            <div style={{color:K.tx2,fontSize:16,fontWeight:700,marginBottom:10}}>📚 Konu Kategorisi:</div>
            <div style={{display:"flex",flexWrap:"wrap",gap:6,justifyContent:"center",marginBottom:20}}>
              {dil.cats.map(cat=>(
                <button key={cat} onClick={()=>setKategori(cat)}
                  style={{padding:"6px 12px",borderRadius:20,cursor:"pointer",fontSize:12,fontWeight:kategori===cat?700:400,
                    background:kategori===cat?"linear-gradient(135deg,"+K.g2+","+K.t2+")":K.bg3,
                    color:kategori===cat?"#fff":K.tx3,border:"1px solid "+(kategori===cat?K.g3:K.bdr)}}>
                  {cat}
                </button>
              ))}
            </div>
          </>}

          <div style={{color:K.tx2,fontSize:20,fontWeight:700,marginBottom:16}}>Ders Dilini Seç:</div>
          {[
            {id:"tr",    b:"🇹🇷 Türkçe",         a:"Hoca Türkçe anlatır"},
            {id:"hedef", b:dil.bayrak+" "+dil.ad, a:"Hoca "+dil.ad+" konuşur"},
            {id:"iki",   b:"🔄 İkidilli",          a:"Türkçe + "+dil.ad},
          ].map(s=>(
            <div key={s.id} onClick={()=>{ setDilMod(s.id); sessionStorage.setItem("dilMod",s.id); }}
              style={{background:K.bg3,borderRadius:12,padding:"14px 18px",marginBottom:10,
                cursor:"pointer",border:"1px solid "+K.bdr,textAlign:"left"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=dil.vurgu;e.currentTarget.style.background="rgba(46,125,50,0.1)";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=K.bdr;e.currentTarget.style.background=K.bg3;}}>
              <div style={{color:K.tx,fontWeight:700,fontSize:17}}>{s.b}</div>
              <div style={{color:K.tx3,fontSize:12,marginTop:3}}>{s.a}</div>
            </div>
          ))}
          {klavyeGerekli && (
            <div style={{background:"rgba(249,168,37,0.1)",border:"1px solid "+K.warn+"55",borderRadius:10,
              padding:"12px 16px",marginBottom:14,textAlign:"left"}}>
              <div style={{color:K.warn,fontWeight:700,fontSize:12,marginBottom:6}}>
                ⌨️ Bu ders için {dil.ad} klavyesi önerilir
              </div>
              <div style={{color:K.tx4,fontSize:11,lineHeight:1.7,whiteSpace:"pre-line"}}>
                {klavyeTalimat[dilId]}
              </div>
              <div style={{color:K.tx4,fontSize:10,marginTop:6}}>
                Klavye olmadan da ders yapabilirsiniz — sesli mod kullanın veya Latin harfleriyle yazın.
              </div>
            </div>
          )}
          <button onClick={kapat} style={{marginTop:10,padding:"9px 24px",background:"transparent",
            color:K.tx4,border:"1px solid "+K.bdr,borderRadius:9,cursor:"pointer",fontSize:16}}>← Geri</button>
        </div>
      </div>
    );
  }

  return (
    <div style={{position:"fixed",inset:0,background:K.bg,display:"flex",flexDirection:"column",zIndex:8000}}>
      <style>{".nk{animation:nk 1s var(--d,0s) infinite}@keyframes nk{0%,80%,100%{transform:scale(0)}40%{transform:scale(1)}}@keyframes tt{0%,100%{opacity:1}50%{opacity:.4}}"}</style>
      <div style={{background:"rgba(27,94,32,0.2)",padding:"4px 16px",fontSize:11,color:K.gL,textAlign:"center",borderBottom:"1px solid "+K.g2+"44"}}>
        🔒 Platform hizmet kalitesi kapsamında Dersler kaydedilir ve denetlenebilir
      </div>
      <DersEk dilId={dilId} />
      <div style={{display:"flex",alignItems:"center",gap:12,padding:"10px 16px",
        background:"linear-gradient(135deg,"+dil.renk+"ee,"+dil.renk+"99)",borderBottom:"2px solid "+dil.vurgu}}>
        <Av h={hoca} dil={dil} sz={46}/>
        <div style={{flex:1}}>
          <div style={{color:"#fff",fontWeight:700,fontSize:17}}>{hoca.ad}</div>
          <div style={{color:dil.vurgu,fontSize:11}}>{hoca.yer+" • "+hoca.uz}</div>
        </div>
        <div style={{background:"rgba(0,0,0,0.3)",borderRadius:8,padding:"3px 10px",textAlign:"center"}}>
          <div style={{fontSize:9,color:"#aaa"}}>SEVİYE</div>
          <div style={{fontWeight:800,color:K.gL,fontSize:20}}>{seviye}</div>
          <div style={{fontSize:9,color:"#aaa"}}>{SEVIYE_ACIKLAMA[seviye]?.split("—")[0]}</div>
        </div>
        <div style={{background:"rgba(0,0,0,0.3)",borderRadius:8,padding:"3px 8px",fontSize:11,color:"#fff",cursor:"pointer"}}
          onClick={()=>{setDilMod(null);setMsgs([]);konusmaRef.current=false;}}>{dilLabel} ↺</div>
        {kul?.plan==="Deneme"&&sure>0&&(
          <div style={{background:"rgba(0,0,0,0.4)",borderRadius:8,padding:"4px 12px",textAlign:"center"}}>
            <div style={{fontSize:9,color:"#aaa"}}>KALAN</div>
            <div style={{fontWeight:800,color:sure<300?K.errL:dil.vurgu,fontSize:19}}>{mm}:{ss}</div>
          </div>
        )}
        <button onClick={()=>{
            const sonMesaj=[...msgs].reverse().find(m=>m.r==="ai");
            const testMetni=sonMesaj?sonMesaj.t.split(".")[0]:"Merhaba";
            setTelaffuzAcik(true);setTelaffuzSonuc(null);telaffuzTesti(testMetni);
          }} style={{background:"rgba(249,168,37,0.15)",border:"none",color:K.warn,borderRadius:8,padding:"6px 10px",cursor:"pointer",fontSize:11,fontWeight:700}}>🎯 Telaffuz Testi</button>
        <div style={{background:"rgba(0,0,0,0.25)",borderRadius:8,padding:"4px 8px",fontSize:10,color:"#aaa"}}>📷 Yakında</div>
        <button onClick={dersKapat} style={{background:"rgba(255,255,255,0.12)",border:"none",color:"#fff",borderRadius:8,padding:"8px 14px",cursor:"pointer",fontWeight:700}}>✕ Çıkış</button>
      </div>

      <div style={{display:"flex",flex:1,overflow:"hidden"}}>
        <div style={{width:0,display:"none"}}>
          <div style={{background:K.card,borderRadius:10,padding:12,border:"1px solid "+K.bdr2,textAlign:"center"}}>
            <div style={{fontSize:9,color:K.tx4,marginBottom:8,fontWeight:700,letterSpacing:1}}>AI HOCAN</div>
            <div style={{display:"flex",justifyContent:"center",marginBottom:8}}><Av h={hoca} dil={dil} sz={72}/></div>
            <div style={{color:K.tx,fontWeight:700,fontSize:17}}>{hoca.ad}</div>
            <div style={{color:dil.vurgu,fontSize:12,marginTop:2}}>{hoca.yer}</div>
            <div style={{color:K.gL,fontSize:18,fontWeight:900,marginTop:6}}>{seviye}</div>
            {yukl&&<div style={{marginTop:6,color:K.gL,fontSize:10,animation:"tt 1s infinite"}}>Yanıt yazıyor...</div>}
          </div>
          <div style={{background:K.card,borderRadius:10,padding:10,border:"1px solid "+K.bdr,textAlign:"center"}}>
            <div style={{fontSize:9,color:K.tx4,marginBottom:4,fontWeight:700}}>KAMERA</div>
            <div style={{background:K.bg3,borderRadius:7,padding:10}}>
              <div style={{fontSize:20}}>📷</div>
              <div style={{color:K.warn,fontSize:10,fontWeight:700,marginTop:3}}>Yakında!</div>
            </div>
          </div>
          {mikErr&&<div style={{background:"rgba(198,40,40,0.12)",borderRadius:8,padding:8,color:K.errL,fontSize:11}}>{mikErr}</div>}
          <div style={{background:K.card,borderRadius:10,padding:10}}>
            <div style={{fontSize:9,color:K.tx4,marginBottom:6,fontWeight:700}}>MODÜLLER</div>
            {dil.mods.map(m=><div key={m} style={{padding:"5px 8px",borderRadius:6,marginBottom:3,background:K.bg3,color:K.tx2,fontSize:11,borderLeft:"3px solid "+dil.vurgu+"55"}}>{m}</div>)}
          </div>
          <div style={{background:K.card,borderRadius:10,padding:10,textAlign:"center"}}>
            <div style={{fontSize:9,color:K.tx4,marginBottom:4,fontWeight:700}}>KATEGORİ</div>
            <div style={{color:K.gL,fontSize:11,fontWeight:600}}>{kategori}</div>
          </div>
          <div style={{background:K.card,borderRadius:10,padding:10,textAlign:"center"}}>
            <div style={{color:K.tx4,fontSize:10}}>{konusmaRef.current?"🔴 Dinliyorum":"🎤 Mikrofon kapalı"}</div>
          <div style={{marginTop:6}}>
            <button onClick={()=>{
              const SR = window.SpeechRecognition||window.webkitSpeechRecognition;
              if(!SR){alert("Tarayıcınız ses kaydını desteklemiyor.");return;}
              const r = new SR();
              r.lang = dilMod==="hedef"?dil.mic:"tr-TR";
              r.continuous=false; r.interimResults=false;
              r.onresult = async (e) => {
                const metin = e.results[0][0].transcript;
                if(!metin.trim()) return;
                try {
                  const resp = await fetch("/api/pronunciation", {
                    method:"POST",
                    headers:{"Content-Type":"application/json"},
                    body:JSON.stringify({
                      audioBase64: btoa(metin),
                      referenceText: metin,
                      language: dilMod==="hedef"?dil.mic:"tr-TR"
                    })
                  });
                  const data = await resp.json();
                  if(data.pronScore!==null){
                    const skor = Math.round(data.pronScore);
                    const mesaj = skor>=85?"✅ Mükemmel telaffuz! Skor: "+skor+"/100":
                      skor>=70?"⚠️ İyi ama gelişebilir. Skor: "+skor+"/100":
                      "❌ Tekrar dene. Skor: "+skor+"/100";
                    alert("Telaffuz Skoru: "+skor+"/100 "+mesaj);
                  }
                } catch(err) {
                  console.log("Pronunciation API:", err);
                }
              };
              r.start();
              alert("Söylemek istediğiniz cümleyi okuyun...");
            }} style={{width:"100%",padding:"6px",borderRadius:7,background:"rgba(0,105,92,0.2)",
              color:K.tL,border:"1px solid "+K.t2+"44",cursor:"pointer",fontSize:10,fontWeight:600,marginTop:4}}>
              🎯 Telaffuz Test
            </button>
          </div>
          </div>

          <button onClick={()=>{
            const sonMesaj = [...msgs].reverse().find(m=>m.r==="ai");
            const testMetni = sonMesaj ? sonMesaj.t.split(".")[0] : "Merhaba";
            setTelaffuzAcik(true);
            setTelaffuzSonuc(null);
            telaffuzTesti(testMetni);
          }} style={{padding:"9px",borderRadius:9,background:"rgba(249,168,37,0.12)",
            color:K.warn,border:"1px solid "+K.warn+"44",cursor:"pointer",fontSize:11,fontWeight:600}}>
            🎯 Telaffuzumu Test Et
          </button>
        </div>

        <div style={{flex:1,display:"flex",flexDirection:"column"}}>
          <div
            ref={mesajListeRef}
            style={{flex:1,overflowY:"auto",padding:16,display:"flex",flexDirection:"column",gap:12}}
          >
            {msgs.map((m,i)=>(
              <div key={m.id} style={{display:"flex",justifyContent:m.r==="user"?"flex-end":"flex-start",gap:8,alignItems:"flex-start"}}>
                {m.r==="ai"&&<Av h={hoca} dil={dil} sz={32}/>}
                <div style={{maxWidth:"92%"}}>
                  <div style={{fontSize:10,color:K.tx4,marginBottom:2,textAlign:m.r==="user"?"right":"left"}}>
                    {m.r==="user"?"Sen":"🤖 "+hoca.ad.split(" ")[0]}
                  </div>
                  <div style={{padding:"14px 18px",borderRadius:16,color:K.tx,fontSize:20,lineHeight:2.1,whiteSpace:"pre-wrap",
                    background:m.r==="user"?"linear-gradient(135deg,"+K.g2+","+K.t2+")":K.card,
                    borderBottomRightRadius:m.r==="user"?4:16,
                    borderBottomLeftRadius:m.r==="ai"?4:16,
                    border:m.r==="ai"?"1px solid "+K.bdr:"none"}}>
                    {arapcaGoster(m.t)}
                  </div>
                </div>
              </div>
            ))}
            {yukl&&(
              <div style={{display:"flex",gap:8,alignItems:"center"}}>
                <Av h={hoca} dil={dil} sz={32}/>
                <div style={{background:K.card,borderRadius:16,padding:"10px 16px",border:"1px solid "+K.bdr,display:"flex",gap:4,alignItems:"center"}}>
                  {[0,1,2].map(i=><div key={i} className="nk" style={{"--d":i*0.18+"s",width:7,height:7,borderRadius:"50%",background:K.gL}}/>)}
                </div>
              </div>
            )}
            <div ref={sonRef}/>
          </div>
          <div style={{padding:12,borderTop:"1px solid "+K.bdr,background:K.bg2}}>
            <div style={{display:"flex",gap:8,alignItems:"center"}}>
              <button onClick={mikToggle}
                style={{width:46,height:46,borderRadius:"50%",
                  background:konusmaRef.current?"rgba(198,40,40,0.25)":K.bg3,
                  border:"2px solid "+(konusmaRef.current?K.errL:K.g3),
                  cursor:"pointer",fontSize:19,flexShrink:0,
                  animation:mikr?"tt 0.5s infinite":"none",
                  boxShadow:konusmaRef.current?"0 0 20px "+K.errL+"55":"none"}}>
                {mikr?"🔴":konusmaRef.current?"🟢":"🎤"}
              </button>
              <input value={yazi} onChange={e=>{setYazi(e.target.value); sesliModRef.current=false; setSesliMod(false);}}
                onKeyDown={e=>e.key==="Enter"&&!e.shiftKey&&gonder(yazi)}
                placeholder={mikr?"Dinliyorum...":konusmaRef.current?"Konuşuyor veya yaz...":"Mesaj yaz veya 🎤 bas..."}
                style={{flex:1,background:K.bg3,border:"1px solid "+K.bdr,borderRadius:10,
                  padding:"12px 14px",color:K.tx,fontSize:20,outline:"none"}}/>
              <button onClick={()=>{sesliModRef.current=false; setSesliMod(false); gonder(yazi);}} disabled={yukl||!yazi.trim()}
                style={{padding:"12px 20px",borderRadius:10,fontWeight:700,fontSize:20,border:"none",flexShrink:0,
                  cursor:yukl||!yazi.trim()?"not-allowed":"pointer",
                  background:yukl||!yazi.trim()?K.bg3:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
                  color:yukl||!yazi.trim()?K.tx4:"#fff"}}>➤</button>
            </div>
            <div style={{textAlign:"center",color:K.tx4,fontSize:10,marginTop:5}}>
              🎤 Bas → telefon gibi konuş → tekrar bas kapat • ⌨️ Yaz Enter'a bas
            </div>
          </div>
        </div>
      </div>

      {hedefSec && (
        <div id="lo-hedef-modal" style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9999,padding:20}}>
          <div style={{background:K.card,borderRadius:18,padding:24,width:380,maxWidth:"100%",maxHeight:"80vh",overflowY:"auto",border:"1px solid "+K.bdr3}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:12}}>
              <div style={{color:K.tx,fontSize:18,fontWeight:700}}>🎯 Hangisini okuyacaksın?</div>
              <button onClick={()=>setHedefSec(null)} style={{background:"none",border:"none",color:K.tx4,fontSize:20,cursor:"pointer"}}>✕</button>
            </div>
            <div style={{color:K.tx3,fontSize:12,marginBottom:12}}>Hocanın son mesajından bir kelime seç, sonra sesli oku. Puan seçtiğin kelimeye göre verilir.</div>
            {hedefSec.map((h,i)=>(
              <button key={i} onClick={()=>{setHedefSec(null);setTelaffuzAcik(true);setTelaffuzSonuc(null);telaffuzKaydet(h.hedef);}}
                style={{display:"block",width:"100%",textAlign:"left",background:"rgba(255,255,255,0.08)",border:"1px solid "+K.bdr,borderRadius:10,padding:"10px 12px",marginBottom:8,color:K.tx,fontSize:17,cursor:"pointer"}}>
                {h.hedef}{h.anlam ? <span style={{color:K.tx3,fontSize:12}}>{"  —  " + h.anlam}</span> : null}
              </button>
            ))}
            <button onClick={()=>{setHedefSec(null);setTelaffuzAcik(true);setTelaffuzSonuc(null);telaffuzKaydet("");}}
              style={{display:"block",width:"100%",background:"transparent",border:"1px dashed "+K.bdr,borderRadius:10,padding:"10px 12px",color:K.tx2,fontSize:14,cursor:"pointer"}}>🎤 Serbest konuş (kendi kelimem)</button>
          </div>
        </div>
      )}
      {telaffuzAcik && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",
          alignItems:"center",justifyContent:"center",zIndex:9999,padding:20}}>
          <div style={{background:K.card,borderRadius:18,padding:24,width:380,border:"1px solid "+K.bdr3}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
              <div style={{color:K.tx,fontSize:18,fontWeight:700}}>🎯 Telaffuz Testi</div>
              <button onClick={()=>{setTelaffuzAcik(false);setTelaffuzSonuc(null);}}
                style={{background:"none",border:"none",color:K.tx4,fontSize:20,cursor:"pointer"}}>✕</button>
            </div>
            {!telaffuzSonuc ? (
              <div style={{textAlign:"center",padding:20}}>
                <div style={{fontSize:40,marginBottom:12}}>🎤</div>
                <div style={{color:K.tx2,fontSize:16}}>🎤 Dinleniyor... Lütfen cümleyi okuyun</div>
                <button onClick={telaffuzTestiniBitir}
                  style={{background:K.gL,border:"none",color:"#fff",borderRadius:8,padding:"10px 16px",cursor:"pointer",fontWeight:700,marginTop:12}}>
                  ✅ Bitir ve Gönder
                </button>
              </div>
            ) : telaffuzSonuc.info ? (
              <div style={{textAlign:"center",padding:20}}>
                <div style={{fontSize:40,marginBottom:12}}>🎤</div>
                <div style={{color:K.gL,fontSize:16,fontWeight:700}}>{telaffuzSonuc.info}</div>
                <button onClick={telaffuzTestiniBitir}
                  style={{background:K.gL,border:"none",color:"#fff",borderRadius:8,padding:"10px 16px",cursor:"pointer",fontWeight:700,marginTop:12}}>
                  ✅ Bitir ve Gönder
                </button>
              </div>
            ) : telaffuzSonuc.error ? (
              <>
                <div style={{color:K.errL,textAlign:"center",padding:20,fontSize:16}}>{telaffuzSonuc.error}</div>
                {telaffuzSonuc.kayitBilgi && <div style={{color:K.tx4,fontSize:11,textAlign:"center",padding:"0 20px 6px"}}>{telaffuzSonuc.kayitBilgi}{telaffuzSonuc.duyulan ? " | duyulan: " + Array.from(String(telaffuzSonuc.duyulan)).map(ch => ch.codePointAt(0).toString(16)).join(" ") : ""}</div>}
                {kisikSes(telaffuzSonuc.kayitBilgi) && <div style={{color:K.warn,fontSize:13,textAlign:"center",padding:"0 20px 8px"}}>🎤 Ses çok kısık algılandı. Mikrofona yaklaş ve Windows ses ayarlarında giriş düzeyini yükselt.</div>}
                {telaffuzSonuc.okunanMetin && (
                  <div style={{textAlign:"center",padding:"0 20px"}}>
                    <div style={{color:K.tx3,fontSize:13,marginBottom:8}}>Duyduğum: "{telaffuzSonuc.okunanMetin}"</div>
                    <button id="lo-dinle-btn" onClick={()=>sesliOku(telaffuzSonuc.okunanMetin, hoca.id, dil?.mic || "ar-SA", {engine:"azure", hiz:0.8})}
                      style={{background:"rgba(255,255,255,0.12)",border:"none",color:"#fff",borderRadius:8,padding:"8px 14px",cursor:"pointer",fontWeight:700}}>🔊 Doğru okunuşunu dinle</button>
                  </div>
                )}
                <div style={{textAlign:"center",padding:20}}>
                  <button onClick={()=>{setTelaffuzSonuc(null);telaffuzTesti("");}}
                    style={{background:K.gL,border:"none",color:"#fff",borderRadius:8,padding:"10px 16px",cursor:"pointer",fontWeight:700,margin:"10px 5px"}}>
                    🔄 Tekrar Dene
                  </button>
                  <button onClick={()=>{setTelaffuzAcik(false);setTelaffuzSonuc(null);}}
                    style={{background:"rgba(255,255,255,0.12)",border:"none",color:"#fff",borderRadius:8,padding:"10px 16px",cursor:"pointer",fontWeight:700,margin:"10px 5px"}}>
                    Daha Sonra
                  </button>
                </div>
              </>
            ) : (
              <div>
                <div style={{textAlign:"center",marginBottom:16}}>
                  <div style={{fontSize:36,fontWeight:900,color:
                    telaffuzSonuc.pronScore>=85?K.gL:telaffuzSonuc.pronScore>=70?K.warn:K.errL}}>
                    {Math.round(telaffuzSonuc.pronScore||0)}
                  </div>
                  <div style={{color:K.tx4,fontSize:11}}>Genel Telaffuz Skoru</div>
                </div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8,marginBottom:14}}>
                  <div style={{background:K.bg3,borderRadius:8,padding:10,textAlign:"center"}}>
                    <div style={{color:K.gL,fontWeight:700}}>{Math.round(telaffuzSonuc.accuracyScore||0)}</div>
                    <div style={{color:K.tx4,fontSize:10}}>Doğruluk</div>
                  </div>
                  <div style={{background:K.bg3,borderRadius:8,padding:10,textAlign:"center"}}>
                    <div style={{color:K.gL,fontWeight:700}}>{Math.round(telaffuzSonuc.fluencyScore||0)}</div>
                    <div style={{color:K.tx4,fontSize:10}}>Akıcılık</div>
                  </div>
                </div>
                {telaffuzSonuc.words && telaffuzSonuc.words.length>0 && (
                  <div style={{marginBottom:10}}>
                    {telaffuzSonuc.uyarilar && telaffuzSonuc.uyarilar.length>0 && (
                      <div style={{background:"rgba(249,168,37,0.12)",border:"1px solid "+K.warn+"44",borderRadius:8,padding:10,marginBottom:10}}>
                        <div style={{color:K.warn,fontSize:12,fontWeight:700,marginBottom:6}}>⚠️ Dikkat edilecekler</div>
                        {telaffuzSonuc.uyarilar.map((u,i)=>(
                          <div key={i} style={{color:K.tx2,fontSize:12,marginBottom:4}}><b>{u.word}</b> ({u.puan}): {u.ipucu} <button onClick={()=>sesliOku(u.word, hoca.id, dil?.mic || "ar-SA", {engine:"azure", hiz:0.8})} style={{marginLeft:8,background:"none",border:"none",cursor:"pointer",fontSize:14}}>🔊</button></div>
                        ))}
                      </div>
                    )}
                    {telaffuzSonuc.okunanMetin && (
                      <div id="lo-duyulan-v2" style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:8,background:"rgba(255,255,255,0.06)",borderRadius:8,padding:"8px 10px",marginBottom:10}}>
                        <div style={{color:K.tx2,fontSize:13}}>{telaffuzSonuc.hedefli ? "Okunacak" : "Duyduğum"}: <b>{telaffuzSonuc.okunanMetin}</b></div>
                        <button onClick={()=>sesliOku(telaffuzSonuc.okunanMetin, hoca.id, dil?.mic || "ar-SA", {engine:"azure", hiz:0.8})} style={{background:"none",border:"none",cursor:"pointer",fontSize:18}}>🔊</button>
                      </div>
                    )}
                    {telaffuzSonuc.kayitBilgi && <div style={{color:K.tx4,fontSize:11,marginBottom:8}}>{telaffuzSonuc.kayitBilgi}</div>}
                    {kisikSes(telaffuzSonuc.kayitBilgi) && <div style={{color:K.warn,fontSize:12,marginBottom:8}}>🎤 Ses çok kısık algılandı. Mikrofona yaklaş ve Windows ses ayarlarında giriş düzeyini yükselt.</div>}
                    <div style={{color:K.tx3,fontSize:11,marginBottom:6}}>Kelime Bazlı:</div>
                    <div style={{display:"flex",flexWrap:"wrap",gap:5}}>
                      {telaffuzSonuc.words.map((w,i)=>(
                        <span key={i} style={{padding:"3px 8px",borderRadius:6,fontSize:11,
                          background:w.accuracyScore>=80?"rgba(46,125,50,0.2)":"rgba(198,40,40,0.2)",
                          color:w.accuracyScore>=80?K.gL:K.errL}}>
                          {w.word} ({Math.round(w.accuracyScore||0)})

                        {w.word && (
                          <span
                            onClick={() => {
                              sesliOku(w.word, hoca.id, dil?.mic || "ar-SA", {engine:"azure", hiz:0.8});
                            }}
                            style={{marginLeft:4,cursor:"pointer",opacity:0.7}}
                            title="Dinle">
                            🔊
                          </span>
                        )}                        </span>
                      ))}
                    </div>
                  </div>
                )}
                <button onClick={()=>{setTelaffuzAcik(false);setTelaffuzSonuc(null);}}
                  style={{width:"100%",padding:10,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
                    color:"#fff",border:"none",borderRadius:9,cursor:"pointer",fontWeight:700,marginTop:8}}>
                  Tamam
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function AdminPanel({kapat, admCikis, setDers, kul}) {
  const [sekme, setSekme] = useState(()=>sessionStorage.getItem("admSekme")||"dash");
  useEffect(()=>{ sessionStorage.setItem("admSekme",sekme); },[sekme]);
  const [cfg, setCfg] = useState(getA());
  const [sunucuOde, setSunucuOde] = useState([]);
  const [bitisler, setBitisler] = useState({});
  const kalan = u => {
    const gunKaldi = t => { const g = Math.ceil((t-Date.now())/86400000); return g>0 ? g+" gün kaldı" : "süresi doldu"; };
    if(u.hediye) return "🎁 süresiz";
    if(bitisler[u.id]) return "Premium · "+gunKaldi(bitisler[u.id]);
    if(u.plan==="Deneme"){
      const h = String(u.trial_start||u.trialStart||"");
      const bas = h.includes("T") ? Date.parse(h) : parseInt(h,10);
      return bas ? "Deneme · "+gunKaldi(bas+5*86400000) : "Deneme";
    }
    return "Premium · süre kaydı yok";
  };
  const odemeCek = () => fetch("/api/odeme").then(r=>r.ok?r.json():null).then(d=>{
    if(!d) return;
    setSunucuOde(d.odemeler||[]);
    setBitisler(d.bitisler||{});
    if(d.ayar&&d.ayar.iban){ setA({...getA(),...d.ayar}); setCfg(s=>({...s,...d.ayar})); }
  }).catch(()=>{});
  useEffect(()=>{ odemeCek(); },[]);
  const [secilenKullanici, setSecilenKullanici] = useState(null);
  useEffect(()=>{
    if(secilenKullanici) dersleriEsitle(String(secilenKullanici.id)).then(()=>setCfg(x=>({...x}))).catch(()=>{});
  },[secilenKullanici?.id]);
  const [kulArama, setKulArama] = useState("");
  const [kayd, setKayd] = useState(false);
  const [hE,setHE]=useState(""); const [hT,setHT]=useState("7 Gün"); const [hOk,setHOk]=useState(false); const [hErr,setHErr]=useState(""); const [izleme,setIzleme]=useState(null);
  const [p1,setP1]=useState(""); const [p2,setP2]=useState(""); const [pMsg,setPMsg]=useState("");

  const kaydet = y => { setCfg(y); setA(y); setKayd(true); setTimeout(()=>setKayd(false),2000); };

  useEffect(()=>{
    dersleriEsitle("admin").then(()=>setCfg(x=>({...x}))).catch(()=>{});
  },[]);

  useEffect(()=>{
    fetch("/api/users").then(r=>r.json()).then(dbUsers=>{
      if(dbUsers&&dbUsers.length>0){
        const a=getA();
        const yeniA={...a,users:dbUsers};
        setA(yeniA);
        setCfg(yeniA);
      }
    }).catch(()=>{});
  },[]);

  const kullaniciListesi = cfg.users||[]; const ode = sunucuOde;
  const toplam=kullaniciListesi.length; const aktif=kullaniciListesi.filter(u=>u.durum==="Aktif").length;
  const deneme=kullaniciListesi.filter(u=>u.durum==="Deneme").length;
  const bekl=(ode).filter(o=>o.d==="bekle").length;
  const gelir=kullaniciListesi.reduce((t,u)=>{const n=parseInt((u.odeme||"0").replace(/[^0-9]/g,""));return t+(isNaN(n)?0:n);},0);

  const onayOde = async id => {
    const r = await fetch("/api/odeme",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"onayla",id})}).catch(()=>null);
    if(!r||!r.ok){ alert("Onaylanamadı, tekrar deneyin."); return; }
    await odemeCek();
    const liste = await fetch("/api/users").then(x=>x.ok?x.json():null).catch(()=>null);
    if(liste){ setA({...getA(),users:liste}); setCfg(s=>({...s,users:liste})); }
    alert("Üyelik açıldı.");
  };

  const yonet = async (veri) => {
    const r = await fetch("/api/odeme",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(veri)}).catch(()=>null);
    if(!r||!r.ok){ alert("İşlem yapılamadı, tekrar deneyin."); return false; }
    return true;
  };

  const hediye = async () => {
    if(!hE.includes("@")){setHErr("Geçerli e-posta");return;}
    const u=kullaniciListesi.find(x=>x.email===hE);
    if(!u){setHErr("Kullanıcı bulunamadı");return;}
    const yeniUsers2 = kullaniciListesi.map(x=>x.email.toLowerCase()===hE.toLowerCase()?{...x,plan:hT,durum:"Aktif",hediye:true}:x);
    kaydet({...cfg,users:yeniUsers2});
    const hKul = yeniUsers2.find(x=>x.email.toLowerCase()===hE.toLowerCase());
    if(!(await yonet({action:"hediye",email:hE,plan:hT}))) return;
    setHOk(true);
  };

  const sifreDegis = () => {
    if(p1.length<6){setPMsg("En az 6 karakter");return;}
    if(p1!==p2){setPMsg("Şifreler eşleşmiyor");return;}
    kaydet({...cfg,pw:p1}); setPMsg("✅ Güncellendi!"); setP1(""); setP2("");
  };

  const gI={width:"100%",padding:"10px 12px",background:K.bg3,border:"1px solid "+K.bdr,
    borderRadius:9,color:K.tx,fontSize:16,outline:"none",boxSizing:"border-box",marginBottom:11};
  const kd={background:K.card,borderRadius:12,padding:16,border:"1px solid "+K.bdr,marginBottom:14};
  const bG={padding:"10px 18px",borderRadius:9,cursor:"pointer",fontWeight:700,fontSize:16,
    border:"none",background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff"};

  const SEKMELER=[
    ["dash","📊","Dashboard"],["kul","👥","Kullanıcılar"],["ode","💳","Ödemeler"],
    ["ders","📡","Aktif Dersler"],["derslerim","📚","Derslerim"],["iht","⚠️","İhtar Geçmişi"],["hed","🎁","Hediye Ver"],["bil","🔔","Bildirimler"],["bildirimler","🆕","Yeni Üyeler"],["set","⚙️","Ayarlar"]
  ];

  return (
    <div style={{position:"fixed",inset:0,background:K.bg,zIndex:7000,display:"flex"}}>
      {izleme&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",zIndex:9999,display:"flex",alignItems:"center",justifyContent:"center"}}>
          <div style={{background:K.card,borderRadius:16,padding:24,width:"90%",maxWidth:600,maxHeight:"80vh",overflow:"hidden",display:"flex",flexDirection:"column",border:"1px solid "+K.bdr}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <div style={{color:K.tx,fontWeight:700,fontSize:19}}>💬 {izleme.kul.ad} - Tüm Mesajlar</div>
              <button onClick={()=>setIzleme(null)} style={{background:"none",border:"none",color:K.tx3,fontSize:22,cursor:"pointer"}}>✕</button>
            </div>
            <div style={{overflowY:"auto",flex:1,display:"flex",flexDirection:"column",gap:8}}>
              {izleme.msgs.map((m,i)=>(
                <div key={i} style={{padding:"8px 12px",borderRadius:10,background:m.r==="user"?"rgba(46,125,50,0.1)":K.bg3,
                  alignSelf:m.r==="user"?"flex-end":"flex-start",maxWidth:"85%"}}>
                  <div style={{fontSize:10,color:K.tx4,marginBottom:3}}>{m.r==="user"?"👤 "+izleme.kul.ad:"🤖 Hoca"}</div>
                  <div style={{color:K.tx,fontSize:18,whiteSpace:"pre-wrap"}}>{arapcaGoster(m.t)}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      <div style={{width:210,background:K.bg2,borderRight:"1px solid "+K.bdr,display:"flex",flexDirection:"column",padding:14,gap:3}}>
        <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:16,paddingBottom:14,
          borderBottom:"1px solid "+K.bdr,cursor:"pointer"}} onClick={kapat}>
          <div style={{width:34,height:34,borderRadius:9,
            background:"linear-gradient(135deg,"+K.g4+","+K.t3+")",
            display:"flex",alignItems:"center",justifyContent:"center",
            color:"#fff",fontWeight:900,fontSize:19}}>L</div>
          <span style={{fontWeight:900,color:K.tx,fontSize:20}}>Lisan <span style={{color:K.gL}}>Öğren</span></span>
        </div>
        {SEKMELER.map(([id,ic,lb])=>(
          <button key={id} onClick={()=>setSekme(id)}
            style={{display:"flex",alignItems:"center",gap:8,padding:"10px 12px",borderRadius:9,border:"none",
              background:sekme===id?"rgba(46,125,50,0.18)":"transparent",
              color:sekme===id?K.gL:K.tx4,cursor:"pointer",fontSize:12,textAlign:"left",
              fontWeight:sekme===id?700:400,borderLeft:sekme===id?"3px solid "+K.g3:"3px solid transparent"}}>
            {ic} {lb}
          </button>
        ))}
        <div style={{flex:1}}/>
        <button onClick={kapat} style={{padding:"10px 12px",borderRadius:9,border:"1px solid "+K.bdr,background:"transparent",color:K.tx4,cursor:"pointer",fontSize:12,marginBottom:6}}>
          ← Uygulamaya Dön
        </button>
        <button onClick={admCikis} style={{padding:"8px 12px",borderRadius:9,border:"1px solid "+K.err+"44",background:"rgba(198,40,40,0.08)",color:K.errL,cursor:"pointer",fontSize:11}}>
          🚪 Admin Çıkışı
        </button>
      </div>

      <div style={{flex:1,overflowY:"auto",padding:22}}>

        {sekme==="dash"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontSize:20,fontWeight:800,color:K.tx}}>Dashboard</div>
            {(cfg.bildirimler||[]).filter(b=>!b.okundu).length>0 && (
              <div style={{background:"rgba(198,40,40,0.15)",border:"1px solid "+K.err+"44",
                borderRadius:10,padding:"8px 14px",cursor:"pointer"}}
                onClick={()=>setSekme("bildirimler")}>
                <span style={{color:K.errL,fontWeight:700,fontSize:16}}>
                  🔔 {(cfg.bildirimler||[]).filter(b=>!b.okundu).length} yeni bildirim
                </span>
              </div>
            )}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:12,marginBottom:16}}>
            {[{l:"Toplam Kullanıcı",v:toplam,c:K.gL},{l:"Aktif Abonelik",v:aktif,c:K.tL},
              {l:"Deneme Süreci",v:deneme,c:K.warn},{l:"Bekleyen Ödeme",v:bekl,c:K.errL},
              {l:"Toplam Gelir",v:"₺"+gelir.toLocaleString(),c:K.warn},{l:"Toplam Hoca",v:72,c:K.gL}
            ].map(s=>(
              <div key={s.l} style={{...kd,marginBottom:0,padding:16}}>
                <div style={{fontSize:24,fontWeight:900,color:s.c,marginBottom:3}}>{s.v}</div>
                <div style={{color:K.tx4,fontSize:11}}>{s.l}</div>
              </div>
            ))}
          </div>
          {cfg.iban&&<div style={kd}><div style={{color:K.tx2,fontSize:12,marginBottom:8,fontWeight:600}}>IBAN</div>
            <div style={{color:K.tx3,fontSize:16}}>{cfg.acName}<br/><strong style={{color:K.gL,fontFamily:"monospace"}}>{cfg.iban}</strong><br/>{cfg.bank}</div></div>}
        </>}

        {sekme==="kul"&&<>
          <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
            <div style={{fontSize:20,fontWeight:800,color:K.tx}}>Kullanıcılar ({toplam})</div>
          </div>
          <input
            placeholder="Ad, email veya telefon ile ara..."
            value={kulArama||""}
            onChange={e=>setKulArama(e.target.value)}
            style={{width:"100%",padding:"10px 14px",background:K.bg3,border:"1px solid "+K.bdr,
              borderRadius:9,color:K.tx,fontSize:16,outline:"none",marginBottom:14,boxSizing:"border-box"}}
          />
            {kullaniciListesi.length===0?<div style={{...kd,color:K.tx4,textAlign:"center",padding:30}}>Henüz kayıtlı kullanıcı yok</div>:(
            <div style={{...kd,padding:0,overflow:"hidden"}}>
              <div style={{display:"grid",gridTemplateColumns:"2fr 1.5fr 1fr 1fr 0.8fr 0.6fr",padding:"9px 14px",
                background:K.bg3,fontSize:9,color:K.tx4,fontWeight:700}}>
                {["AD / E-POSTA","TEL / TC","PLAN","DURUM","GELİR","DERSLER"].map(h=><div key={h}>{h}</div>)}
              </div>
              {(kullaniciListesi||[]).filter(u=>{
                if(!kulArama) return true;
                const ara = kulArama.toLowerCase();
                return (u.ad||"").toLowerCase().includes(ara) ||
                       (u.email||"").toLowerCase().includes(ara) ||
                       (u.tel||"").toLowerCase().includes(ara);
              }).map(u=>(
                <div key={u.id} style={{display:"grid",gridTemplateColumns:"2fr 1.5fr 1fr 1fr 0.8fr 0.6fr",
                  padding:"11px 14px",borderTop:"1px solid "+K.bdr,alignItems:"center"}}>
                  <div>
                    <div style={{color:K.tx,fontSize:12,fontWeight:600}}>{u.ad}</div>
                    <div style={{color:K.tx4,fontSize:10}}>{u.email}</div>
                    <div style={{color:K.tx4,fontSize:10}}>{u.dogum||""} {u.sehir?("/ "+u.sehir):""}</div>
                    <div style={{color:K.tx4,fontSize:10}}>{u.tarih}</div>
                  </div>
                  <div><div style={{color:K.tx2,fontSize:11}}>{u.tel||"—"}</div>
                    </div>
                  <div style={{color:K.tx2,fontSize:11}}>{u.plan}{u.hediye&&<span style={{color:K.gL}}> 🎁</span>}</div>
                  <div style={{display:"inline-block",borderRadius:5,padding:"2px 7px",fontSize:10,fontWeight:600,
                    background:u.durum==="Aktif"?"rgba(46,125,50,0.18)":u.durum==="Deneme"?"rgba(249,168,37,0.15)":"rgba(198,40,40,0.15)",
                    color:u.durum==="Aktif"?K.gL:u.durum==="Deneme"?K.warn:K.errL}}>{u.durum}</div>
                  <div style={{color:K.tx2,fontSize:11,fontWeight:700}}>{kalan(u)}</div>
                  <div style={{color:K.warn,fontSize:12,fontWeight:700}}>{u.odeme}</div>
                  <div style={{display:"flex",gap:6,flexDirection:"column"}}>
                    <button onClick={()=>setSecilenKullanici(u)}
                      style={{padding:"5px 10px",borderRadius:6,background:K.bg3,color:K.tL,
                        border:"1px solid "+K.bdr2,cursor:"pointer",fontSize:11}}>📚 Gör</button>
                    <button onClick={()=>{
                      if(!window.confirm(u.ad+" adlı üyeyi silmek istediğinizden emin misiniz?")) return;
                      kaydet({...cfg, users:(cfg.users||[]).filter(x=>x.email!==u.email)});
                      fetch("/api/users?id="+u.id,{method:"DELETE"}).catch(()=>{});
                    }} style={{padding:"5px 10px",borderRadius:6,background:"rgba(198,40,40,0.1)",color:K.errL,
                      border:"1px solid "+K.err+"33",cursor:"pointer",fontSize:11}}>🗑 Sil</button>
                    <button onClick={()=>{
                      const engel={...u,durum:"Engellendi"};
                      kaydet({...cfg,users:(cfg.users||[]).map(x=>x.email===u.email?engel:x)});
                      fetch("/api/users",{method:"PUT",headers:{"Content-Type":"application/json"},body:JSON.stringify({id:u.id,durum:"Engellendi"})}).catch(()=>{});
                    }} style={{padding:"5px 10px",borderRadius:6,background:"rgba(249,168,37,0.1)",color:K.warn,
                      border:"1px solid "+K.warn+"33",cursor:"pointer",fontSize:11}}>🚫 Engelle</button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {secilenKullanici && (
            <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.85)",display:"flex",
              alignItems:"center",justifyContent:"center",zIndex:9999,padding:20}}>
              <div style={{background:K.card,borderRadius:18,padding:24,width:600,maxHeight:"80vh",
                overflowY:"auto",border:"1px solid "+K.bdr3}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
                  <div>
                    <div style={{color:K.tx,fontSize:20,fontWeight:700}}>{secilenKullanici.ad}</div>
                    <div style={{color:K.tx4,fontSize:12}}>{secilenKullanici.email}</div>
                  </div>
                  <button onClick={()=>setSecilenKullanici(null)}
                    style={{background:"none",border:"none",color:K.tx4,fontSize:20,cursor:"pointer"}}>✕</button>
                </div>
                <div style={{color:K.tx,fontWeight:700,fontSize:20,marginBottom:12}}>📚 Ders Geçmişi</div>
                {DILLER.map(d => {
                  const dersler = getDG(secilenKullanici.id, d.id);
                  if(dersler.length===0) return null;
                  return (
                    <div key={d.id} style={{background:K.bg3,borderRadius:10,padding:12,marginBottom:8}}>
                      <div style={{color:K.tx,fontWeight:600,fontSize:16,marginBottom:6}}>
                        {d.bayrak} {d.ad} — {getSV(secilenKullanici.id, d.id)} seviye
                      </div>
                      {dersler.slice(-3).map(dr => (
                        <div key={dr.id} style={{color:K.tx3,fontSize:11,padding:"4px 0"}}>
                          {dr.tarih} • {dr.hoca} • {dr.kategori} • {dr.sure}dk
                        </div>
                      ))}
                    </div>
                  );
                })}
                {DILLER.every(d => getDG(secilenKullanici.id, d.id).length === 0) && (
                  <div style={{color:K.tx4,textAlign:"center",padding:20}}>Bu kullanıcının henüz ders geçmişi yok.</div>
                )}
              </div>
            </div>
          )}
        </>}

        {sekme==="ode"&&<>
          <div style={{fontSize:20,fontWeight:800,color:K.tx,marginBottom:16}}>Ödemeler</div>
          {!cfg.iban&&<div style={{background:"rgba(249,168,37,0.1)",border:"1px solid "+K.warn+"44",
            borderRadius:10,padding:14,marginBottom:14}}>
            <div style={{color:K.warn,fontWeight:700}}>⚠️ IBAN girilmemiş — Ayarlardan ekleyin</div></div>}
          <div style={{color:K.tx,fontWeight:700,marginBottom:12}}>Bekleyen ({bekl})</div>
          {ode.filter(o=>o.d==="bekle").length===0?
            <div style={{...kd,color:K.tx4,textAlign:"center"}}>Bekleyen ödeme yok</div>:
            ode.filter(o=>o.d==="bekle").map(o=>(
              <div key={o.id} style={{...kd,display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                <div><div style={{color:K.tx,fontWeight:700}}>{o.ad}</div>
                  <div style={{color:K.tx4,fontSize:11}}>{o.email+" • "+o.plan+" • "+o.tarih}</div></div>
                <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
                  <div style={{color:K.warn,fontWeight:700}}>₺{o.tutar}</div>
                  {o.dekont && (
                    <img src={o.dekont} style={{width:60,height:40,objectFit:"cover",borderRadius:5,cursor:"pointer",border:"1px solid "+K.bdr}}
                      onClick={()=>{const k=document.createElement("div");k.style.cssText="position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.95);overflow:auto;padding:16px;text-align:center;cursor:zoom-out";const r=document.createElement("img");r.src=o.dekont;r.style.cssText="max-width:100%;height:auto";const t=document.createElement("div");t.textContent="Kapatmak için dokunun";t.style.cssText="color:#fff;padding:12px";k.append(t,r);k.onclick=()=>k.remove();document.body.appendChild(k);}} title="Dekonta tıkla büyüt"/>
                  )}
                  {!o.dekont && <span style={{color:K.tx4,fontSize:10}}>Dekont yok</span>}
                  <button onClick={()=>onayOde(o.id)} style={bG}>✓ Onayla</button>
                  <button onClick={async()=>{
                    if(!window.confirm("Bu ödeme bildirimi reddedilsin mi? Üyeye bildirilecek.")) return;
                    const r = await fetch("/api/odeme",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"reddet",id:o.id})}).catch(()=>null);
                    if(!r||!r.ok){ alert("Reddedilemedi, tekrar deneyin."); return; }
                    await odemeCek(); alert("Reddedildi.");
                  }} style={{...bG,background:"#c62828"}}>✕ Reddet</button>
                </div>
              </div>
            ))}
        </>}

        {sekme==="ders"&&<Izle users={kullaniciListesi} />}

        {sekme==="derslerim"&&<>
          <div style={{fontSize:20,fontWeight:800,color:K.tx,marginBottom:16}}>📚 Derslerim</div>
          <div style={{color:K.tx4,fontSize:12,marginBottom:16}}>Admin olarak kendi ders geçmişiniz</div>
          {DILLER.map(d => {
            const admId = "admin";
            const dersler = getDG(admId, d.id);
            if (dersler.length === 0) return null;
            return (
              <div key={d.id} style={{...kd}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                  <span style={{fontSize:20}}>{d.bayrak}</span>
                  <span style={{color:K.tx,fontWeight:700}}>{d.ad}</span>
                  <span style={{color:K.gL,fontWeight:700,marginLeft:"auto"}}>{getSV(admId,d.id)}</span>
                </div>
                {[...dersler].reverse().slice(0,5).map(dr=>(
                  <div key={dr.id} style={{background:K.bg3,borderRadius:8,padding:"8px 12px",marginBottom:6,
                    display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                    <div>
                      <div style={{color:K.tx,fontSize:12}}>{dr.tarih} — {dr.hoca}</div>
                      <div style={{color:K.tx4,fontSize:11}}>{dr.kategori} • {dr.sure}dk • {dr.seviye}</div>
                    </div>
                    <div style={{display:"flex",gap:4}}>
                      <button onClick={()=>{
                        const h=(HOCALAR[d.id]||[]).find(x=>x.id===dr.hocaId)||(HOCALAR[d.id]||[])[0];
                        if(h){ kapat(); sessionStorage.setItem("dersDonusSayfasi", "diller");
                        setTimeout(()=>setDers({dil:d.id,hoca:h,kul:kul||{id:"admin",ad:"Admin",plan:"Sinirstiz",durum:"Aktif",trialStart:0}}),100); }
                      }} style={{padding:"5px 10px",borderRadius:6,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",cursor:"pointer",fontSize:11,fontWeight:600}}>
                        Devam Et
                      </button>
                      <button onClick={()=>{
                        if(!window.confirm("Bu ders silinsin mi?"))return;
                        setDG("admin",d.id,getDG("admin",d.id).filter(x=>x.id!==dr.id));
                        fetch("/api/dersler?id="+dr.id,{method:"DELETE"}).catch(()=>{});
                        setCfg({...cfg});
                      }} style={{padding:"5px 8px",borderRadius:6,background:"rgba(198,40,40,0.1)",color:"#ef5350",border:"none",cursor:"pointer",fontSize:11}}>🗑</button>
                    </div>
                  </div>
                ))}
              </div>
            );
          }).filter(Boolean)}
          {DILLER.every(d=>getDG("admin",d.id).length===0) && (
            <div style={{...kd,color:K.tx4,textAlign:"center",padding:30}}>Henüz ders geçmişi yok</div>
          )}
        </>}

        {sekme==="iht"&&<>
          <div style={{fontSize:20,fontWeight:800,color:K.tx,marginBottom:8}}>⚠️ İhtar Geçmişi</div>
          <div style={{color:K.tx4,fontSize:12,marginBottom:16}}>Uygunsuz içerik gönderen kullanıcılar otomatik kaydedilir.</div>
          {(cfg.ihtarlar||[]).length===0?
            <div style={{...kd,color:K.tx4,textAlign:"center",padding:30}}>İhtar kaydı yok ✓</div>:
            [...(cfg.ihtarlar||[])].reverse().map(ih=>(
              <div key={ih.id} style={{...kd,border:"1px solid "+K.err+"44"}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:8}}>
                  <div><div style={{color:K.tx,fontWeight:700}}>{ih.kulAd}</div>
                    <div style={{color:K.tx4,fontSize:11}}>{ih.email+" • "+ih.tarih}</div></div>
                  <div style={{background:"rgba(198,40,40,0.15)",color:K.errL,borderRadius:6,
                    padding:"2px 10px",fontSize:11,fontWeight:700}}>⚠️ UYARI</div>
                </div>
                <div style={{background:K.bg3,borderRadius:8,padding:10,color:K.tx3,fontSize:12,fontStyle:"italic"}}>
                  "{ih.mesaj}"
                </div>
                <div style={{display:"flex",gap:8,marginTop:10}}>
                  <button onClick={async()=>{
                        if(!(await yonet({action:"askiya",email:ih.email}))) return;
                    const a=getA();
                    setA({...a,users:(a.users||[]).map(x=>x.email===ih.email?{...x,durum:"Askıya Alındı"}:x)});
                    alert(ih.kulAd+" üyeliği askıya alındı.");
                    setCfg(getA());
                  }} style={{padding:"6px 14px",borderRadius:7,background:"rgba(198,40,40,0.15)",
                    color:K.errL,border:"1px solid "+K.err+"44",cursor:"pointer",fontSize:12,fontWeight:600}}>
                    Üyeliği Askıya Al
                  </button>
                  <button onClick={()=>{
                    const a=getA();
                    setA({...a,ihtarlar:(a.ihtarlar||[]).filter(x=>x.id!==ih.id)});
                    setCfg(getA());
                  }} style={{padding:"6px 14px",borderRadius:7,background:K.bg3,
                    color:K.tx4,border:"1px solid "+K.bdr,cursor:"pointer",fontSize:12}}>
                    Kaydı Sil
                  </button>
                </div>
              </div>
            ))}
        </>}

        {sekme==="hed"&&<>
          <div style={{fontSize:20,fontWeight:800,color:K.tx,marginBottom:16}}>Hediye Ver</div>
          <div style={{...kd,maxWidth:440}}>
            {hOk?(
              <div style={{textAlign:"center",padding:16}}>
                <div style={{fontSize:50,marginBottom:12}}>🎁</div>
                <div style={{color:K.tx,fontSize:20,fontWeight:700,marginBottom:6}}>Gönderildi!</div>
                <button onClick={()=>{setHOk(false);setHE("");}} style={bG}>✅ Değerlendirmeyi Kapat</button>
              </div>
            ):(
              <>
                <div style={{color:K.tx4,fontSize:11,marginBottom:4}}>Kullanıcı E-postası</div>
                <input value={hE} onChange={e=>{setHE(e.target.value);setHErr("");}} 
                  onKeyDown={e=>e.key==="Enter"&&hediye()}
                  placeholder="ornek@mail.com" style={gI}/>
                {hErr&&<div style={{color:K.errL,fontSize:11,marginBottom:8}}>{hErr}</div>}
                <div style={{color:K.tx4,fontSize:11,marginBottom:8}}>Hediye Türü</div>
                {["7 Gün","1 Ay","3 Ay","6 Ay","Yıllık","Sınırsız"].map(g=>(
                  <div key={g} onClick={()=>setHT(g)}
                    style={{padding:"10px 14px",borderRadius:9,
                      background:hT===g?"rgba(46,125,50,0.2)":K.bg3,
                      border:"1px solid "+(hT===g?K.g3:K.bdr),
                      color:hT===g?K.gL:K.tx2,cursor:"pointer",marginBottom:7,fontSize:12}}>
                    🎁 {g} Ücretsiz
                  </div>
                ))}
                <button onClick={hediye} style={{...bG,width:"100%",padding:"12px",marginTop:4}}>Hediye Gönder</button>
              </>
            )}
          </div>
        </>}

        {sekme==="bildirimler"&&<>
          <div style={{fontSize:20,fontWeight:800,color:K.tx,marginBottom:8}}>🆕 Bildirimler</div>
          {(cfg.bildirimler||[]).length===0
            ?<div style={{...kd,color:K.tx4,textAlign:"center",padding:30}}>Bildirim yok</div>
            :[...(cfg.bildirimler||[])].reverse().map(b=>(
              <div key={b.id} style={{...kd,border:"1px solid "+(b.okundu?K.bdr:K.g3),background:b.okundu?K.card:"rgba(46,125,50,0.06)"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div>
                    <div style={{color:K.tx,fontSize:16,fontWeight:b.okundu?400:700}}>{b.mesaj}</div>
                    <div style={{color:K.tx4,fontSize:11,marginTop:4}}>{b.tarih}</div>
                  </div>
                  {!b.okundu&&<button onClick={()=>kaydet({...cfg,bildirimler:(cfg.bildirimler||[]).map(x=>x.id===b.id?{...x,okundu:true}:x)})}
                    style={{padding:"4px 10px",borderRadius:6,background:K.bg3,color:K.tx4,border:"1px solid "+K.bdr,cursor:"pointer",fontSize:10,flexShrink:0,marginLeft:8}}>
                    Okundu</button>}
                </div>
              </div>
            ))}
        </>}

        {sekme==="bil"&&<>
          <div style={{fontSize:20,fontWeight:800,color:K.tx,marginBottom:16}}>🔔 Bildirimler</div>
          <div style={{background:K.card,borderRadius:12,padding:16,border:"1px solid "+K.bdr,marginBottom:16}}>
            <div style={{color:K.tx,fontWeight:700,marginBottom:10}}>📢 Manuel Bildirim Gönder</div>
            <select id="bilKul" style={{width:"100%",padding:9,background:K.bg3,border:"1px solid "+K.bdr,borderRadius:8,color:K.tx,marginBottom:8}}>
              <option value="">Tüm Kullanıcılar</option>
              {kullaniciListesi.map(u=><option key={u.id} value={u.email}>{u.ad} ({u.email})</option>)}
            </select>
            <textarea id="bilMesaj" placeholder="Mesajınızı yazın..." rows={3}
              style={{width:"100%",padding:9,background:K.bg3,border:"1px solid "+K.bdr,borderRadius:8,color:K.tx,resize:"none",boxSizing:"border-box",marginBottom:8}}/>
            <button onClick={async()=>{
              const hedef=document.getElementById("bilKul").value;
              const mesaj=document.getElementById("bilMesaj").value;
              if(!mesaj.trim()){alert("Mesaj yazın!");return;}
              const a=getA();
              const yeniBil={id:Date.now(),tip:"manuel",mesaj,tarih:new Date().toLocaleString("tr-TR"),okundu:false};
              if(!(await yonet({action:"duyuru",metin:mesaj}))) return;
              kaydet({...cfg,bildirimler:[...(cfg.bildirimler||[]),yeniBil]});
              alert("✅ Bildirim gönderildi!");
              document.getElementById("bilMesaj").value="";
            }} style={{width:"100%",padding:10,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:700}}>
              Gönder
            </button>
          </div>
          <div style={{color:K.tx,fontWeight:700,marginBottom:10}}>⚠️ Deneme Süreci Bitenler</div>
          {kullaniciListesi.filter(u=>{
            if(u.durum!=="Deneme") return false;
            const ts=parseInt(u.trialStart||u.trial_start||0);
            const gun=(Date.now()-ts)/86400000;
            return gun>=4;
          }).map(u=>(
            <div key={u.id} style={{...kd,display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:8}}>
              <div>
                <div style={{color:K.tx,fontWeight:700}}>{u.ad}</div>
                <div style={{color:K.warn,fontSize:12}}>Deneme süresi bitiyor!</div>
              </div>
              <button onClick={async()=>{
                const a=getA();
                const bil={id:Date.now(),tip:"tesvikTrial",mesaj:u.ad+" - Deneme süreniz bitiyor! Premium üyeliğe geçin.",tarih:new Date().toLocaleString("tr-TR"),okundu:false};
                if(!(await yonet({action:"duyuru",email:u.email,metin:"Deneme süreniz bitiyor. Planlara göz atın."}))) return;
                          kaydet({...cfg,bildirimler:[...(cfg.bildirimler||[]),bil]});
                alert("Teşvik bildirimi gönderildi: "+u.ad);
              }} style={{padding:"6px 12px",borderRadius:8,background:"rgba(249,168,37,0.1)",color:K.warn,border:"1px solid "+K.warn+"33",cursor:"pointer",fontSize:12,fontWeight:700}}>
                📢 Teşvik Gönder
              </button>
            </div>
          ))}
          <div style={{fontSize:20,fontWeight:800,color:K.tx,marginBottom:16}}>Bildirim Gönder</div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            {[{t:"Premium Teşvik",m:"5 günlük deneme süreniz bitiyor. Planlara göz atın."},
              {t:"Özel İndirim",m:"Bu hafta yıllık plana indirim!"},
              {t:"Yeni Hoca",m:"Yeni hocalarımız katıldı!"},
              {t:"Ders Hatırlatma",m:"Bugün henüz ders yapmadınız. Hocanız sizi bekliyor."}].map(n=>(
              <div key={n.t} style={{...kd,marginBottom:0}}>
                <div style={{color:K.tx,fontWeight:700,marginBottom:6,fontSize:16}}>{n.t}</div>
                <div style={{color:K.tx4,fontSize:11,lineHeight:1.6,marginBottom:10}}>{n.m}</div>
                <button onClick={async ()=>{
                  if(!(await yonet({action:"duyuru",metin:n.m}))) return;
                  // Bildirim kaydına ekle
                  const bl = {id:Date.now(),tip:"bildirim",okundu:true,
                    mesaj:"📢 '"+n.t+"' bildirimi tüm üyelere gönderildi.",
                    tarih:new Date().toLocaleString("tr-TR")};
                  kaydet({...cfg, bildirimler:[...(cfg.bildirimler||[]),bl]});
                  alert("✅ Bildirim tüm üyelerin ekranına gönderildi.");
                }}
                  style={{width:"100%",padding:"7px",borderRadius:7,background:"rgba(46,125,50,0.12)",
                    color:K.gL,border:"1px solid "+K.g2+"44",cursor:"pointer",fontSize:11}}>
                  Tüm Kullanıcılara Gönder
                </button>
              </div>
            ))}
          </div>
        </>}

        {sekme==="set"&&<>
          <div style={{fontSize:20,fontWeight:800,color:K.tx,marginBottom:16}}>Ayarlar</div>
          <div style={kd}>
            <div style={{color:K.tx,fontWeight:700,marginBottom:14,fontSize:17}}>👤 Hesap</div>
            <div style={{color:K.tx4,fontSize:11,marginBottom:4}}>Yönetici E-postası</div>
            <input value={cfg.email||""} onChange={e=>setCfg(s=>({...s,email:e.target.value}))} placeholder="admin@lisanogre.com" style={gI}/>
            <div style={{color:K.tx4,fontSize:11,marginBottom:4}}>İletişim E-postası</div>
            <input value={cfg.contactEmail||""} onChange={e=>setCfg(s=>({...s,contactEmail:e.target.value}))} placeholder="iletisim@lisanogre.com" style={gI}/>
          </div>
          <div style={kd}>
            <div style={{color:K.tx,fontWeight:700,marginBottom:14,fontSize:17}}>💳 IBAN</div>
            <div style={{color:K.tx4,fontSize:11,marginBottom:4}}>Hesap Sahibi</div>
            <input value={cfg.acName||""} onChange={e=>setCfg(s=>({...s,acName:e.target.value}))} placeholder="Ad Soyad" style={gI}/>
            <div style={{color:K.tx4,fontSize:11,marginBottom:4}}>IBAN</div>
            <input value={cfg.iban||""} onChange={e=>setCfg(s=>({...s,iban:e.target.value}))} placeholder="TR00 0000..." style={gI}/>
            <div style={{color:K.tx4,fontSize:11,marginBottom:4}}>Banka</div>
            <input value={cfg.bank||""} onChange={e=>setCfg(s=>({...s,bank:e.target.value}))} placeholder="Ziraat Bankası" style={gI}/>
          </div>
          <div style={kd}>
            <div style={{color:K.tx,fontWeight:700,marginBottom:6,fontSize:17}}>🔐 Şifre Değiştir</div>
            <input type="password" value={p1} onChange={e=>setP1(e.target.value)} placeholder="Yeni şifre" style={gI}/>
            <input type="password" value={p2} onChange={e=>setP2(e.target.value)} placeholder="Tekrar girin" style={gI}/>
            {pMsg&&<div style={{color:pMsg.startsWith("✅")?K.gL:K.errL,fontSize:12,marginBottom:10}}>{pMsg}</div>}
            <button onClick={sifreDegis} style={{padding:"9px 18px",background:"rgba(46,125,50,0.15)",
              color:K.gL,border:"1px solid "+K.g2+"55",borderRadius:9,cursor:"pointer",fontWeight:700,fontSize:12}}>
              Şifreyi Güncelle
            </button>
          </div>
          <div style={{display:"flex",alignItems:"center",gap:14}}>
            <button onClick={async()=>{
              kaydet(cfg);
              const r = await fetch("/api/odeme",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"ayar",iban:cfg.iban||"",acName:cfg.acName||"",bank:cfg.bank||""})}).catch(()=>null);
              if(!r||!r.ok){ alert("IBAN sunucuya kaydedilemedi!"); return; }
              const d = await fetch("/api/odeme").then(x=>x.json()).catch(()=>null);
              alert(d&&d.ayar ? "Sunucuda kayıtlı: "+d.ayar.bank+" "+d.ayar.iban : "Sunucudan okunamadı!");
            }} style={{...bG,padding:"13px 28px",fontSize:20}}>💾 Kaydet</button>
            {kayd&&<div style={{color:K.gL,fontSize:16,fontWeight:600}}>✅ Kaydedildi!</div>}
          </div>
        </>}

      </div>
    </div>
  );
}

export default function App() {
  const [kul, setKul] = useState(()=>DB.g("kul"));
  const [sbDersler, setSbDersler] = useState({});

  useEffect(()=>{
    // Supabase'den ders geçmişini yükle
    if(kul?.id){
      dersleriEsitle(String(kul.id)).then(g=>{ if(g) setSbDersler(g); }).catch(()=>{});
    }
  },[kul?.id]);

  useEffect(()=>{
    window.addEventListener("beforeinstallprompt", e=>{
      e.preventDefault();
      setPwaPrompt(e);
    });
    // Vercel toolbar kaldır
    const removeVercel = () => {
      const els = document.querySelectorAll('[id*="vercel"],[class*="vercel"],vercel-live-feedback,#__vcsp');
      els.forEach(el=>el.remove());
    };
    removeVercel();
    setTimeout(removeVercel, 1000);
    setTimeout(removeVercel, 3000);
  },[]);
  const [adGir, setAdGir] = useState(()=>DB.g("adGir")===true);

  useEffect(()=>{
    const p=DB.g("pendingDers");
    if(p&&kul){
      DB.d("pendingDers");
      try{
        const {dil:dilId,hocaId}=JSON.parse(p);
        const h=(HOCALAR[dilId]||[]).find(x=>x.id===hocaId)||(HOCALAR[dilId]||[])[0];
        if(h) {
          sessionStorage.setItem("dersDonusSayfasi", "profil");
          setDers({dil:dilId,hoca:h,kul:kul,donusSayfasi:"profil"});
        }
      }catch(e){}
    }
  },[kul]);
  const [adAcik, setAdAcik] = useState(()=>sessionStorage.getItem("admAcik")==="1");
  useEffect(()=>{ sessionStorage.setItem("admAcik",adAcik?"1":"0"); },[adAcik]);
  const [sayfa, setSayfa] = useState(()=>sessionStorage.getItem("sp")||"ana");
  useEffect(()=>{ sessionStorage.setItem("sp",sayfa); },[sayfa]);
  const [duyuru, setDuyuru] = useState(null);
  const [, setTazele] = useState(0);
  useEffect(()=>{
    const f = ()=>{ if(document.hidden) return; const u = DB.g("kul"); if(u?.id) dersleriEsitle(String(u.id)).then(()=>setTazele(n=>n+1)).catch(()=>{}); };
    document.addEventListener("visibilitychange", f);
    return ()=>document.removeEventListener("visibilitychange", f);
  },[]);
  const [dilSec, setDilSec] = useState(()=>DILLER.find(d=>d.id===sessionStorage.getItem("dilSecId"))||null);
  useEffect(()=>{ if(dilSec) sessionStorage.setItem("dilSecId",dilSec.id); else sessionStorage.removeItem("dilSecId"); },[dilSec]);
  const [cocuk, setCocuk] = useState(false);
  const [ders, setDers] = useState(()=>{
    try{const d=(window.location.search.includes("reset") ? null : sessionStorage.getItem("ders"));return d?JSON.parse(d):null;}catch{return null;}
  });
  useEffect(()=>{
    if(ders) sessionStorage.setItem("ders",JSON.stringify(ders));
    else sessionStorage.removeItem("ders");
  },[ders]);
  const [authAcik, setAuthAcik] = useState(false);
  const [authMod, setAuthMod] = useState("giris");
  const [adModal, setAdModal] = useState(false);
  const [adSifre, setAdSifre] = useState("");
  const [adHata, setAdHata] = useState("");
  const [adUnuttu, setAdUnuttu] = useState(false);
  const [odePlan, setOdePlan] = useState(null);
  const [ayar, setAyar] = useState(null);
  const [sureUyari, setSureUyari] = useState(false);
  useEffect(()=>{
    if(!odePlan) return;
    fetch("/api/odeme").then(r=>r.ok?r.json():null).then(d=>{
      setAyar(d&&d.ayar||null);
    }).catch(()=>{});
  },[odePlan]);
  const [pwaPrompt, setPwaPrompt] = useState(null);
  const [users, setUsers] = useState([]);

  // Şifre sıfırlama bağlantısı kontrolü
  const [resetDurum, setResetDurum] = useState(null);
  useEffect(()=>{
    const jeton = new URLSearchParams(window.location.search).get("reset");
    if(!jeton) return;
    fetch("/api/reset-password",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"verify",token:jeton})})
      .then(r=>r.json()).then(d=>{
        if(d && d.ok) setResetDurum({jeton:jeton, email:d.email, hata:""});
        else setResetDurum({jeton:"", email:"", hata:(d && d.error) || "Bağlantı geçersiz veya süresi dolmuş."});
      }).catch(()=>setResetDurum({jeton:"", email:"", hata:"Bağlantı kurulamadı. Lütfen tekrar deneyin."}));
  },[]);

const kulGiris = u => {
    // Supabase'den güncel veriyi çek
    fetch("/api/users?email="+encodeURIComponent(u.email)).then(r=>r.json()).then(dbU=>{
      const guncel = (dbU && dbU.id) ? dbU : u;
      setKul(guncel); DB.s("kul",guncel);
    }).catch(()=>{ setKul(u); DB.s("kul",u); });
    
  };
  const kulCikis = () => {
    localStorage.removeItem("la_token");
    setKul(null);
    DB.d("kul");
    setDilSec(null);
    sessionStorage.setItem("sp", "diller");
    window.history.pushState({ sayfa: "diller" }, "", "");
    setSayfa("diller");
  };
  const admKapat = () => { setAdAcik(false); };
  const admCikis = () => { setAdAcik(false); setAdGir(false); DB.d("adGir"); };
  const admGiris = async () => {
    try {
      const rr = await fetch("/api/auth", {method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify({action:"admin", password:adSifre})});
      const j = await rr.json();
      if(j && j.ok){
        localStorage.setItem("la_admtoken", j.token);
        setAdGir(true); DB.s("adGir",true);
        setAdAcik(true); setAdModal(false);
        setAdSifre(""); setAdHata(""); setAdUnuttu(false);
        return;
      }
      setAdHata((j && j.error) || "Yanlış şifre");
    } catch(err) { setAdHata("Bağlantı hatası"); }
  };

  const [bitis, setBitis] = useState(0);
  const [red, setRed] = useState(0);
  useEffect(()=>{
    setBitis(0); setRed(0);
    if(kul?.id) fetch("/api/odeme").then(r=>r.ok?r.json():null).then(d=>{ setBitis(d?.bitis||0); setDuyuru(d?.duyuru && localStorage.getItem("duyuru_gorulen")!==String(d.duyuru.id) ? d.duyuru : null); if(d?.red && localStorage.getItem("red_gorulen")!==String(d.red)) setRed(d.red); }).catch(()=>{});
  },[kul?.id]);
  const denemeBas = kul?.durum==="Deneme" ? (String(kul.trial_start||"").includes("T") ? new Date(kul.trial_start).getTime() : parseInt(kul.trial_start||kul.trialStart)||0) : 0;
  const kalanGun = denemeBas ? Math.ceil(5 - (Date.now()-denemeBas)/86400000) : 0;

  const dersGir = () => {
    if(adGir) return true;
    if(!kul) return false;
    if(kul.durum==="Engellendi" || kul.durum==="Askıya Alındı") return false;
    if(kul.hediye===true && kul.durum==="Aktif") return true;
    if(kul.durum==="Süresi Doldu" || (bitis && bitis<Date.now())) return false;
    if(kul.durum==="Aktif") return true;
    if(kul.hediye===true) return true;
    if(kul.plan && kul.plan!=="Deneme") return true;
    if(kul.durum==="Deneme") {
      const tsRaw = kul.trial_start || kul.trialStart || 0;
      const ts = typeof tsRaw === "string" && tsRaw.includes("T") ? new Date(tsRaw).getTime() : parseInt(tsRaw) || 0;
      if(!ts) return false;
      return (Date.now()-ts)/86400000 < 5;
    }
    return false;
  };

  const git = s => {
    sessionStorage.setItem("sp", s);
    setSayfa(s);
    setDilSec(null);
    window.history.pushState({ sayfa: s }, "", "");
  };
  useEffect(()=>{
    const onPop = ()=>{ setSayfa(sessionStorage.getItem("sp")||"ana"); };
    window.addEventListener("popstate",onPop);
    return ()=>window.removeEventListener("popstate",onPop);
  },[]);
  const adm = getA();

  useEffect(()=>{
    if(!ders || !kul || kul.durum!=="Deneme" || adGir) return;
    const bitir = m => { setDers(null); alert(m); git("fiyatlar"); };
    const kontrol = async () => {
      if(!dersGir()){ setSureUyari(true); bitir("Kullanım süreniz bitti."); return true; }
      const d = await fetch("/api/odeme",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({action:"sure"})}).then(r=>r.ok?r.json():null).catch(()=>null);
      if(d && d.saniye>=1200){ bitir("Bugünkü 20 dakikalık deneme süreniz doldu. Yarın devam edebilir ya da bir plan seçebilirsiniz."); return true; }
      return false;
    };
    kontrol();
    const t = setInterval(()=>{ if(!document.hidden) kontrol(); },15000);
    return ()=>clearInterval(t);
  },[ders, kul?.id, bitis]);

  if(adAcik) return <AdminPanel kapat={admKapat} admCikis={admCikis} setDers={setDers} kul={kul}/>;
  if(ders) return <DersEkrani dilId={ders.dil} hoca={ders.hoca} kul={ders.kul||kul} kapat={()=>{
    if (ders?.kul) {
      setKul(ders.kul);
      DB.s("kul", ders.kul);
    }
    setDers(null);
    sessionStorage.removeItem("ders");
    sessionStorage.removeItem("dilMod");
    sessionStorage.removeItem("dersDonusSayfasi");
    sessionStorage.setItem("sp", "profil");
    window.history.pushState({ sayfa: "profil" }, "", "");
    setSayfa("profil");
  }}/>;

  const bP={padding:"13px 28px",background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",borderRadius:12,cursor:"pointer",fontWeight:700,fontSize:15,boxShadow:"0 4px 20px "+K.g2+"55"};
  const bS={padding:"13px 28px",background:"transparent",color:K.tx2,border:"1px solid "+K.bdr,borderRadius:12,cursor:"pointer",fontWeight:600,fontSize:14};
  const gI2={width:"100%",padding:"11px 13px",background:K.bg3,border:"1px solid "+K.bdr,borderRadius:9,color:K.tx,fontSize:14,outline:"none",boxSizing:"border-box"};

  return (
    <div style={{minHeight:"100vh",background:"linear-gradient(170deg,"+K.bg+","+K.bg2+" 50%,"+K.bg+")",fontFamily:"'Segoe UI',system-ui,sans-serif",fontSize:"17px"}}>
      <style>{`@media(max-width:768px){*{font-size:110%!important;}}*{box-sizing:border-box}
        #__vcsp,.__vcsp,[data-vercel-toolbar],vercel-live-feedback,
        #vercel-live-feedback,.__vcFeedbackButton,#__vercel_speed_insights_widget,
        [data-vercel-speed-insights],[id*="vercel"],[class*="vercel"]{display:none!important;height:0!important;width:0!important;overflow:hidden!important;}`}</style>
      <style>{`*{box-sizing:border-box}
        #__vcsp,.__vcsp,[data-vercel-toolbar],vercel-live-feedback,
        #vercel-live-feedback,.__vcFeedbackButton,#__vercel_speed_insights_widget,
        [data-vercel-speed-insights],[id*="vercel"],[class*="vercel"]{display:none!important;height:0!important;width:0!important;overflow:hidden!important;}`}</style>
      <style>{`*{box-sizing:border-box}
        @keyframes y0{0%,100%{transform:translateY(0)}50%{transform:translateY(-10px)}}
        @keyframes y1{0%,100%{transform:translateY(-5px)}50%{transform:translateY(7px)}}
        @keyframes y2{0%,100%{transform:translateY(4px)}50%{transform:translateY(-8px)}}
        @keyframes gir{from{opacity:0;transform:translateY(20px)}to{opacity:1;transform:translateY(0)}}
      `}</style>

      {pwaPrompt&&(
        <div style={{background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",padding:"10px 22px",
          display:"flex",alignItems:"center",justifyContent:"space-between",gap:12}}>
          <span style={{color:"#fff",fontSize:14,fontWeight:600}}>📲 Lisan Öğren'i ana ekrana ekle — uygulama gibi kullan!</span>
          <div style={{display:"flex",gap:8}}>
            <button onClick={()=>{pwaPrompt.prompt();setPwaPrompt(null);}}
              style={{padding:"7px 16px",background:"#fff",color:K.g2,border:"none",borderRadius:8,cursor:"pointer",fontWeight:700,fontSize:13}}>
              Ekle
            </button>
            <button onClick={()=>setPwaPrompt(null)}
              style={{padding:"7px 12px",background:"transparent",color:"rgba(255,255,255,0.7)",border:"1px solid rgba(255,255,255,0.3)",borderRadius:8,cursor:"pointer",fontSize:13}}>✕</button>
          </div>
        </div>
      )}

      <nav style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"13px 22px",
        borderBottom:"1px solid "+K.bdr,background:"rgba(7,21,16,0.97)",
        position:"sticky",top:0,zIndex:100,backdropFilter:"blur(20px)"}}>
        <div style={{display:"flex",alignItems:"center",gap:8,cursor:"pointer"}} onClick={()=>git("ana")}>
          <div style={{width:36,height:36,borderRadius:10,
            background:"linear-gradient(135deg,"+K.g4+","+K.t3+")",
            display:"flex",alignItems:"center",justifyContent:"center",
            color:"#fff",fontWeight:900,fontSize:18,boxShadow:"0 2px 14px "+K.g2+"66"}}>L</div>
          <span style={{fontSize:20,fontWeight:900,color:K.tx}}>Lisan </span>
          <span style={{fontSize:20,fontWeight:900,color:K.gL}}>Öğren</span>
        </div>
        <div style={{display:"flex",gap:3}}>
          {[["ana","Ana Sayfa"],["diller","Diller"],["fiyatlar","Fiyatlar"],["iletisim","İletişim"]].map(([s,l])=>(
            <button key={s} onClick={()=>git(s)} style={{padding:"7px 13px",borderRadius:8,border:"none",
              cursor:"pointer",fontSize:13,fontWeight:sayfa===s?700:400,
              background:sayfa===s?"rgba(46,125,50,0.2)":"transparent",
              color:sayfa===s?K.gL:K.tx3}}>{l}</button>
          ))}
        </div>
        <div style={{display:"flex",gap:7,alignItems:"center"}}>
          {kul?(
            <>
              <div style={{background:"rgba(46,125,50,0.12)",borderRadius:8,padding:"6px 13px",
                fontSize:13,color:K.gL,fontWeight:600,border:"1px solid "+K.g2+"33",cursor:"pointer"}}
                onClick={()=>git("profil")}>
                👤 {kul.ad.split(" ")[0]}
                <span style={{color:kul.durum==="Aktif"?K.gL:K.warn,fontSize:10,marginLeft:5}}>{kul.durum}</span>
              </div>
              <button onClick={kulCikis} style={{padding:"6px 11px",borderRadius:8,border:"1px solid "+K.bdr,background:"transparent",color:K.tx4,cursor:"pointer",fontSize:12}}>Çıkış</button>
            </>
          ):(
            <>
              <button onClick={()=>{setAuthMod("giris");setAuthAcik(true);}}
                style={{padding:"7px 14px",borderRadius:8,border:"1px solid "+K.bdr,background:"transparent",color:K.tx2,cursor:"pointer",fontSize:13,fontWeight:600}}>Giriş Yap</button>
              <button onClick={()=>{setAuthMod("kayit");setAuthAcik(true);}}
                style={{padding:"7px 16px",borderRadius:8,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",cursor:"pointer",fontWeight:700,fontSize:13}}>Üye Ol</button>
            </>
          )}
          {adGir?(
            <div style={{background:"rgba(46,125,50,0.15)",borderRadius:8,padding:"6px 12px",
              fontSize:13,color:K.gL,fontWeight:700,border:"1px solid "+K.g2+"44",cursor:"pointer"}}
              onClick={()=>setAdAcik(true)}>🔧 Admin</div>
          ):(
            <button onClick={()=>{setAdModal(true);setAdHata("");setAdSifre("");setAdUnuttu(false);}}
              style={{padding:"6px 9px",borderRadius:8,border:"1px solid "+K.bdr,background:"transparent",color:K.tx4,cursor:"pointer",fontSize:10}}>⚙</button>
          )}
        </div>
      </nav>

      {sayfa==="ana"&&(
        <div style={{animation:"gir 0.5s ease"}}>
          <div style={{textAlign:"center",padding:"68px 22px 42px"}}>
            <div style={{display:"inline-flex",alignItems:"center",gap:7,background:"rgba(46,125,50,0.1)",
              border:"1px solid rgba(46,125,50,0.25)",borderRadius:20,padding:"5px 16px",
              fontSize:12,color:K.gL,marginBottom:22,fontWeight:600}}>
              <span style={{width:5,height:5,borderRadius:"50%",background:K.gL,display:"inline-block"}}/>
              5 Gün Ücretsiz • Yazılı & Sesli AI Hoca • 14 + 2 Dil
            </div>
            <h1 style={{fontSize:48,fontWeight:900,lineHeight:1.08,margin:"0 auto 18px",maxWidth:650,letterSpacing:-1.5,color:K.tx}}>
              AI Hocanla<br/>
              <span style={{background:"linear-gradient(90deg,"+K.gL+","+K.tL+")",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>
                14 + 2 Dil Öğren
              </span>
            </h1>
            <p style={{fontSize:15,color:K.tx3,maxWidth:440,margin:"0 auto 30px",lineHeight:1.8}}>
              Yaz veya mikrofona bas, AI hocanla birebir ders yap.<br/>Kameralı özellik yakında geliyor!
            </p>
            <div style={{display:"flex",gap:12,justifyContent:"center",flexWrap:"wrap"}}>
              <button style={bP} onClick={()=>{if(kul)git("diller");else{setAuthMod("kayit");setAuthAcik(true);}}}>Ücretsiz Başla →</button>
              <button style={bS} onClick={()=>git("fiyatlar")}>Fiyatlar</button>
            </div>
          </div>

          <div style={{display:"flex",justifyContent:"center",gap:18,padding:"0 22px 36px",flexWrap:"wrap",alignItems:"flex-end"}}>
            {[
              {ad:"Şeyh Ahmed",p:4.9,n:1240,c:false,uz:"Tecvid",dil:DILLER[0],a:0},
              {ad:"Sarah Mitchell",p:4.9,n:2800,c:false,uz:"English",dil:DILLER[3],a:1},
              {ad:"Tanaka Hiroshi",p:4.9,n:2200,c:false,uz:"日本語",dil:DILLER[8],a:2},
              {ad:"Kim Jisoo",p:4.9,n:1900,c:false,uz:"한국어",dil:DILLER[9],a:0},
              {ad:"Marie Dupont",p:4.9,n:2300,c:false,uz:"Français",dil:DILLER[5],a:1},
              {ad:"Prof. Klaus",p:4.9,n:1800,c:false,uz:"Deutsch",dil:DILLER[4],a:2},
            ].map((h,i)=>(
              <div key={i} style={{textAlign:"center",animation:"y"+h.a+" "+(2.8+i*0.25)+"s ease-in-out infinite",cursor:"pointer"}} onClick={()=>git("diller")}>
                <Av h={h} dil={h.dil} sz={72}/>
                <div style={{color:K.tx4,fontSize:10,marginTop:7}}>{h.dil.ad}</div>
              </div>
            ))}
          </div>

          <div style={{display:"flex",gap:12,padding:"0 22px 36px",justifyContent:"center",flexWrap:"wrap"}}>
            {[
              {t:"🎤 Telefon Modu",d:"Bas konuş, hocanla sesli diyalog"},
              {t:"✍️ Yazılı Ders",d:"İstediğin konuda pratik yap"},
              {t:"🌍 14 + 2 Dil",d:"Kuran dahil 14 + 2 dil, 72 hoca"},
              {t:"👶 Çocuk Modu",d:"Her dilde özel çocuk hocaları"},
            ].map(f=>(
              <div key={f.t} style={{background:K.card,borderRadius:14,padding:"18px 16px",width:190,border:"1px solid "+K.bdr,textAlign:"center"}}>
                <div style={{fontWeight:700,fontSize:14,marginBottom:6,color:K.tx}}>{f.t}</div>
                <div style={{color:K.tx4,fontSize:12,lineHeight:1.6}}>{f.d}</div>
              </div>
            ))}
          </div>

          <div style={{padding:"0 22px 58px",textAlign:"center"}}>
            <div style={{fontSize:14,fontWeight:700,color:K.tx4,marginBottom:16}}>14 + 2 Dil</div>
            <div style={{display:"flex",gap:8,flexWrap:"wrap",justifyContent:"center"}}>
              {DILLER.map(d=>(
                <button key={d.id} onClick={()=>{setDilSec(d);git("diller");}}
                  style={{background:K.card,border:"1px solid "+K.bdr,borderRadius:10,padding:"8px 14px",
                    cursor:"pointer",color:K.tx3,display:"flex",alignItems:"center",gap:7,fontSize:13}}
                  onMouseEnter={e=>{e.currentTarget.style.borderColor=d.vurgu;e.currentTarget.style.color=K.tx;}}
                  onMouseLeave={e=>{e.currentTarget.style.borderColor=K.bdr;e.currentTarget.style.color=K.tx3;}}>
                  <span style={{fontSize:16}}>{d.bayrak}</span>{d.ad}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {sayfa==="diller"&&!dilSec&&(
        <div style={{padding:"26px 22px"}}>
          <div style={{textAlign:"center",marginBottom:26}}>
            <h2 style={{fontSize:26,fontWeight:800,marginBottom:6,color:K.tx}}>Dil Seç</h2>
            <p style={{color:K.tx4,fontSize:14}}>14 dil, 72 hoca — yetişkin ve çocuklara özel</p>
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:16,maxWidth:1100,margin:"0 auto"}}>
            {DILLER.map(d=>(
              <div key={d.id} onClick={()=>setDilSec(d)}
                style={{background:K.card,borderRadius:16,overflow:"hidden",border:"1px solid "+K.bdr,cursor:"pointer",transition:"all 0.2s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=d.vurgu;e.currentTarget.style.transform="translateY(-3px)";}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=K.bdr;e.currentTarget.style.transform="translateY(0)";}}>
                <div style={{background:"linear-gradient(135deg,"+d.renk+","+d.renk+"cc)",padding:"16px",borderBottom:"3px solid "+d.vurgu}}>
                  <div style={{fontSize:26}}>{d.bayrak}</div>
                  <div style={{fontSize:17,fontWeight:800,marginTop:5,color:"#fff"}}>{d.ad}</div>
                </div>
                <div style={{padding:14}}>
                  <div style={{display:"flex",gap:3,flexWrap:"wrap",marginBottom:10}}>
                    {d.mods.map(m=><span key={m} style={{background:K.bg3,border:"1px solid "+d.vurgu+"22",borderRadius:4,padding:"2px 6px",fontSize:10,color:K.tx4}}>{m}</span>)}
                  </div>
                  <div style={{display:"flex",gap:4,alignItems:"center"}}>
                    {HOCALAR[d.id].filter(h=>!h.c).map(h=><Av key={h.id} h={h} dil={d} sz={26}/>)}
                    <div style={{background:K.bg3,borderRadius:5,padding:"2px 7px",fontSize:9,color:K.tL,fontWeight:600}}>+2 Çocuk</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {sayfa==="diller"&&dilSec&&(
        <div style={{padding:"26px 22px"}}>
          <button onClick={()=>setDilSec(null)} style={{background:"none",border:"none",color:K.tx4,cursor:"pointer",fontSize:13,marginBottom:16}}>← Geri</button>
          <div style={{textAlign:"center",marginBottom:22}}>
            <div style={{fontSize:32,marginBottom:6}}>{dilSec.bayrak}</div>
            <h2 style={{fontSize:22,fontWeight:800,marginBottom:5,color:K.tx}}>{dilSec.ad} — Hocanı Seç</h2>
          </div>
          <div style={{display:"flex",justifyContent:"center",gap:10,marginBottom:22}}>
            {[false,true].map(k=>(
              <button key={String(k)} onClick={()=>setCocuk(k)}
                style={{padding:"9px 22px",borderRadius:9,cursor:"pointer",fontWeight:700,fontSize:13,
                  border:"1px solid "+(cocuk===k?dilSec.vurgu:K.bdr),
                  background:cocuk===k?"rgba(46,125,50,0.12)":"transparent",
                  color:cocuk===k?dilSec.vurgu:K.tx4}}>
                {k?"👶 Çocuklara Özel":"🎓 Yetişkin Hocaları"}
              </button>
            ))}
          </div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(210px,1fr))",gap:16,maxWidth:900,margin:"0 auto"}}>
            {HOCALAR[dilSec.id].filter(h=>h.c===cocuk).map(h=>(
              <div key={h.id}
                style={{background:K.card,borderRadius:16,padding:18,border:"1px solid "+K.bdr,textAlign:"center",cursor:"pointer",transition:"all 0.2s"}}
                onMouseEnter={e=>{e.currentTarget.style.borderColor=dilSec.vurgu;e.currentTarget.style.transform="translateY(-2px)";}}
                onMouseLeave={e=>{e.currentTarget.style.borderColor=K.bdr;e.currentTarget.style.transform="translateY(0)";}}
                onClick={()=>{
                  if(!kul&&!adGir){setAuthMod("kayit");setAuthAcik(true);return;}
                  if(!kul&&!adGir){setAuthMod("kayit");setAuthAcik(true);return;}
                  if(kul&&!dersGir()){setSureUyari(true);git("fiyatlar");return;}
                  const k2 = adGir?{id:"admin",ad:"Admin",plan:"Sınırsız",durum:"Aktif",trialStart:0}:kul;
                  sessionStorage.setItem("dersDonusSayfasi", sayfa);
                  setDers({dil:dilSec.id,hoca:h,kul:k2});
                }}>
                <div style={{display:"flex",justifyContent:"center",marginBottom:12}}><Av h={h} dil={dilSec} sz={80}/></div>
                {h.c&&<div style={{background:"rgba(249,168,37,0.12)",color:K.warn,borderRadius:6,padding:"2px 8px",fontSize:10,fontWeight:700,marginBottom:8,display:"inline-block"}}>👶 Çocuklara Özel</div>}
                <div style={{fontWeight:700,fontSize:15,marginBottom:3,color:K.tx}}>{h.ad}</div>
                <div style={{color:K.tx4,fontSize:12,marginBottom:7}}>{h.yer}</div>
                <div style={{background:K.bg3,borderRadius:7,padding:"3px 9px",fontSize:12,color:K.tx2,marginBottom:10,display:"inline-block"}}>{h.uz}</div>
                <div style={{display:"flex",justifyContent:"center",gap:12,marginBottom:14}}>
                  <span style={{color:dilSec.vurgu,fontSize:13,fontWeight:600}}>⭐ {h.p}</span>
                  <span style={{color:K.tx4,fontSize:12}}>{h.n.toLocaleString()}</span>
                </div>
                <button style={{width:"100%",padding:"9px",borderRadius:9,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",cursor:"pointer",fontWeight:700,fontSize:13}}>🎤 Derse Başla</button>
              </div>
            ))}
          </div>
        </div>
      )}

      {sayfa==="profil"&&kul&&(() => {
        // Supabase'den dersler yükle
        if(kul?.id) {
          fetch("/api/dersler?userId="+kul.id).then(r=>r.json()).then(dersler=>{
            if(dersler&&dersler.length>0){
              const g={};
              dersler.forEach(d=>{
                if(!g[d.dil_id])g[d.dil_id]=[];
                g[d.dil_id].push({id:d.id,tarih:d.tarih,hoca:d.hoca_ad,hocaId:d.hoca_id,seviye:d.seviye,kategori:d.kategori,sure:d.sure,dilMod:d.dil_mod,ozet:d.ozet});
              });
              Object.keys(g).forEach(dilId=>setDG(String(kul.id),dilId,g[dilId]));
            }
          }).catch(()=>{});
        }
        return true;
      })()&&(
        <div style={{padding:"26px 22px",maxWidth:800,margin:"0 auto"}}>
          <div style={{background:K.card,borderRadius:16,padding:22,border:"1px solid "+K.bdr,marginBottom:20}}>
            <div style={{display:"flex",alignItems:"center",gap:16}}>
              <div style={{width:64,height:64,borderRadius:"50%",background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
                display:"flex",alignItems:"center",justifyContent:"center",color:"#fff",fontWeight:900,fontSize:24}}>
                {kul.ad[0]}
              </div>
              <div style={{flex:1}}>
                <div style={{color:K.tx,fontSize:20,fontWeight:800}}>{kul.ad}</div>
                <div style={{color:K.tx4,fontSize:13,marginTop:2}}>{kul.email}</div>
                <div style={{display:"flex",gap:8,marginTop:6,flexWrap:"wrap"}}>
                  <span style={{background:"rgba(46,125,50,0.15)",color:K.gL,borderRadius:6,padding:"2px 10px",fontSize:12,fontWeight:600}}>{kul.plan}</span>
                  <span style={{background:"rgba(46,125,50,0.1)",color:K.tx3,borderRadius:6,padding:"2px 10px",fontSize:12}}>{kul.sehir}</span>
                </div>
              </div>
            </div>
          </div>

          <div style={{background:K.card,borderRadius:12,padding:16,border:"1px solid "+K.bdr,marginBottom:16}}>
            <div style={{color:K.tx,fontWeight:700,marginBottom:12}}>✏️ Profil Güncelle</div>
            <input defaultValue={kul?.ad||""} id="pAd" placeholder="Ad Soyad"
              style={{width:"100%",padding:9,background:K.bg3,border:"1px solid "+K.bdr,borderRadius:8,color:K.tx,marginBottom:8,boxSizing:"border-box"}}/>
            <input defaultValue={kul?.tel||""} id="pTel" placeholder="Telefon"
              style={{width:"100%",padding:9,background:K.bg3,border:"1px solid "+K.bdr,borderRadius:8,color:K.tx,marginBottom:8,boxSizing:"border-box"}}/>
            <input type="password" id="pSifre" placeholder="Yeni şifre (boş bırakın değişmesin)"
              style={{width:"100%",padding:9,background:K.bg3,border:"1px solid "+K.bdr,borderRadius:8,color:K.tx,marginBottom:8,boxSizing:"border-box"}}/>
            <button onClick={()=>{
              const yeniKul={...kul,
                ad:document.getElementById("pAd").value||kul.ad,
                tel:document.getElementById("pTel").value||kul.tel,
                pw:document.getElementById("pSifre").value||kul.pw
              };
              setKul(yeniKul); DB.s("kul",yeniKul);
              fetch("/api/users",{method:"PUT",headers:{"Content-Type":"application/json"},
                body:JSON.stringify({id:kul.id,ad:yeniKul.ad,tel:yeniKul.tel,pw:yeniKul.pw})
              }).catch(()=>{});
              alert("✅ Profil güncellendi!");
            }} style={{width:"100%",padding:10,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",color:"#fff",border:"none",borderRadius:8,cursor:"pointer",fontWeight:700}}>
              Kaydet
            </button>
          </div>
          <div style={{color:K.tx,fontSize:16,fontWeight:700,marginBottom:12}}>📊 Dil Seviyelerin</div>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(160px,1fr))",gap:10,marginBottom:24}}>
            {DILLER.map(d=>{
              const dersler = getDG(String(kul.id),d.id);
              if(dersler.length===0) return null;
              const sv = getSV(kul.id,d.id);
              return(
                <div key={d.id} style={{background:K.card,borderRadius:12,padding:14,border:"1px solid "+K.bdr,textAlign:"center",cursor:"pointer"}}
                  onClick={()=>{setDilSec(d);git("diller");}}>
                  <div style={{fontSize:24,marginBottom:6}}>{d.bayrak}</div>
                  <div style={{color:K.tx,fontWeight:700,fontSize:14}}>{d.ad}</div>
                  <div style={{color:K.gL,fontSize:20,fontWeight:900,margin:"6px 0"}}>{sv}</div>
                  <div style={{color:K.tx4,fontSize:12}}>{dersler.length} ders</div>
                  <div style={{background:K.bg3,borderRadius:4,height:4,marginTop:8}}>
                    <div style={{background:"linear-gradient(90deg,"+K.g2+","+K.tL+")",height:4,borderRadius:4,
                      width:((SEVIYELER.indexOf(sv)+1)*100/6)+"%"}}/>
                  </div>
                </div>
              );
            }).filter(Boolean)}
          </div>

          {DILLER.map(d=>{
            const dersler = getDG(String(kul.id),d.id);
            if(dersler.length===0) return null;
            return(
              <div key={d.id} style={{background:K.card,borderRadius:14,padding:16,border:"1px solid "+K.bdr,marginBottom:14}}>
                <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:12}}>
                  <span style={{fontSize:20}}>{d.bayrak}</span>
                  <span style={{color:K.tx,fontWeight:700,fontSize:14}}>{d.ad}</span>
                  <span style={{color:K.gL,fontWeight:700,fontSize:14,marginLeft:"auto"}}>{getSV(kul.id,d.id)}</span>
                </div>
                {[...dersler].reverse().slice(0,3).map(dr=>(
                  <div key={dr.id} style={{background:K.bg3,borderRadius:9,padding:"10px 14px",border:"1px solid "+K.bdr,marginBottom:6}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                      <div>
                        <div style={{color:K.tx,fontSize:15,fontWeight:600}}>{dr.tarih} {dr.saat||""}</div>
                        <div style={{color:K.tx4,fontSize:12,marginTop:2}}>{dr.hoca+" • "+dr.sure+" dk • "+dr.kategori}</div>
                      </div>
                      <div style={{display:"flex",gap:6,alignItems:"center"}}>
                        <div style={{background:"rgba(46,125,50,0.15)",color:K.gL,borderRadius:6,padding:"2px 8px",fontSize:12,fontWeight:700}}>{dr.seviye}</div>
                        <button onClick={()=>{
                          if(!window.confirm("Bu ders kaydı silinsin mi?"))return;
                          const yeniDersler=getDG(String(kul.id),d.id).filter(x=>x.id!==dr.id);
                          setDG(String(kul.id),d.id,yeniDersler);
                          fetch("/api/dersler?id="+dr.id,{method:"DELETE"}).catch(()=>{});
                        }} style={{background:"none",border:"none",color:"#ef5350",cursor:"pointer",fontSize:15,padding:"2px 6px"}}>🗑</button>
                      </div>
                    </div>
                  </div>
                ))}
                <button onClick={()=>{
                  // Son dersteki hocayı bul
                  const sonDers = [...dersler].reverse()[0];
                  const hocaId = sonDers?.hocaId;
                  const dilHocalar = HOCALAR[d.id] || [];
                  const sonHoca = dilHocalar.find(h=>h.id===hocaId) || dilHocalar[0];
                  if (sonHoca) {
                    sessionStorage.setItem("dersDonusSayfasi", "profil");
                    setDers({dil:d.id, hoca:sonHoca, kul:kul, donusSayfasi:"profil"});
                  } else {
                    setDilSec(d); git("diller");
                  }
                }} style={{width:"100%",marginTop:8,padding:"9px",borderRadius:9,
                    background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
                    color:"#fff",border:"none",cursor:"pointer",fontWeight:700,fontSize:13}}>
                  🎤 Kaldığım Yerden Devam Et ({getSV(kul.id,d.id)})
                </button>
              </div>
            );
          }).filter(Boolean)}

          {DILLER.every(d=>getDG(String(kul.id),d.id).length===0)&&(
            <div style={{background:K.card,borderRadius:12,padding:30,border:"1px solid "+K.bdr,textAlign:"center",color:K.tx4}}>
              Henüz ders geçmişin yok. Hemen başla! 🚀
            </div>
          )}

          {/* HESAP SİL */}
          <div style={{background:"rgba(198,40,40,0.05)",borderRadius:14,padding:18,border:"1px solid "+K.err+"33",marginTop:16}}>
            <div style={{color:K.errL,fontWeight:700,fontSize:15,marginBottom:8}}>⚠️ Hesabı Sil</div>
            <select id="silNeden" style={{width:"100%",padding:"10px 12px",background:K.bg3,border:"1px solid "+K.bdr,borderRadius:9,color:K.tx,fontSize:14,marginBottom:10,outline:"none"}}>
              <option value="">Neden silmek istiyorsunuz?</option>
              <option value="pahalı">Ücret çok yüksek</option>
              <option value="fayda">Fayda göremedim</option>
              <option value="alternatif">Başka platform tercih ettim</option>
              <option value="teknik">Teknik sorunlar</option>
              <option value="diger">Diğer</option>
            </select>
            <button onClick={()=>{
              const neden=document.getElementById("silNeden").value;
              if(!neden){alert("Lütfen neden belirtin.");return;}
              if(!window.confirm("Hesabınız kalıcı olarak silinecek. Emin misiniz?")){return;}
              const a=getA();
              const bildirim={id:Date.now(),tip:"hesapSilindi",okundu:false,
                mesaj:"❌ Üye hesabını sildi: "+kul.ad+" ("+kul.email+") — Neden: "+neden,
                tarih:new Date().toLocaleString("tr-TR")};
              setA({...a,users:(a.users||[]).filter(u=>u.email!==kul.email),
                bildirimler:[...(a.bildirimler||[]),bildirim]});
              DB.d("kul"); alert("Hesabınız silindi."); window.location.reload();
            }} style={{width:"100%",padding:10,background:"rgba(198,40,40,0.12)",color:K.errL,
              border:"1px solid "+K.err+"44",borderRadius:9,cursor:"pointer",fontWeight:700,fontSize:14}}>
              Hesabımı Kalıcı Olarak Sil
            </button>
          </div>

          {/* ŞİFRE DEĞİŞTİRME */}
          <div style={{background:K.card,borderRadius:14,padding:18,border:"1px solid "+K.bdr,marginTop:20}}>
            <div style={{color:K.tx,fontWeight:700,fontSize:15,marginBottom:14}}>🔐 Şifre Değiştir</div>
            <input type="password" id="kulP1" placeholder="Yeni şifre (min 6 karakter)"
              style={{width:"100%",padding:"11px 13px",background:K.bg3,border:"1px solid "+K.bdr,
                borderRadius:9,color:K.tx,fontSize:15,outline:"none",boxSizing:"border-box",marginBottom:10}}/>
            <input type="password" id="kulP2" placeholder="Yeni şifreyi tekrar girin"
              style={{width:"100%",padding:"11px 13px",background:K.bg3,border:"1px solid "+K.bdr,
                borderRadius:9,color:K.tx,fontSize:15,outline:"none",boxSizing:"border-box",marginBottom:10}}/>
            <button onClick={()=>{
              const p1 = document.getElementById("kulP1").value;
              const p2 = document.getElementById("kulP2").value;
              if(!p1 || p1.length<6){ alert("Şifre en az 6 karakter olmalı!"); return; }
              if(p1!==p2){ alert("Şifreler eşleşmiyor!"); return; }
              const a = getA();
              const yeniUsers = a.users.map(u => u.email===kul.email ? {...u, pw:p1} : u);
              setA({...a, users:yeniUsers});
              const yeniKul = {...kul, pw:p1};
              setKul(yeniKul); DB.s("kul", yeniKul);
              document.getElementById("kulP1").value="";
              document.getElementById("kulP2").value="";
              alert("✅ Şifreniz güncellendi!");
            }} style={{width:"100%",padding:11,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
              color:"#fff",border:"none",borderRadius:9,cursor:"pointer",fontWeight:700,fontSize:14}}>
              Şifreyi Güncelle
            </button>
          </div>
        </div>
      )}

      {sayfa==="fiyatlar"&&(
        <div style={{padding:"50px 22px",textAlign:"center"}}>
          <h2 style={{fontSize:30,fontWeight:800,marginBottom:8,color:K.tx}}>Fiyatlandırma</h2>
          <p style={{color:K.tx4,marginBottom:38,fontSize:14}}>5 gün ücretsiz dene, havale ile öde</p>
          <div style={{display:"flex",gap:16,justifyContent:"center",flexWrap:"wrap"}}>
            {[
              {id:"d",ad:"5 Günlük Deneme",fiyat:"Ücretsiz",donem:"",hl:false,tutar:0,oz:["3 dil","Günde 20 dk","Yazılı AI hoca","Sesli konuşma"]},
              {id:"a",ad:"Aylık Plan",fiyat:"₺349",donem:"/ay",hl:false,tutar:349,oz:["5 dil seçim","Sınırsız ders","4+2 hoca","Çocuk hocaları"]},
              {id:"alt",ad:"6 Aylık Plan",fiyat:"₺1490",donem:"/6ay",hl:false,tutar:1490,oz:["10 dil seçim","Sınırsız ders","4+2 hoca","Çocuk hocaları","%29 tasarruf"]},
              {id:"y",ad:"Yıllık Plan",fiyat:"₺2490",donem:"/yıl",hl:true,tutar:2490,oz:["Tüm 15 dil","Sınırsız ders","4+2 hoca","Çocuk hocaları","Öncelikli destek","%40 tasarruf"]},
            ].map(p=>(
              <div key={p.id}
                style={{background:p.hl?"linear-gradient(135deg,"+K.bg2+","+K.bg3+")":K.card,
                  border:p.hl?"2px solid "+K.g3:"1px solid "+K.bdr,
                  borderRadius:20,padding:26,width:245,position:"relative",transition:"transform 0.2s"}}
                onMouseEnter={e=>e.currentTarget.style.transform="translateY(-4px)"}
                onMouseLeave={e=>e.currentTarget.style.transform="translateY(0)"}>
                {p.hl&&<div style={{position:"absolute",top:-12,left:"50%",transform:"translateX(-50%)",
                  background:"linear-gradient(135deg,"+K.g3+","+K.t3+")",color:"#fff",
                  borderRadius:18,padding:"3px 14px",fontSize:10,fontWeight:700,whiteSpace:"nowrap"}}>⭐ EN POPÜLER</div>}
                <div style={{fontSize:15,fontWeight:700,marginBottom:7,color:K.tx}}>{p.ad}</div>
                <div style={{marginBottom:18}}>
                  <span style={{fontSize:34,fontWeight:900,color:p.hl?K.gL:K.tx}}>{p.fiyat}</span>
                  <span style={{color:K.tx4,fontSize:14}}>{p.donem}</span>
                </div>
                {p.oz.map(o=><div key={o} style={{display:"flex",gap:7,marginBottom:7,textAlign:"left"}}>
                  <span style={{color:K.gL,fontWeight:700}}>✓</span>
                  <span style={{color:K.tx3,fontSize:13}}>{o}</span>
                </div>)}
                <button onClick={()=>{
                  if(p.id==="d"){if(kul)git("diller");else{setAuthMod("kayit");setAuthAcik(true);}}
                  else{if(!kul){setAuthMod("kayit");setAuthAcik(true);}else setOdePlan(p);}
                }} style={{width:"100%",marginTop:18,padding:11,borderRadius:10,fontWeight:700,fontSize:14,cursor:"pointer",
                  background:p.hl?"linear-gradient(135deg,"+K.g2+","+K.t2+")":p.id==="d"?"transparent":K.bg3,
                  color:p.hl?"#fff":K.tx2,
                  border:p.id==="d"?"1px solid "+K.g2:p.hl?"none":"1px solid "+K.bdr}}>
                  {p.id==="d"?"Ücretsiz Başla":"Havale ile Satın Al"}
                </button>
              </div>
            ))}
          </div>
          <div style={{marginTop:24,background:"rgba(46,125,50,0.06)",borderRadius:12,padding:16,
            maxWidth:440,margin:"24px auto 0",border:"1px solid rgba(46,125,50,0.2)",textAlign:"center"}}>
            <div style={{color:K.gL,fontWeight:700,fontSize:14,marginBottom:6}}>💳 Ödeme: Banka Havalesi</div>
            <div style={{color:K.tx4,fontSize:13,lineHeight:1.8}}>
              Planı seçip "Satın Al" butonuna tıklayın.<br/>
              IBAN ve ödeme bilgileri açılacaktır.<br/>
              Dekont yükleyin — max 2 saat içinde üyeliğiniz aktifleşir.
            </div>
          </div>        </div>
      )}

      {sayfa==="iletisim"&&(
        <div style={{padding:"50px 22px",maxWidth:500,margin:"0 auto"}}>
          <h2 style={{fontSize:26,fontWeight:800,marginBottom:8,color:K.tx}}>İletişim</h2>
          <div style={{background:K.card,borderRadius:16,padding:24,border:"1px solid "+K.bdr}}>
            {adm.contactEmail&&(
              <div style={{marginBottom:20}}>
                <div style={{color:K.tx4,fontSize:13,marginBottom:6}}>E-posta</div>
                <a href={"mailto:"+adm.contactEmail} style={{color:K.gL,fontSize:17,fontWeight:700,textDecoration:"none"}}>{adm.contactEmail}</a>
              </div>
            )}
            <div style={{borderTop:"1px solid "+K.bdr,paddingTop:18}}>
              <div style={{color:K.tx4,fontSize:13,marginBottom:12}}>Mesaj Gönderin</div>
              <input placeholder="Adınız" style={{...gI2,marginBottom:10}}/>
              <input placeholder="E-postanız" type="email" style={{...gI2,marginBottom:10}}/>
              <textarea placeholder="Mesajınız..." rows={4} style={{...gI2,resize:"vertical",marginBottom:10}}/>
              <label style={{display:"block",background:K.bg3,border:"1px dashed "+K.bdr,borderRadius:9,
                padding:"10px",textAlign:"center",cursor:"pointer",marginBottom:14}}>
                <input type="file" accept="image/*,application/pdf" style={{display:"none"}}
                  onChange={e=>{
                    const f=e.target.files[0];
                    if(f) e.target.parentElement.querySelector("span").textContent="📎 "+f.name;
                  }}/>
                <span style={{color:K.tx3,fontSize:13}}>📎 Dosya veya fotoğraf ekle (isteğe bağlı)</span>
              </label>
              <button onClick={()=>alert("Mesajınız alındı! En kısa sürede dönüş yapacağız.")}
                style={{width:"100%",padding:12,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
                  color:"#fff",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:14}}>
                Gönder
              </button>
            </div>
          </div>
        </div>
      )}

      {resetDurum && <SifreSifirlaModal durum={resetDurum}
        bitir={()=>{ window.history.replaceState({}, document.title, window.location.pathname); setResetDurum(null); }}
        girisAc={()=>{ window.history.replaceState({}, document.title, window.location.pathname); setResetDurum(null); setAuthMod("giris"); setAuthAcik(true); }}/>}
      {authAcik&&<AuthModal ilkMod={authMod} kapat={()=>setAuthAcik(false)} basari={u=>{kulGiris(u);setAuthAcik(false);git("diller");}}/>}

      {kalanGun>0&&kalanGun<=3&&!odePlan&&<button onClick={()=>git("fiyatlar")} style={{position:"fixed",bottom:12,left:12,right:12,zIndex:7000,background:"#f2c14e",color:"#222",border:"none",borderRadius:10,padding:12,fontWeight:700,cursor:"pointer"}}>
        {kalanGun===1?"Denemenizin son günü!":"Denemenizin bitmesine "+kalanGun+" gün kaldı."} Planları gör →</button>}
      {red>0&&!odePlan&&<div style={{position:"fixed",top:0,left:0,right:0,zIndex:8100,background:"#b71c1c",color:"#fff",padding:"12px 16px",textAlign:"center",fontSize:14}}>
        Ödeme bildiriminiz onaylanmadı. Lütfen doğru dekontu tekrar yükleyin.{" "}
        <button onClick={()=>{ localStorage.setItem("red_gorulen",String(red)); setRed(0); git("fiyatlar"); }} style={{marginLeft:8}}>Planlara git</button></div>}
      {duyuru&&kul&&!odePlan&&!(kul.durum!=="Deneme"&&String(duyuru.metin).includes("deneme süreniz"))&&<div style={{position:"fixed",top:60,left:12,right:12,zIndex:8050,background:"#1565c0",color:"#fff",borderRadius:10,padding:"12px 16px",fontSize:15}}>
        🔔 {duyuru.metin} <button onClick={()=>{ localStorage.setItem("duyuru_gorulen",String(duyuru.id)); setDuyuru(null); }} style={{marginLeft:8}}>Tamam</button></div>}
      {sureUyari&&<div style={{position:"fixed",top:0,left:0,right:0,zIndex:8000,background:"#1b5e20",color:"#fff",padding:"12px 16px",textAlign:"center",fontSize:14}}>
        Kullanım süreniz bitti. Ders geçmişiniz silinmedi; size uygun planı seçin. <button onClick={()=>setSureUyari(false)} style={{marginLeft:8}}>✕</button></div>}
      {odePlan&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9000}}>
          <div style={{background:K.card,borderRadius:20,padding:26,width:390,border:"1px solid "+K.bdr3,boxShadow:"0 24px 64px rgba(0,0,0,0.8)"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
              <div>
                <div style={{color:K.tx,fontSize:16,fontWeight:700}}>{"Ödeme — "+odePlan.ad}</div>
                <div style={{color:K.tx4,fontSize:12,marginTop:2}}>{odePlan.fiyat+odePlan.donem}</div>
              </div>
              <button onClick={()=>setOdePlan(null)} style={{background:"none",border:"none",color:K.tx4,fontSize:18,cursor:"pointer"}}>✕</button>
            </div>
            {ayar&&ayar.iban?(
              <div style={{background:K.bg3,borderRadius:11,padding:15,marginBottom:14,border:"1px solid "+K.bdr}}>
                <div style={{color:K.tx,fontWeight:700,marginBottom:9,fontSize:14}}>Havale Bilgileri</div>
                <div style={{color:K.tx4,fontSize:13,lineHeight:2.2}}>
                  Ad: <strong style={{color:K.tx}}>{ayar.acName}</strong><br/>
                  Banka: <strong style={{color:K.tx}}>{ayar.bank}</strong><br/>
                  IBAN: <strong style={{color:K.gL,fontFamily:"monospace"}}>{ayar.iban}</strong><br/>
                  Tutar: <strong style={{color:K.warn}}>{odePlan.fiyat}</strong>
                </div>
                <div style={{background:"rgba(46,125,50,0.08)",borderRadius:7,padding:9,marginTop:9}}>
                  <div style={{color:K.tx4,fontSize:12}}>Açıklama: <strong style={{color:K.tx}}>{kul?.email}</strong></div>
                </div>
              </div>
            ):<div style={{color:K.tx4,fontSize:14,marginBottom:14,padding:14,background:K.bg3,borderRadius:10}}>
              Ödeme bilgileri için iletişim sayfasından ulaşın.
            </div>}
            <div style={{marginBottom:12}}>
              <div style={{color:K.tx4,fontSize:13,marginBottom:8}}>📎 Dekont Fotoğrafı (Zorunlu)</div>
              <label style={{display:"block",background:K.bg3,border:"1px dashed "+K.bdr2,borderRadius:9,
                padding:"14px",textAlign:"center",cursor:"pointer"}}>
                <input type="file" accept="image/*" style={{display:"none"}}
                  onChange={e=>{
                    const file = e.target.files[0];
                    if (!file) return;
                    const reader = new FileReader();
                    reader.onload = ev => {
                      const resim = new Image();
                      resim.onload = () => {
                        const oran = Math.min(1, 1200/Math.max(resim.width,resim.height));
                        const tuval = document.createElement("canvas");
                        tuval.width = Math.round(resim.width*oran); tuval.height = Math.round(resim.height*oran);
                        tuval.getContext("2d").drawImage(resim,0,0,tuval.width,tuval.height);
                        window._dekontBase64 = tuval.toDataURL("image/jpeg",0.7);
                      };
                      resim.src = ev.target.result;
                      document.getElementById("dekontOnizleme").src = ev.target.result;
                      document.getElementById("dekontOnizleme").style.display = "block";
                      document.getElementById("dekontLabel").textContent = file.name;
                    };
                    reader.readAsDataURL(file);
                  }}/>
                <div id="dekontLabel" style={{color:K.tx3,fontSize:13}}>📸 Dekont fotoğrafı seç</div>
                <img id="dekontOnizleme" style={{display:"none",width:"100%",marginTop:8,borderRadius:6,maxHeight:120,objectFit:"cover"}}/>
              </label>
            </div>
            <div style={{color:K.warn,fontSize:12,marginBottom:10,lineHeight:1.6}}>Lütfen doğru dekontu yüklediğinizden emin olun: gönderen adı, tutar ve tarih görünmeli. Üyeliğiniz kontrol sonrası açılır.<br/>Destek: <a href="mailto:hizlidil.destek@gmail.com" style={{color:K.gL}}>hizlidil.destek@gmail.com</a></div>
            <button onClick={async()=>{
              if(!window._dekontBase64){ alert("Lütfen önce dekont fotoğrafını yükleyin."); return; }
              const r = await fetch("/api/odeme",{method:"POST",headers:{"Content-Type":"application/json"},
                body:JSON.stringify({action:"bildir",plan:odePlan.id,dekont:window._dekontBase64||null})}).catch(()=>null);
              const d = r ? await r.json().catch(()=>({})) : {};
              if(!r||!r.ok){ alert(d.error||"Bildirim gönderilemedi, tekrar deneyin."); return; }
              window._dekontBase64 = null;
              alert("✅ Bildiriminiz alındı!\nKontrol edildikten sonra üyeliğiniz açılır.");
              setOdePlan(null);
            }} style={{width:"100%",padding:12,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
              color:"#fff",border:"none",borderRadius:10,cursor:"pointer",fontWeight:700,fontSize:14}}>
              ✓ Havaleyi Yaptım, Bildir
            </button>
          </div>
        </div>
      )}

      {adModal&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:9000}}>
          <div style={{background:K.card,borderRadius:18,padding:26,width:320,border:"1px solid "+K.bdr3,boxShadow:"0 24px 64px rgba(0,0,0,0.8)"}}>
            <div style={{display:"flex",justifyContent:"space-between",marginBottom:16}}>
              <div style={{color:K.tx,fontSize:15,fontWeight:700}}>{adUnuttu?"Admin Şifre Sıfırla":"Yönetici Girişi"}</div>
              <button onClick={()=>{setAdModal(false);setAdHata("");setAdSifre("");setAdUnuttu(false);}}
                style={{background:"none",border:"none",color:K.tx3,fontSize:18,cursor:"pointer"}}>✕</button>
            </div>
            {!adUnuttu?(
              <>
                <input type="password" value={adSifre} placeholder="Yönetici şifresi"
                  onChange={e=>{setAdSifre(e.target.value);setAdHata("");}}
                  onKeyDown={e=>e.key==="Enter"&&admGiris()}
                  style={{width:"100%",padding:"11px 13px",background:K.bg3,
                    border:"1px solid "+(adHata?K.err:K.bdr),borderRadius:9,
                    color:K.tx,fontSize:14,outline:"none",boxSizing:"border-box",marginBottom:6}}/>
                {adHata&&<div style={{color:K.errL,fontSize:12,marginBottom:8}}>{adHata}</div>}
                <div style={{textAlign:"right",marginBottom:14}}>
                  <button onClick={()=>setAdUnuttu(true)} style={{background:"none",border:"none",color:K.tL,cursor:"pointer",fontSize:13,fontWeight:600}}>Şifremi Unuttum</button>
                </div>
                <div style={{display:"flex",gap:9}}>
                  <button onClick={()=>{setAdModal(false);setAdHata("");setAdSifre("");}}
                    style={{flex:1,padding:10,background:"transparent",color:K.tx4,border:"1px solid "+K.bdr,borderRadius:9,cursor:"pointer"}}>İptal</button>
                  <button onClick={admGiris}
                    style={{flex:1,padding:10,background:"linear-gradient(135deg,"+K.g2+","+K.t2+")",
                      color:"#fff",border:"none",borderRadius:9,cursor:"pointer",fontWeight:700}}>Giriş</button>
                </div>
              </>
            ):(
              <>
                <div style={{color:K.tx3,fontSize:13,marginBottom:14}}>Şifre sıfırlama için kayıtlı yönetici e-postanıza link gönderilecektir.</div>
                <div style={{color:K.tx4,fontSize:12,marginBottom:14,padding:10,background:K.bg3,borderRadius:8}}>
                  Şifrenizi sıfırlamak için lütfen sistem yöneticisiyle iletişime geçin veya uygulama sahibine başvurun.
                </div>
                <button onClick={()=>{setAdUnuttu(false);setAdModal(false);}} 
                  style={{width:"100%",padding:12,background:K.bg3,color:K.tx2,border:"1px solid "+K.bdr,borderRadius:10,cursor:"pointer",fontWeight:600,fontSize:14}}>
                  Kapat
                </button>
                <div style={{textAlign:"center"}}>
                  <button onClick={()=>setAdUnuttu(false)} style={{background:"none",border:"none",color:K.tL,cursor:"pointer",fontSize:13}}>← Geri Dön</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
