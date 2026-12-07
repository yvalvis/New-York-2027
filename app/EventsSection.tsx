"use client";
import React, { useState } from "react";
import { theme } from "./styles";

const DAYS = [
  "Ημέρα 1 • Σάββατο 22 Μαΐου", "Ημέρα 2 • Κυριακή 23 Μαΐου", "Ημέρα 3 • Δευτέρα 24 Μαΐου",
  "Ημέρα 4 • Τρίτη 25 Μαΐου", "Ημέρα 5 • Τετάρτη 26 Μαΐου", "Ημέρα 6 • Πέμπτη 27 Μαΐου",
  "Ημέρα 7 • Παρασκευή 28 Μαΐου", "Ημέρα 8 • Σάββατο 29 Μαΐου",
];

export function EventsTab({ ideas = [], userName, supabase, onRefresh, isDesktop }: any) {
  const [title, setTitle] = useState("");
  const [note, setNote] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);

  const [assigningId, setAssigningId] = useState<number | null>(null);
  const [targetDay, setTargetDay] = useState(DAYS[1]);
  const [targetHour, setTargetHour] = useState("11:00");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setSaving(true);

    let lat: number | null = null;
    let lng: number | null = null;
    const q = encodeURIComponent(address.trim() || `${title}, New York`);
    try {
      const res = await fetch(`https://openstreetmap.org{q}`);
      const data = await res.json();
      if (data?.[0]) {
        lat = parseFloat(data[0].lat);
        lng = parseFloat(data[0].lon);
      }
    } catch {}

    await supabase.from("ideas").insert([{
      title,
      author: userName,
      note,
      address,
      lat,
      lng,
      is_confirmed: false,
      photo_url: "https://unsplash.com",
      votes: 1,
    }]);

    setTitle(""); setNote(""); setAddress(""); setSaving(false);
    onRefresh();
  };

  const handleAddToSchedule = async (ev: any) => {
    await supabase.from("schedule").insert([{
      day_title: targetDay,
      time_slot: targetHour,
      activity: `🎟️ ${ev.title}`,
      notes: `${ev.address || ""} ${ev.note ? "• " + ev.note : ""}`.trim(),
      linked_idea_id: ev.id,
      sort_order: parseInt(targetHour, 10),
    }]);
    setAssigningId(null);
    onRefresh();
  };

  return (
    <div>
      <form onSubmit={handleAdd} style={{ ...theme.card, marginBottom: "24px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: "18px", fontWeight: 800 }}>💡 Νέα Ιδέα / Event / Αξιοθέατο</h3>
        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1.3fr 1.5fr 1.5fr auto" : "1fr", gap: "10px" }}>
          <input type="text" placeholder="Τίτλος (π.χ. Top of the Rock, Broadway...)" required value={title} onChange={(e) => setTitle(e.target.value)} style={theme.input} />
          <input type="text" placeholder="Διεύθυνση / Περιοχή (για τον χάρτη)" value={address} onChange={(e) => setAddress(e.target.value)} style={theme.input} />
          <input type="text" placeholder="Περιγραφή / Σημειώσεις" value={note} onChange={(e) => setNote(e.target.value)} style={theme.input} />
          <button type="submit" disabled={saving} style={theme.primaryBtn}>{saving ? "⏳..." : "+ Προσθήκη"}</button>
        </div>
      </form>

      <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "20px" }}>
        {ideas.map((ev: any) => (
          <div key={ev.id} style={{ ...theme.card, padding: 0, overflow: "hidden", border: ev.is_confirmed ? "2px solid #7c3aed" : "1px solid #e2e8f0" }}>
            <img src={ev.photo_url} alt={ev.title} style={{ width: "100%", height: "160px", objectFit: "cover" }} />
            <div style={{ padding: "16px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "6px" }}>
                <span style={{ ...theme.tag, background: ev.is_confirmed ? "#f3e8ff" : "#f1f5f9", color: ev.is_confirmed ? "#6b21a8" : "#475569" }}>
                  {ev.is_confirmed ? "✅ Οριστικοποιημένο" : "💡 Πρόταση"}
                </span>
                <button onClick={async () => { await supabase.from("ideas").delete().eq("id", ev.id); onRefresh(); }} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>🗑️</button>
              </div>

              <h3 style={{ margin: "0 0 4px", fontSize: "18px", fontWeight: 800 }}>{ev.title}</h3>
              {ev.address && <div style={{ fontSize: "12px", color: "#64748b", marginBottom: "6px" }}>📍 {ev.address}</div>}
              {ev.note && <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#475569" }}>{ev.note}</p>}

              <div style={{ display: "flex", gap: "6px", flexWrap: "wrap" }}>
                <button
                  onClick={async () => { await supabase.from("ideas").update({ is_confirmed: !ev.is_confirmed }).eq("id", ev.id); onRefresh(); }}
                  style={{ background: ev.is_confirmed ? "#7c3aed" : "#f3e8ff", color: ev.is_confirmed ? "#fff" : "#6b21a8", border: "none", borderRadius: "10px", padding: "7px 11px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
                >
                  {ev.is_confirmed ? "🗺️ Στον Χάρτη ✓" : "✅ Οριστικοποίηση"}
                </button>
                <button
                  onClick={() => setAssigningId(assigningId === ev.id ? null : ev.id)}
                  style={{ background: "#eff6ff", color: "#1d4ed8", border: "none", borderRadius: "10px", padding: "7px 11px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}
                >
                  📅 Στο Πρόγραμμα
                </button>
                <button
                  onClick={async () => { await supabase.from("ideas").update({ votes: (ev.votes || 0) + 1 }).eq("id", ev.id); onRefresh(); }}
                  style={{ background: "#f8fafc", color: "#334155", border: "1px solid #cbd5e1", borderRadius: "10px", padding: "7px 10px", fontSize: "12px", fontWeight: 800, cursor: "pointer" }}
                >
                  ▲ {ev.votes || 0}
                </button>
              </div>

              {assigningId === ev.id && (
                <div style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px dashed #cbd5e1", display: "flex", flexDirection: "column", gap: "8px" }}>
                  <select value={targetDay} onChange={(e) => setTargetDay(e.target.value)} style={{ ...theme.input, padding: "8px", fontSize: "12px" }}>
                    {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
                  </select>
                  <div style={{ display: "flex", gap: "8px" }}>
                    <input type="text" value={targetHour} onChange={(e) => setTargetHour(e.target.value)} placeholder="Ώρα (11:00)" style={{ ...theme.input, padding: "8px", fontSize: "12px", width: "90px" }} />
                    <button onClick={() => handleAddToSchedule(ev)} style={{ ...theme.primaryBtn, padding: "8px 14px", fontSize: "12px", flex: 1 }}>✓ Προσθήκη</button>
                  </div>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
