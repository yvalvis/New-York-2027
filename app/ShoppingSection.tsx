"use client";
import React, { useState } from "react";
import { theme } from "./styles";

const CATEGORIES = ["Ρούχα / Fashion", "Sneakers / Sport", "Electronics / Tech", "Department Stores", "Souvenirs / Gifts", "Beauty / Pharmacy"];
const NEIGHBORHOODS = ["NJ / Hoboken", "Midtown", "West", "East", "Downtown", "Brooklyn"];
const PRICES = ["$", "$$", "$$$", "$$$$"];
const DAYS = [
  "Ημέρα 1 • Σάββατο 22 Μαΐου", "Ημέρα 2 • Κυριακή 23 Μαΐου", "Ημέρα 3 • Δευτέρα 24 Μαΐου",
  "Ημέρα 4 • Τρίτη 25 Μαΐου", "Ημέρα 5 • Τετάρτη 26 Μαΐου", "Ημέρα 6 • Πέμπτη 27 Μαΐου",
  "Ημέρα 7 • Παρασκευή 28 Μαΐου", "Ημέρα 8 • Σάββατο 29 Μαΐου",
];

export function ShoppingTab({ shopping = [], supabase, onRefresh, isDesktop }: any) {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [name, setName] = useState("");
  const [address, setAddress] = useState("");
  const [neighborhood, setNeighborhood] = useState("Midtown");
  const [category, setCategory] = useState("Ρούχα / Fashion");
  const [priceLevel, setPriceLevel] = useState("$$");
  const [notes, setNotes] = useState("");
  const [loadingUrl, setLoadingUrl] = useState(false);

  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [assigningId, setAssigningId] = useState<number | null>(null);
  const [targetDay, setTargetDay] = useState(DAYS[1]);
  const [targetHour, setTargetHour] = useState("15:00");

  const toggleFilter = (item: string, list: string[], setList: (v: string[]) => void) => {
    setList(list.includes(item) ? list.filter((x) => x !== item) : [...list, item]);
  };

  const autoFillFromUrl = async (urlToParse: string) => {
    if (!urlToParse.trim()) return;
    setLoadingUrl(true);
    try {
      const res = await fetch("/api/parse-place", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: urlToParse }),
      });
      const data = await res.json();
      if (data.name) setName(data.name);
      if (data.address) setAddress(data.address);
      if (data.price_level) setPriceLevel(data.price_level);
      if (data.neighborhood) setNeighborhood(data.neighborhood);
    } finally {
      setLoadingUrl(false);
    }
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    let lat: number | null = null;
    let lng: number | null = null;
    const urlCoords = websiteUrl.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (urlCoords) {
      lat = parseFloat(urlCoords[1]);
      lng = parseFloat(urlCoords[2]);
    } else {
      const q = encodeURIComponent(address || `${name}, New York`);
      try {
        const geoRes = await fetch(`https://openstreetmap.org{q}`);
        const geoData = await geoRes.json();
        if (geoData?.[0]) { lat = parseFloat(geoData[0].lat); lng = parseFloat(geoData[0].lon); }
      } catch {}
    }

    await supabase.from("shopping").insert([{
      name, address, neighborhood, category, price_level: priceLevel, website_url: websiteUrl, notes, lat, lng, is_shortlisted: true,
    }]);
    setWebsiteUrl(""); setName(""); setAddress(""); setNotes("");
    onRefresh();
  };

  const handleAddToSchedule = async (item: any) => {
    await supabase.from("schedule").insert([{
      day_title: targetDay, time_slot: targetHour, activity: `🛍️ ${item.name}`,
      notes: `${item.category} • ${item.address || item.neighborhood || ""} ${item.notes ? "• " + item.notes : ""}`.trim(),
      sort_order: parseInt(targetHour, 10),
    }]);
    setAssigningId(null);
    onRefresh();
  };

  const filtered = shopping.filter((s: any) => {
    const okArea = selectedAreas.length === 0 || selectedAreas.includes(s.neighborhood);
    const okCat = selectedCats.length === 0 || selectedCats.includes(s.category);
    return okArea && okCat;
  });

  return (
    <div>
      <form onSubmit={handleAdd} style={{ ...theme.card, marginBottom: "24px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 800 }}>🛍️ Προσθήκη Καταστήματος / Shopping</h3>
        <div style={{ display: "flex", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
          <input type="url" placeholder="Επικόλλησε URL (Google Maps ή site καταστήματος)..." value={websiteUrl} onChange={(e) => { setWebsiteUrl(e.target.value); if (e.target.value.startsWith("http")) autoFillFromUrl(e.target.value); }} style={{ ...theme.input, flex: 1, minWidth: "240px" }} />
          <button type="button" onClick={() => autoFillFromUrl(websiteUrl)} disabled={loadingUrl} style={{ ...theme.primaryBtn, background: "#0f172a" }}>{loadingUrl ? "⏳..." : "✨ Αυτόματη Συμπλήρωση"}</button>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1.5fr 2fr 1fr" : "1fr", gap: "10px", marginBottom: "12px" }}>
          <input type="text" placeholder="Όνομα καταστήματος *" required value={name} onChange={(e) => setName(e.target.value)} style={theme.input} />
          <input type="text" placeholder="Διεύθυνση" value={address} onChange={(e) => setAddress(e.target.value)} style={theme.input} />
          <select value={category} onChange={(e) => setCategory(e.target.value)} style={theme.input}>
            {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1fr 0.7fr 1.8fr auto" : "1fr", gap: "10px" }}>
          <select value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} style={theme.input}>{NEIGHBORHOODS.map((n) => <option key={n} value={n}>📍 {n}</option>)}</select>
          <select value={priceLevel} onChange={(e) => setPriceLevel(e.target.value)} style={theme.input}>{PRICES.map((p) => <option key={p} value={p}>💵 {p}</option>)}</select>
          <input type="text" placeholder="Σημειώσεις (π.χ. Δώρα, outlet, ώρες...)" value={notes} onChange={(e) => setNotes(e.target.value)} style={theme.input} />
          <button type="submit" style={theme.primaryBtn}>+ Αποθήκευση</button>
        </div>
      </form>

      <div style={{ ...theme.card, padding: "16px 20px", marginBottom: "22px", display: "flex", flexDirection: "column", gap: "10px" }}>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b" }}>Γειτονιές:</span>
          <button onClick={() => setSelectedAreas([])} style={{ padding: "5px 11px", borderRadius: "16px", border: "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: selectedAreas.length === 0 ? "#0f172a" : "#fff", color: selectedAreas.length === 0 ? "#fff" : "#475569" }}>Όλες</button>
          {NEIGHBORHOODS.map((area) => {
            const active = selectedAreas.includes(area);
            return <button key={area} onClick={() => toggleFilter(area, selectedAreas, setSelectedAreas)} style={{ padding: "5px 11px", borderRadius: "16px", border: active ? "1px solid #0284c7" : "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: active ? "#0284c7" : "#fff", color: active ? "#fff" : "#475569" }}>{active ? "✓ " : ""}{area}</button>;
          })}
        </div>
        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b" }}>Κατηγορίες:</span>
          <button onClick={() => setSelectedCats([])} style={{ padding: "5px 11px", borderRadius: "16px", border: "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: selectedCats.length === 0 ? "#0f172a" : "#fff", color: selectedCats.length === 0 ? "#fff" : "#475569" }}>Όλες</button>
          {CATEGORIES.map((cat) => {
            const active = selectedCats.includes(cat);
            return <button key={cat} onClick={() => toggleFilter(cat, selectedCats, setSelectedCats)} style={{ padding: "5px 11px", borderRadius: "16px", border: active ? "1px solid #0284c7" : "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: active ? "#0284c7" : "#fff", color: active ? "#fff" : "#475569" }}>{active ? "✓ " : ""}{cat}</button>;
          })}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "18px" }}>
        {filtered.map((s: any) => (
          <div key={s.id} style={theme.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", marginBottom: "10px", flexWrap: "wrap" }}>
              <span style={theme.tag}>📍 {s.neighborhood}</span>
              <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                <span style={{ background: "#fce7f3", color: "#9d174d", fontSize: "11px", fontWeight: 800, padding: "4px 10px", borderRadius: "10px" }}>{s.category}</span>
                <button onClick={async () => { await supabase.from("shopping").delete().eq("id", s.id); onRefresh(); }} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>🗑️</button>
              </div>
            </div>
            <h3 style={{ margin: "0 0 4px", fontSize: "18px", fontWeight: 800 }}>{s.name}</h3>
            {s.address && <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "8px" }}>🗺️ {s.address}</div>}
            {s.notes && <p style={{ fontSize: "13px", color: "#334155", background: "#f8fafc", padding: "8px 10px", borderRadius: "10px", margin: "0 0 12px" }}>📝 {s.notes}</p>}
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
              <button onClick={async () => { await supabase.from("shopping").update({ is_shortlisted: !s.is_shortlisted }).eq("id", s.id); onRefresh(); }} style={{ background: s.is_shortlisted ? "#fef3c7" : "#f1f5f9", color: s.is_shortlisted ? "#92400e" : "#475569", border: "none", borderRadius: "10px", padding: "8px 10px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                {s.is_shortlisted ? "⭐ Στον Χάρτη" : "☆ Shortlist"}
              </button>
              <button onClick={() => setAssigningId(assigningId === s.id ? null : s.id)} style={{ background: "#eff6ff", color: "#1d4ed8", border: "none", borderRadius: "10px", padding: "8px 10px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>📅 Πρόγραμμα</button>
              {s.website_url && <a href={s.website_url} target="_blank" rel="noopener noreferrer" style={{ background: "#0f172a", color: "#fff", textDecoration: "none", padding: "8px 10px", borderRadius: "10px", fontSize: "12px", fontWeight: 700 }}>🔗 URL ↗</a>}
            </div>
            {assigningId === s.id && (
              <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px dashed #cbd5e1", display: "flex", flexDirection: "column", gap: "8px" }}>
                <select value={targetDay} onChange={(e) => setTargetDay(e.target.value)} style={{ ...theme.input, padding: "8px", fontSize: "12px" }}>
                  {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                </select>
                <div style={{ display: "flex", gap: "8px" }}>
                  <input type="text" value={targetHour} onChange={(e) => setTargetHour(e.target.value)} placeholder="Ώρα" style={{ ...theme.input, padding: "8px", fontSize: "12px", width: "90px" }} />
                  <button onClick={() => handleAddToSchedule(s)} style={{ ...theme.primaryBtn, padding: "8px 14px", fontSize: "12px", flex: 1 }}>✓ Προσθήκη</button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
