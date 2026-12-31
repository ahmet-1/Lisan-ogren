import { useState, useEffect } from "react";
const al = (u) => fetch(u).then(r => r.ok ? r.json() : null).catch(() => null);

export default function Izle({ users }) {
  const [liste, setListe] = useState([]);
  const [sec, setSec] = useState(null);
  const [msgs, setMsgs] = useState([]);
  useEffect(() => {
    const cek = () => al("/api/izle").then(d => d && setListe(d));
    cek(); const t = setInterval(cek, 10000); return () => clearInterval(t);
  }, []);
  useEffect(() => {
    if (!sec) return;
    let acik = true;
    setMsgs([]);
    const cek = () => al("/api/messages?userId=" + sec.user_id + "&dilId=" + sec.dil_id + "&hocaId=" + sec.hoca_id).then(d => acik && Array.isArray(d) && setMsgs(d));
    cek(); const t = setInterval(cek, 3000); return () => { acik = false; clearInterval(t); };
  }, [sec]);
  const ad = (id) => { const k = String(id).replace("silindi_", ""); const a = (users.find(u => String(u.id) === k) || {}).ad || "Üye " + k; return String(id).startsWith("silindi_") ? a + " (üye sildi)" : a; };
  const canli = (m) => Date.now() - new Date(m.created_at).getTime() < 5 * 60000;
  const saat = (m) => m.createdAt || m.created_at ? new Date(m.createdAt || m.created_at).toLocaleString("tr-TR") : "";
  return <div style={{ background: "#0f1a14", color: "#ffffff", padding: 12, borderRadius: 12 }}>
    <h3>📡 Dersler (yeşil: son 5 dakikada yazışma)</h3>
    {!liste.length && <p>Kayıtlı ders yok.</p>}
    {liste.map(x => <button key={x.user_id + x.dil_id + x.hoca_id} onClick={() => setSec(x)}
      style={{ display: "block", width: "100%", textAlign: "left", padding: 14, marginBottom: 8, borderRadius: 10, border: "1px solid #2e7d32", background: "#1b3a29", color: "#ffffff", fontSize: 16, cursor: "pointer" }}>
      {canli(x) ? "🟢 " : "⚪ "}<b>{ad(x.user_id)}</b> · {x.dil_id} · {x.hoca_id}<br /><small>{saat(x)}</small></button>)}
    {sec && <div style={{ position: "fixed", inset: 0, zIndex: 9500, background: "#0f1a14", color: "#fff", display: "flex", flexDirection: "column" }}>
      <div style={{ padding: 14, display: "flex", justifyContent: "space-between", background: "#1b5e20" }}>
        <b>{ad(sec.user_id)} · {sec.dil_id} · {sec.hoca_id}</b><button onClick={() => setSec(null)}>✕ Kapat</button></div>
      <div style={{ flex: 1, overflowY: "auto", padding: 14 }}>
        {msgs.map((m, i) => { const uye = (m.r || m.role) === "user"; return <div key={m.id || i} style={{ margin: "0 0 10px " + (uye ? "auto" : "0"), maxWidth: "85%", padding: 10, borderRadius: 10, background: uye ? "#2e7d32" : "#24352b", whiteSpace: "pre-wrap", fontSize: 16 }}>
          {m.t || m.content}<div style={{ fontSize: 10, opacity: .6 }}>{saat(m)}</div></div>; })}
      </div></div>}
  </div>;
}
