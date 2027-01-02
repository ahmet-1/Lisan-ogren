import { useState, useEffect } from "react";
const MEZHEPLER = ["Hanefi", "Şafii", "Maliki", "Hanbeli", "Bilmiyorum, genel anlat"];
const sor = (govde) => fetch("/api/odeme", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(govde) }).then(r => r.ok ? r.json() : null).catch(() => null);

export default function DersEk({ dilId }) {
  const dini = dilId === "quran" || dilId === "medrese";
  const [mezhep, setMezhep] = useState(null);
  const [acik, setAcik] = useState(false);
  useEffect(() => {
    if (dini) sor({ action: "mezhep" }).then(d => { if (d && !d.admin) { setMezhep(d.mezhep || ""); if (!d.mezhep) setAcik(true); } });
  }, [dilId]);
  const sec = async (m) => {
    const d = await sor({ action: "mezhep", sec: m });
    if (!d) { alert("Kaydedilemedi, tekrar deneyin."); return; }
    setMezhep(m); setAcik(false);
  };
  return <div style={{ fontSize: 11, textAlign: "center", padding: "4px 12px", color: "#c8e6c9" }}>
    <div>Derste bir hata görürseniz lütfen bize bildirin: <a href="mailto:hizlidil.destek@gmail.com" style={{ color: "#a5d6a7" }}>hizlidil.destek@gmail.com</a></div>
    {dini && <div>Ders içerikleri titizlikle hazırlanmıştır. Kişisel dini hükümler için bir din görevlisine de danışabilirsiniz.
      {mezhep ? <button onClick={() => setAcik(true)} style={{ marginLeft: 8, fontSize: 11 }}>Mezhep: {mezhep} ▾</button> : null}</div>}
    {acik && <div style={{ position: "fixed", inset: 0, zIndex: 9000, background: "rgba(0,0,0,.9)", display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", gap: 12, padding: 24 }}>
      <div style={{ color: "#fff", fontSize: 18 }}>Hangi mezhebe göre öğrenmek istersiniz?</div>
      {MEZHEPLER.map(m => <button key={m} onClick={() => sec(m)} style={{ width: "100%", maxWidth: 320, padding: 14, fontSize: 16, borderRadius: 10, border: "none", background: "#2e7d32", color: "#fff" }}>{m}</button>)}
    </div>}
  </div>;
}
