import React, { useState, useEffect } from "react";
export default class Kalkan extends React.Component {
  state = { hata: false };
  static getDerivedStateFromError() { return { hata: true }; }
  render() {
    if (this.state.hata) return <div style={{ padding: 30, textAlign: "center" }}><p>Bir sorun oluştu. Ders geçmişiniz duruyor.</p><button onClick={() => location.reload()}>Yeniden aç</button></div>;
    return <><Baglanti />{this.props.children}</>;
  }
}
function Baglanti() {
  const [var_, setVar] = useState(navigator.onLine);
  useEffect(() => {
    const d = () => setVar(navigator.onLine);
    addEventListener("online", d); addEventListener("offline", d);
    return () => { removeEventListener("online", d); removeEventListener("offline", d); };
  }, []);
  return var_ ? null : <div style={{ position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 10000, background: "#b71c1c", color: "#fff", padding: 10, textAlign: "center" }}>İnternet bağlantısı yok.</div>;
}
