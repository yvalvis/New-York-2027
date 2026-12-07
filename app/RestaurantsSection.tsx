"use client";
import React, { useState } from "react";
import { theme } from "./styles";
import { RestaurantsMap } from "./RestaurantsMap";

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
  const [address, setAddress] = useState("");
  const [rating, setRating] = useState("");
  const [neighborhood, setNeighborhood] = useState("Midtown");
  const [priceLevel, setPriceLevel] = useState("$$");
  const [mealTypes, setMealTypes] = useState<string[]>(["Dinner"]);
  const [notes, setNotes] = useState("");
  const [loadingUrl, setLoadingUrl] = useState(false);

  const [selectedAreas, setSelectedAreas] = useState<string[]>([]);
  const [selectedMeals, setSelectedMeals] = useState<string[]>([]);
  const [groupBy, setGroupBy] = useState<"none" | "area" | "meal">("area");
  const [viewMode, setViewMode] = useState<"list" | "map">("list");
  const [assigningId, setAssigningId] = useState<number | null>(null);
  const [targetDay, setTargetDay] = useState(DAYS[1]);
  const [targetHour, setTargetHour] = useState("20:00");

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
      if (data.rating) setRating(data.rating);
      if (data.price_level) setPriceLevel(data.price_level);
      if (data.neighborhood) setNeighborhood(data.neighborhood);
      if (Array.isArray(data.meal_types) && data.meal_types.length > 0) setMealTypes(data.meal_types);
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
        if (geoData?.[0]) {
          lat = parseFloat(geoData[0].lat);
          lng = parseFloat(geoData[0].lon);
        }
      } catch {}
    }

    await supabase.from("restaurants").insert([{
      name, address, neighborhood, rating, price_level: priceLevel, meal_types: mealTypes, website_url: websiteUrl, notes, lat, lng,
    }]);
    setWebsiteUrl(""); setName(""); setAddress(""); setRating(""); setNotes(""); setMealTypes(["Dinner"]);
    onRefresh();
  };

  const handleAddToSchedule = async (r: any) => {
    await supabase.from("schedule").insert([{
      day_title: targetDay,
      time_slot: targetHour,
      activity: `🍽️ ${r.name}`,
      notes: `${r.address || r.neighborhood || ""} ${r.price_level ? "• " + r.price_level : ""} ${r.notes ? "• " + r.notes : ""}`.trim(),
      linked_restaurant_id: r.id,
      sort_order: parseInt(targetHour, 10),
    }]);
    setAssigningId(null);
    onRefresh();
  };

  const filtered = restaurants.filter((r: any) => {
    const okArea = selectedAreas.length === 0 || selectedAreas.includes(r.neighborhood);
    const okMeal = selectedMeals.length === 0 || (Array.isArray(r.meal_types) && r.meal_types.some((m: string) => selectedMeals.includes(m)));
    return okArea && okMeal;
  });

  const renderCard = (r: any) => (
    <div key={r.id} style={theme.card}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "6px", marginBottom: "10px", flexWrap: "wrap" }}>
        <span style={theme.tag}>📍 {r.neighborhood || "NYC"}</span>
        <div style={{ display: "flex", gap: "6px", alignItems: "center" }}>
          <span style={{ background: "#dcfce7", color: "#166534", fontSize: "12px", fontWeight: 800, padding: "4px 10px", borderRadius: "10px" }}>{r.price_level || "$$"}</span>
          {r.rating && <span style={{ background: "#fef3c7", color: "#92400e", fontSize: "12px", fontWeight: 800, padding: "4px 10px", borderRadius: "10px" }}>⭐ {r.rating}</span>}
          <button onClick={async () => { await supabase.from("restaurants").delete().eq("id", r.id); onRefresh(); }} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>🗑️</button>
        </div>
      </div>
      <h3 style={{ margin: "0 0 4px", fontSize: "18px", fontWeight: 800 }}>{r.name}</h3>
      {r.address && <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "8px" }}>🗺️ {r.address}</div>}
      <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", marginBottom: "10px" }}>
        {(r.meal_types || []).map((m: string) => (
          <span key={m} style={{ background: "#f1f5f9", color: "#334155", fontSize: "11px", fontWeight: 700, padding: "3px 10px", borderRadius: "12px" }}>{m}</span>
        ))}
      </div>
      {r.notes && <p style={{ fontSize: "13px", color: "#334155", background: "#f8fafc", padding: "8px 10px", borderRadius: "10px", margin: "0 0 12px" }}>📝 {r.notes}</p>}
      <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
        {r.website_url && <a href={r.website_url} target="_blank" rel="noopener noreferrer" style={{ background: "#0f172a", color: "#fff", textDecoration: "none", padding: "8px 12px", borderRadius: "10px", fontSize: "12px", fontWeight: 700 }}>🔗 Άνοιγμα URL ↗</a>}
        <button onClick={() => setAssigningId(assigningId === r.id ? null : r.id)} style={{ background: "#eff6ff", color: "#1d4ed8", border: "none", borderRadius: "10px", padding: "8px 12px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>📅 Στο Πρόγραμμα</button>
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
  const groupedSections: { title: string; items: any[] }[] = [];
  if (groupBy === "area") {
    NEIGHBORHOODS.forEach((area) => {
      const items = filtered.filter((r: any) => (r.neighborhood || "Midtown") === area);
      if (items.length > 0) groupedSections.push({ title: `📍 ${area}`, items });
    });
  } else if (groupBy === "meal") {
    MEAL_OPTIONS.forEach((meal) => {
      const items = filtered.filter((r: any) => Array.isArray(r.meal_types) && r.meal_types.includes(meal));
      if (items.length > 0) groupedSections.push({ title: `🍴 ${meal}`, items });
    });
  } else {
    groupedSections.push({ title: `Όλα τα Εστιατόρια (${filtered.length})`, items: filtered });
  }

  return (
    <div>
      <form onSubmit={handleAdd} style={{ ...theme.card, marginBottom: "24px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 800 }}>🍽️ Καταχώριση Εστιατορίου (Auto-Fill από URL)</h3>
        <div style={{ display: "flex", gap: "10px", marginBottom: "12px", flexWrap: "wrap" }}>
          <input type="url" placeholder="Επικόλλησε εδώ το URL (Google Maps, TripAdvisor ή site)..." value={websiteUrl} onChange={(e) => { setWebsiteUrl(e.target.value); if (e.target.value.startsWith("http")) autoFillFromUrl(e.target.value); }} style={{ ...theme.input, flex: 1, minWidth: "240px" }} />
          <button type="button" onClick={() => autoFillFromUrl(websiteUrl)} disabled={loadingUrl} style={{ ...theme.primaryBtn, background: "#0f172a" }}>{loadingUrl ? "⏳ Ανάγνωση..." : "✨ Αυτόματη Συμπλήρωση"}</button>
        </div>

        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1.5fr 2fr 0.7fr" : "1fr", gap: "10px", marginBottom: "12px" }}>
          <input type="text" placeholder="Όνομα εστιατορίου *" required value={name} onChange={(e) => setName(e.target.value)} style={theme.input} />
          <input type="text" placeholder="Διεύθυνση" value={address} onChange={(e) => setAddress(e.target.value)} style={theme.input} />
          <input type="text" placeholder="⭐ Rating" value={rating} onChange={(e) => setRating(e.target.value)} style={theme.input} />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: "8px", alignItems: "center", marginBottom: "12px" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b" }}>Είδος:</span>
          {MEAL_OPTIONS.map((m) => (
            <button type="button" key={m} onClick={() => toggleFilter(m, mealTypes, setMealTypes)} style={{ padding: "6px 12px", borderRadius: "20px", border: "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: mealTypes.includes(m) ? "#0f172a" : "#f8fafc", color: mealTypes.includes(m) ? "#fff" : "#475569" }}>{m}</button>
          ))}
        </div>

        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1fr 0.7fr 1.8fr auto" : "1fr", gap: "10px" }}>
          <select value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} style={theme.input}>
            {NEIGHBORHOODS.map((n) => <option key={n} value={n}>📍 {n}</option>)}
          </select>
          <select value={priceLevel} onChange={(e) => setPriceLevel(e.target.value)} style={theme.input}>
            {PRICES.map((p) => <option key={p} value={p}>💵 {p}</option>)}
          </select>
          <input type="text" placeholder="Οι σημειώσεις σου..." value={notes} onChange={(e) => setNotes(e.target.value)} style={theme.input} />
          <button type="submit" style={theme.primaryBtn}>+ Αποθήκευση</button>
        </div>
      </form>

      <div style={{ ...theme.card, padding: "16px 20px", marginBottom: "22px", display: "flex", flexDirection: "column", gap: "12px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px" }}>
          <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
            <button onClick={() => setViewMode("list")} style={{ padding: "7px 14px", borderRadius: "10px", border: "none", fontSize: "12px", fontWeight: 800, cursor: "pointer", background: viewMode === "list" ? "#0f172a" : "#f1f5f9", color: viewMode === "list" ? "#fff" : "#334155" }}>📋 Κάρτες</button>
            <button onClick={() => setViewMode("map")} style={{ padding: "7px 14px", borderRadius: "10px", border: "none", fontSize: "12px", fontWeight: 800, cursor: "pointer", background: viewMode === "map" ? "#0284c7" : "#f1f5f9", color: viewMode === "map" ? "#fff" : "#334155" }}>🗺️ Χάρτης με Πινέζες</button>
          </div>

          {viewMode === "list" && (
            <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
              <span style={{ fontSize: "12px", fontWeight: 800, color: "#64748b" }}>Ομαδοποίηση:</span>
              {[{ id: "area", label: "📍 Γειτονιά" }, { id: "meal", label: "🍴 Είδος" }, { id: "none", label: "Όλα" }].map((g) => (
                <button key={g.id} onClick={() => setGroupBy(g.id as any)} style={{ padding: "6px 12px", borderRadius: "10px", border: "none", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: groupBy === g.id ? "#0284c7" : "#f1f5f9", color: groupBy === g.id ? "#fff" : "#334155" }}>{g.label}</button>
              ))}
            </div>
          )}
        </div>

        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b" }}>Γειτονιές:</span>
          <button onClick={() => setSelectedAreas([])} style={{ padding: "5px 11px", borderRadius: "16px", border: "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: selectedAreas.length === 0 ? "#0f172a" : "#fff", color: selectedAreas.length === 0 ? "#fff" : "#475569" }}>Όλες</button>
          {NEIGHBORHOODS.map((area) => {
            const active = selectedAreas.includes(area);
            return (
              <button key={area} onClick={() => toggleFilter(area, selectedAreas, setSelectedAreas)} style={{ padding: "5px 11px", borderRadius: "16px", border: active ? "1px solid #0284c7" : "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: active ? "#0284c7" : "#fff", color: active ? "#fff" : "#475569" }}>
                {active ? "✓ " : ""}{area}
              </button>
            );
          })}
        </div>

        <div style={{ display: "flex", gap: "6px", flexWrap: "wrap", alignItems: "center" }}>
          <span style={{ fontSize: "12px", fontWeight: 700, color: "#64748b" }}>Είδη:</span>
          <button onClick={() => setSelectedMeals([])} style={{ padding: "5px 11px", borderRadius: "16px", border: "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: selectedMeals.length === 0 ? "#0f172a" : "#fff", color: selectedMeals.length === 0 ? "#fff" : "#475569" }}>Όλα</button>
          {MEAL_OPTIONS.map((meal) => {
            const active = selectedMeals.includes(meal);
            return (
              <button key={meal} onClick={() => toggleFilter(meal, selectedMeals, setSelectedMeals)} style={{ padding: "5px 11px", borderRadius: "16px", border: active ? "1px solid #0284c7" : "1px solid #cbd5e1", fontSize: "12px", fontWeight: 700, cursor: "pointer", background: active ? "#0284c7" : "#fff", color: active ? "#fff" : "#475569" }}>
                {active ? "✓ " : ""}{meal}
              </button>
            );
          })}
        </div>
      </div>

      {viewMode === "map" ? (
        <RestaurantsMap restaurants={filtered} />
      ) : (
        groupedSections.map((sec) => (
          <div key={sec.title} style={{ marginBottom: "28px" }}>
            <h3 style={{ fontSize: "19px", fontWeight: 800, color: "#0f172a", margin: "0 0 14px", paddingBottom: "8px", borderBottom: "2px solid #e2e8f0" }}>
              {sec.title} <span style={{ fontSize: "13px", color: "#64748b", fontWeight: 600 }}>({sec.items.length})</span>
            </h3>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "18px" }}>
              {sec.items.map(renderCard)}
            </div>
          </div>
        ))
      )}
    </div>
  );
}
