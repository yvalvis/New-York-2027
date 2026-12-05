"use client";
import React, { useState } from "react";
import { theme } from "./styles";

export function TravelersTab({ travelers, supabase, onRefresh, isDesktop }: any) {
  const [passports, setPassports] = useState<{ [key: number]: string }>({});
  const [savedId, setSavedId] = useState<number | null>(null);

  const savePassport = async (id: number, currentVal: string) => {
    const valToSave = passports[id] !== undefined ? passports[id] : currentVal;
    await supabase.from("travelers").update({ passport_number: valToSave }).eq("id", id);
    setSavedId(id);
    setTimeout(() => setSavedId(null), 2000);
    onRefresh();
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "20px" }}>
      {travelers.map((tr: any) => (
        <div key={tr.id} style={theme.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div style={{ width: "42px", height: "42px", borderRadius: "50%", background: "linear-gradient(135deg, #0284c7, #2563eb)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800 }}>{tr.full_name[0]}</div>
              <div>
                <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>{tr.full_name}</h3>
                <span style={{ fontSize: "12px", color: "#64748b" }}>eTicket: {tr.eticket_number}</span>
              </div>
            </div>
            <span style={theme.tag}>{tr.role_label}</span>
          </div>
          <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "14px", fontSize: "13px", lineHeight: 1.8, marginBottom: "12px" }}>
            <div><strong>🛫 Μετάβαση (ATH → EWR):</strong> {tr.seat_outbound}</div>
            <div><strong>🛬 Επιστροφή (EWR → ATH):</strong> {tr.seat_return}</div>
            <div><strong>🧳 Αποσκευές:</strong> {tr.baggage_info}</div>
            <div><strong>🛂 Κατάσταση ESTA:</strong> {tr.esta_status}</div>
          </div>
          <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
            <input
              type="text"
              placeholder="Αριθμός Διαβατηρίου..."
              value={passports[tr.id] !== undefined ? passports[tr.id] : (tr.passport_number || "")}
              onChange={(e) => setPassports({ ...passports, [tr.id]: e.target.value })}
              style={{ ...theme.input, padding: "10px 12px", fontSize: "13px" }}
            />
            <button onClick={() => savePassport(tr.id, tr.passport_number)} style={{ ...theme.primaryBtn, padding: "10px 16px", fontSize: "13px" }}>
              {savedId === tr.id ? "✓ Αποθηκεύτηκε" : "Αποθήκευση"}
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}

export function AccommodationTab({ accommodation }: any) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
      {accommodation.map((acc: any) => (
        <div key={acc.id} style={theme.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
            <span style={theme.tag}>🏨 Διαμονή</span>
            {acc.confirmation_code && <span style={theme.codePill}>Κωδικός: {acc.confirmation_code}</span>}
          </div>
          <h3 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: 800 }}>{acc.property_name}</h3>
          <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#475569" }}>📍 <strong>Διεύθυνση:</strong> {acc.address}</p>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "12px", background: "#f8fafc", padding: "14px", borderRadius: "14px", fontSize: "13px", marginBottom: "16px" }}>
            <div><strong>🔑 Check-in:</strong> {acc.check_in}</div>
            <div><strong>🚪 Check-out:</strong> {acc.check_out}</div>
            {acc.wifi_details && <div><strong>📶 Wi-Fi:</strong> {acc.wifi_details}</div>}
          </div>
          {acc.notes && <p style={{ fontSize: "14px", color: "#334155", margin: "0 0 16px" }}>{acc.notes}</p>}
          {acc.map_embed_url && (
            <iframe
              src={acc.map_embed_url}
              width="100%"
              height="320"
              style={{ border: 0, borderRadius: "16px" }}
              loading="lazy"
            />
          )}
        </div>
      ))}
    </div>
  );
}

