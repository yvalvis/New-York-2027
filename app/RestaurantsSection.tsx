"use client";
import React, { useState } from "react";
import { theme } from "./styles";

const MEAL_OPTIONS = ["Πρωινό", "Brunch", "Streetfood", "Lunch", "Dinner"];
const NEIGHBORHOODS = ["NJ / Hoboken", "Midtown", "West", "East", "Downtown", "Brooklyn"];
const PRICES = ["$", "$$", "$$$", "$$$$"];
const DAYS = [
  "Ημέρα 1 • Σάββατο 22 Μαΐου", "Ημέρα 2 • Κυριακή 23 Μαΐου", "Ημέρα 3 • Δευτέρα 24 Μαΐου",
  "Ημέρα 4 • Τρίτη 25 Μαΐου", "Ημέρα 5 • Τετάρτη 26 Μαΐου", "Ημέρα 6 • Πέμπτη 27 Μαΐου",
  "Ημέρα 7 • Παρασκευή 28 Μαΐου", "Ημέρα 8 • Σάββατο 29 Μαΐου",
];

export function RestaurantsTab({ restaurants = [], supabase, onRefresh, isDesktop }: any) {
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [name, setName] = useState("");
  const [rating, setRating] = useState("");
  const [neighborhood, setNeighborhood] = useState("Midtown");
  const [priceLevel, setPriceLevel] = useState("$$");
  const [mealTypes, setMealTypes] = useState<string[]>(["Dinner"]);
  const [notes, setNotes] = useState("");

  const [filterArea, setFilterArea] = useState("Όλα");
  const [filterMeal, setFilterMeal] = useState("Όλα");
  const [assigningId, setAssigningId] = useState<number | null>(null);
  const [targetDay, setTargetDay] = useState(DAYS[1]);
  const [targetHour, setTargetHour] = useState("20:00");

  const handleUrlPaste = (url: string) => {
    setWebsiteUrl(url);
    if (!name.trim()) {
      const gMatch = url.match(/\/maps\/place\/([^/@?]+)/);
      const tMatch = url.match(/Restaurant_Review-[^-]+-[^-]+-([^-]+)-/);
      if (gMatch) setName(decodeURIComponent(gMatch[1].replace(/\+/g, " ")));
      else if (tMatch) setName(decodeURIComponent(tMatch[1].replace(/_/g, " ")));
    }
  };

  const toggleMeal = (m: string) => {
    setMealTypes((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  };

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await supabase.from("restaurants").insert([{
      name, neighborhood, rating, price_level: priceLevel, meal_types: mealTypes, website_url: websiteUrl, notes,
    }]);
    setWebsiteUrl(""); setName(""); setRating(""); setNotes(""); setMealTypes(["Dinner"]);
    onRefresh();
  };

  const handleAddToSchedule = async (r: any) => {
    await supabase.from("schedule").insert([{
      day_title: targetDay,
      time_slot: targetHour,
      activity: `🍽️ ${r.name}`,
      notes: `${r.neighborhood || ""} ${r.price_level ? "• " + r.price_level : ""} ${r.notes ? "• " + r.notes : ""}`.trim(),
      linked_restaurant_id: r.id,
      sort_order: parseInt(targetHour, 10),
    }]);
    setAssigningId(null);
    onRefresh();
  };

  const filtered = restaurants.filter((r: any) => {
    const okArea = filterArea === "Όλα" || r.neighborhood === filterArea;
    const okMeal = filterMeal === "Όλα" || (Array.isArray(r.meal_types) && r.meal_types.includes(filterMeal));
    return okArea && okMeal;
  });

  return (
    <div>
      <form onSubmit={handleAdd} style={{ ...theme.card, marginBottom: "24px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 800 }}>🍽️ Νέο Εστιατόριο / Café (Google Maps ή TripAdvisor)</h3>
        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "2fr 1.5fr 0.7fr" : "1fr", gap: "10px", marginBottom: "12px" }}>
          <input type="url" placeholder="1. Επικόλλησε link Google Maps ή TripAdvisor..." value={websiteUrl} onChange={(e) => handleUrlPaste(e.target.value)} style={theme.input} />
          <input type="text" placeholder="2. Όνομα εστιατορίου *" required value={name} onChange={(e) => setName(e.target.value)} style={theme.input} />
          <input type="text" placeholder="⭐ Rating (π.χ. 4.8)" value={rating} onChange={(e) => setRating(e.target.value)} style={theme.input} />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "12px" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b" }}>Γεύμα:</span>
          {MEAL_OPTIONS.map((m) => (
            <button type="button" key={m} onClick={() => toggleMeal(m)} style={{ padding: "6px 12px", borderRadius: "20px", border: "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: mealTypes.includes(m) ? "#0f172a" : "#f8fafc", color: mealTypes.includes(m) ? "#fff" : "#475569" }}>
              {m}
            </button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1fr 0.7fr 1.8fr auto" : "1fr", gap: "10px" }}>
          <select value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} style={theme.input}>
            {NEIGHBORHOODS.map((n) => <option key={n} value={n}>📍 {n}</option>)}
          </select>
          <select value={priceLevel} onChange={(e) => setPriceLevel(e.target.value)} style={theme.input}>
            {PRICES.map((p) => <option key={p} value={p}>💵 {p}</option>)}
          </select>
          <input type="text" placeholder="Σημειώσεις / τι να δοκιμάσουμε..." value={notes} onChange={(e) => setNotes(e.target.value)} style={theme.input} />
          <button type="submit" style={theme.primaryBtn}>+ Αποθήκευση</button>
        </div>
      </form>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginBottom: "18px", alignItems: "center" }}>
        <span style={{ fontSize: "13px", fontWeight: 700 }}>Φίλτρα:</span>
        <select value={filterArea} onChange={(e) => setFilterArea(e.target.value)} style={{ ...theme.input, width: "auto", padding: "8px 12px" }}>
          <option value="Όλα">📍 Όλες οι γειτονιές</option>
          {NEIGHBORHOODS.map((n) => <option key={n} value={n}>{n}</option>)}
        </select>
        <select value={filterMeal} onChange={(e) => setFilterMeal(e.target.value)} style={{ ...theme.input, width: "auto", padding: "8px 12px" }}>
          <option value="Όλα">🍴 Όλα τα γεύματα</option>
          {MEAL_OPTIONS.map((m) => <option key={m} value={m}>{m}</option>)}
        </select>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "18px" }}>
        {filtered.map((r: any) => {
          const isTrip = (r.website_url || "").includes("tripadvisor");
          return (
            <div key={r.id} style={theme.card}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", marginBottom: "10px", flexWrap: "wrap" }}>
                <span style={theme.tag}>📍 {r.neighborhood || "NYC"}</span>
                <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
                  <span style={{ background: "#dcfce7", color: "#166534", fontSize: "12px", fontWeight: 800, padding: "4px 10px", borderRadius: "10px" }}>{r.price_level || "$$"}</span>
                  {r.rating && <span style={{ background: "#fef3c7", color: "#92400e", fontSize: "12px", fontWeight: 800, padding: "4px 10px", borderRadius: "10px" }}>⭐ {r.rating}</span>}
                  <button onClick={async () => { await supabase.from("restaurants").delete().eq("id", r.id); onRefresh(); }} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>🗑️</button>
                </div>
              </div>

              <h3 style={{ margin: "0 0 8px", fontSize: "18px", fontWeight: 800 }}>{r.name}</h3>
              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
                {(r.meal_types || []).map((m: string) => (
                  <span key={m} style={{ background: "#f1f5f9", color: "#334155", fontSize: "11px", fontWeight: 700, padding: "3px 10px", borderRadius: "12px" }}>{m}</span>
                ))}
              </div>
              {r.notes && <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 14px" }}>{r.notes}</p>}

              <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
                {r.website_url && (
                  <a href={r.website_url} target="_blank" rel="noopener noreferrer" style={{ background: "#0f172a", color: "#fff", textDecoration: "none", padding: "8px 12px", borderRadius: "10px", fontSize: "12px", fontWeight: 700 }}>
                    {isTrip ? "🦉 TripAdvisor ↗" : "🗺️ Google / Site ↗"}
                  </a>
                )}
                <button onClick={() => setAssigningId(assigningId === r.id ? null : r.id)} style={{ background: "#eff6ff", color: "#1d4ed8", border: "none", borderRadius: "10px", padding: "8px 12px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                  📅 Στο Πρόγραμμα
                </button>
              </div>

              {assigningId === r.id && (
                <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px dashed #cbd5e1", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <select value={targetDay} onChange={(e) => setTargetDay(e.target.value)} style={{ ...theme.input, padding: "8px", fontSize: "12px" }}>
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input type="text" value={targetHour} onChange={(e) => setTargetHour(e.target.value)} placeholder="Ώρα (20:00)" style={{ ...theme.input, padding: "8px", fontSize: "12px", width: "90px" }} />
                    <button onClick={() => handleAddToSchedule(r)} style={{ ...theme.primaryBtn, padding: "8px 14px", fontSize: "12px", flex: 1 }}>✓ Προσθήκη</button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