export function ScheduleTab({ schedule, ideas, supabase, onRefresh, isDesktop }: any) {
  const [editingDay, setEditingDay] = useState<string | null>(null);
  const [timeSlot, setTimeSlot] = useState("12:00");
  const [activity, setActivity] = useState("");
  const [notes, setNotes] = useState("");
  const [linkedIdeaId, setLinkedIdeaId] = useState("");

  const grouped = schedule.reduce((acc: any, item: any) => {
    if (!acc[item.day_title]) acc[item.day_title] = [];
    acc[item.day_title].push(item);
    return acc;
  }, {});

  const handleAddActivity = async (e: React.FormEvent, dayTitle: string) => {
    e.preventDefault();
    if (!activity.trim()) return;
    await supabase.from("schedule").insert([{
      day_title: dayTitle,
      time_slot: timeSlot,
      activity,
      notes,
      linked_idea_id: linkedIdeaId ? Number(linkedIdeaId) : null,
      sort_order: 10,
    }]);
    setActivity("");
    setNotes("");
    setLinkedIdeaId("");
    setEditingDay(null);
    onRefresh();
  };

  const handleDelete = async (id: number) => {
    await supabase.from("schedule").delete().eq("id", id);
    onRefresh();
  };

  return (
    <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "20px" }}>
      {Object.keys(grouped).map((dayTitle) => (
        <div key={dayTitle} style={theme.card}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #f1f5f9", paddingBottom: "10px", marginBottom: "16px" }}>
            <h3 style={{ margin: 0, color: "#0284c7", fontSize: "17px", fontWeight: 800 }}>{dayTitle}</h3>
            <button onClick={() => setEditingDay(editingDay === dayTitle ? null : dayTitle)} style={{ background: "#eff6ff", color: "#1d4ed8", border: "none", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
              {editingDay === dayTitle ? "✕ Κλείσιμο" : "+ Προσθήκη"}
            </button>
          </div>

          {editingDay === dayTitle && (
            <form onSubmit={(e) => handleAddActivity(e, dayTitle)} style={{ background: "#f8fafc", padding: "14px", borderRadius: "14px", marginBottom: "16px", display: "flex", flexDirection: "column", gap: "8px" }}>
              <div style={{ display: "flex", gap: "8px" }}>
                <input type="text" value={timeSlot} onChange={(e) => setTimeSlot(e.target.value)} placeholder="Ώρα (π.χ. 13:30)" style={{ ...theme.input, width: "100px", padding: "8px" }} />
                <input type="text" value={activity} onChange={(e) => setActivity(e.target.value)} placeholder="Τίτλος δραστηριότητας..." required style={{ ...theme.input, padding: "8px" }} />
              </div>
              <input type="text" value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Σημειώσεις (προαιρετικό)" style={{ ...theme.input, padding: "8px" }} />
              <select value={linkedIdeaId} onChange={(e) => setLinkedIdeaId(e.target.value)} style={{ ...theme.input, padding: "8px" }}>
                <option value="">🔗 Σύνδεση με Εστιατόριο / Πρόταση (προαιρετικό)</option>
                {ideas.map((idea: any) => (
                  <option key={idea.id} value={idea.id}>💡 {idea.title} ({idea.note})</option>
                ))}
              </select>
              <button type="submit" style={{ ...theme.primaryBtn, padding: "9px" }}>Αποθήκευση στο Πρόγραμμα</button>
            </form>
          )}

          {grouped[dayTitle].map((item: any) => {
            const linkedIdea = ideas.find((i: any) => i.id === item.linked_idea_id);
            return (
              <div key={item.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: "10px", marginBottom: "14px", paddingLeft: "12px", borderLeft: "3px solid #38bdf8" }}>
                <div style={{ display: "flex", gap: "12px" }}>
                  <span style={{ fontSize: "12px", fontWeight: 800, color: "#0284c7", minWidth: "46px" }}>{item.time_slot}</span>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "15px" }}>{item.activity}</div>
                    {item.notes && <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>{item.notes}</div>}
                    {linkedIdea && (
                      <div style={{ display: "inline-block", marginTop: "6px", background: "#fef3c7", color: "#92400e", padding: "3px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>
                        🍽️ Συνδεδεμένο: {linkedIdea.title}
                      </div>
                    )}
                  </div>
                </div>
                <button onClick={() => handleDelete(item.id)} title="Διαγραφή" style={{ background: "transparent", border: "none", color: "#94a3b8", cursor: "pointer", fontSize: "14px" }}>🗑️</button>
              </div>
            );
          })}
        </div>
      ))}
    </div>
  );
}
