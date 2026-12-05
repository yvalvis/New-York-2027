"use client";
import React, { useState } from "react";
import { theme } from "./styles";

const HOURS_24 = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, "0")}:00`);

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
              <div><h3 style={{ margin: 0, fontSize: "18px", fontWeight: 800 }}>{tr.full_name}</h3><span style={{ fontSize: "12px", color: "#64748b" }}>eTicket: {tr.eticket_number}</span></div>
            </div>
            <span style={theme.tag}>{tr.role_label}</span>
          </div>
          <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "14px", fontSize: "13px", lineHeight: 1.8, marginBottom: "12px" }}>
            <div><strong>🛫 Μετάβαση:</strong> {tr.seat_outbound}</div>
            <div><strong>🛬 Επιστροφή:</strong> {tr.seat_return}</div>
            <div><strong>🧳 Αποσκευές:</strong> {tr.baggage_info}</div>
            <div><strong>🛂 ESTA:</strong> {tr.esta_status}</div>
          </div>
          <div style={{ display: "flex", gap: "8px" }}>
            <input type="text" placeholder="Αριθμός Διαβατηρίου..." value={passports[tr.id] !== undefined ? passports[tr.id] : (tr.passport_number || "")} onChange={(e) => setPassports({ ...passports, [tr.id]: e.target.value })} style={{ ...theme.input, padding: "10px 12px" }} />
            <button onClick={() => savePassport(tr.id, tr.passport_number)} style={{ ...theme.primaryBtn, padding: "10px 16px" }}>{savedId === tr.id ? "✓ Έτοιμο" : "Αποθήκευση"}</button>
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
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "10px", marginBottom: "12px" }}>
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
        <div style={{ display: "flex", gap: "12px", flexWrap: "wrap", marginTop: "8px" }}>
  <a
    href="https://google.com/maps/place/103+Garden+St,+Hoboken,+NJ+07030"
    target="_blank"
    rel="noopener noreferrer"
    style={{ ...theme.primaryBtn, textDecoration: "none", display: "inline-flex", alignItems: "center", gap: "8px" }}
  >
    📍 Άνοιγμα τοποθεσίας στο Google Maps ↗
  </a>
  <a
    href="https://google.com/maps/dir/103+Garden+St,+Hoboken,+NJ+07030/Hoboken+Terminal,+Hoboken,+NJ"
    target="_blank"
    rel="noopener noreferrer"
    style={{ background: "#0f172a", color: "#fff", textDecoration: "none", padding: "13px 20px", borderRadius: "12px", fontSize: "14px", fontWeight: 700, display: "inline-flex", alignItems: "center", gap: "8px" }}
  >
    🚇 Διαδρομή προς σταθμό Hoboken (PATH / Ferry) ↗
  </a>
</div>


        </div>
      ))}
    </div>
  );
}

export function RestaurantsTab({ restaurants, supabase, onRefresh, isDesktop }: any) {
  const [name, setName] = useState("");
  const [neighborhood, setNeighborhood] = useState("");
  const [cuisine, setCuisine] = useState("");
  const [websiteUrl, setWebsiteUrl] = useState("");
  const [notes, setNotes] = useState("");

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    await supabase.from("restaurants").insert([{ name, neighborhood, cuisine, website_url: websiteUrl, notes }]);
    setName(""); setNeighborhood(""); setCuisine(""); setWebsiteUrl(""); setNotes("");
    onRefresh();
  };

  return (
    <div>
      <form onSubmit={handleAdd} style={{ ...theme.card, marginBottom: "24px" }}>
        <h3 style={{ margin: "0 0 12px", fontSize: "17px", fontWeight: 800 }}>🍽️ Προσθήκη Νέου Εστιατορίου / Café</h3>
        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "10px", marginBottom: "10px" }}>
          <input type="text" placeholder="Όνομα εστιατορίου *" required value={name} onChange={(e) => setName(e.target.value)} style={theme.input} />
          <input type="text" placeholder="Περιοχή (π.χ. SoHo, Midtown)" value={neighborhood} onChange={(e) => setNeighborhood(e.target.value)} style={theme.input} />
          <input type="text" placeholder="Κουζίνα (π.χ. Burgers, Italian)" value={cuisine} onChange={(e) => setCuisine(e.target.value)} style={theme.input} />
        </div>
        <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1fr 1fr auto" : "1fr", gap: "10px" }}>
          <input type="url" placeholder="URL σελίδας ή Google Maps (https://...)" value={websiteUrl} onChange={(e) => setWebsiteUrl(e.target.value)} style={theme.input} />
          <input type="text" placeholder="Σημειώσεις (π.χ. Θέλει κράτηση)" value={notes} onChange={(e) => setNotes(e.target.value)} style={theme.input} />
          <button type="submit" style={theme.primaryBtn}>+ Προσθήκη</button>
        </div>
      </form>

      <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "18px" }}>
        {restaurants.map((r: any) => (
          <div key={r.id} style={theme.card}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
              <span style={theme.tag}>{r.cuisine || "Εστιατόριο"}</span>
              <button onClick={async () => { await supabase.from("restaurants").delete().eq("id", r.id); onRefresh(); }} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}>🗑️</button>
            </div>
            <h3 style={{ margin: "0 0 4px", fontSize: "18px", fontWeight: 800 }}>{r.name}</h3>
            {r.neighborhood && <div style={{ fontSize: "13px", color: "#0284c7", fontWeight: 600, marginBottom: "8px" }}>📍 {r.neighborhood}</div>}
            {r.notes && <p style={{ fontSize: "13px", color: "#475569", margin: "0 0 12px" }}>{r.notes}</p>}
            {r.website_url && (
              <a href={r.website_url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", background: "#0f172a", color: "#fff", textDecoration: "none", padding: "8px 14px", borderRadius: "10px", fontSize: "12px", fontWeight: 700 }}>
                🔗 Άνοιγμα Σελίδας / Μενού ↗
              </a>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export function ScheduleTab({ schedule = [], ideas = [], restaurants = [], supabase, onRefresh, isDesktop }: any) {
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [editingSlot, setEditingSlot] = useState<string | null>(null);
  const [activity, setActivity] = useState("");
  const [notes, setNotes] = useState("");
  const [linkedIdeaId, setLinkedIdeaId] = useState("");
  const [linkedRestId, setLinkedRestId] = useState("");

  const dayNames = [
    "Ημέρα 1 • Σάββατο 22 Μαΐου",
    "Ημέρα 2 • Κυριακή 23 Μαΐου",
    "Ημέρα 3 • Δευτέρα 24 Μαΐου",
    "Ημέρα 4 • Τρίτη 25 Μαΐου",
    "Ημέρα 5 • Τετάρτη 26 Μαΐου",
    "Ημέρα 6 • Πέμπτη 27 Μαΐου",
    "Ημέρα 7 • Παρασκευή 28 Μαΐου",
    "Ημέρα 8 • Σάββατο 29 Μαΐου",
  ];

  const openSlotEditor = (hour: string, existingItem?: any) => {
    setEditingSlot(hour);
    setActivity(existingItem?.activity || "");
    setNotes(existingItem?.notes || "");
    setLinkedIdeaId(existingItem?.linked_idea_id ? String(existingItem.linked_idea_id) : "");
    setLinkedRestId(existingItem?.linked_restaurant_id ? String(existingItem.linked_restaurant_id) : "");
  };

  const saveSlot = async (e: React.FormEvent, existingItem?: any) => {
    e.preventDefault();
    if (!selectedDay) return;
    const chosenRest = restaurants.find((r: any) => String(r.id) === linkedRestId);
    const chosenIdea = ideas.find((i: any) => String(i.id) === linkedIdeaId);
    const finalTitle = activity.trim() || chosenRest?.name || chosenIdea?.title || "Δραστηριότητα";

    const payload = {
      day_title: selectedDay,
      time_slot: editingSlot,
      activity: finalTitle,
      notes,
      linked_idea_id: linkedIdeaId ? Number(linkedIdeaId) : null,
      linked_restaurant_id: linkedRestId ? Number(linkedRestId) : null,
      sort_order: parseInt(editingSlot || "0", 10),
    };

    if (existingItem) {
      await supabase.from("schedule").update(payload).eq("id", existingItem.id);
    } else {
      await supabase.from("schedule").insert([payload]);
    }
    setEditingSlot(null);
    onRefresh();
  };

  // Προβολή 24ωρου όταν επιλεγεί μια ημέρα
  if (selectedDay) {
    const dayItems = schedule.filter((s: any) => s.day_title === selectedDay);
    return (
      <div style={theme.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "10px", borderBottom: "2px solid #f1f5f9", paddingBottom: "14px", marginBottom: "18px" }}>
          <div>
            <span style={theme.tag}>24ωρος Προγραμματισμός</span>
            <h2 style={{ margin: "6px 0 0", fontSize: "22px", fontWeight: 800, color: "#0f172a" }}>{selectedDay}</h2>
          </div>
          <button onClick={() => { setSelectedDay(null); setEditingSlot(null); }} style={{ ...theme.primaryBtn, background: "#0f172a" }}>← Όλες οι Ημέρες</button>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
          {HOURS_24.map((hour) => {
            const item = dayItems.find((d: any) => d.time_slot.startsWith(hour.slice(0, 2)));
            const rest = item ? restaurants.find((r: any) => r.id === item.linked_restaurant_id) : null;
            const idea = item ? ideas.find((i: any) => i.id === item.linked_idea_id) : null;
            const isEditing = editingSlot === hour;

            return (
              <div key={hour} style={{ border: "1px solid #e2e8f0", borderRadius: "14px", padding: "12px 16px", background: item ? "#f0f9ff" : "#ffffff" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: "14px", flex: 1 }}>
                    <span style={{ fontFamily: "monospace", fontWeight: 800, fontSize: "14px", color: "#0284c7", minWidth: "48px" }}>{item ? item.time_slot : hour}</span>
                    {item ? (
                      <div>
                        <div style={{ fontWeight: 800, fontSize: "15px" }}>{item.activity}</div>
                        {item.notes && <div style={{ fontSize: "13px", color: "#475569" }}>{item.notes}</div>}
                        <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginTop: "4px" }}>
                          {rest && (
                            <a href={rest.website_url || "#"} target="_blank" rel="noopener noreferrer" style={{ background: "#dcfce7", color: "#166534", padding: "2px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: 700, textDecoration: "none" }}>
                              🍽️ {rest.name} {rest.website_url ? "↗" : ""}
                            </a>
                          )}
                          {idea && <span style={{ background: "#fef3c7", color: "#92400e", padding: "2px 10px", borderRadius: "8px", fontSize: "12px", fontWeight: 700 }}>💡 {idea.title}</span>}
                        </div>
                      </div>
                    ) : (
                      <span style={{ fontSize: "13px", color: "#94a3b8" }}>Ελεύθερο slot</span>
                    )}
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button onClick={() => openSlotEditor(hour, item)} style={{ background: "#e0f2fe", color: "#0369a1", border: "none", borderRadius: "8px", padding: "6px 12px", fontSize: "12px", fontWeight: 700, cursor: "pointer" }}>
                      {item ? "✏️ Edit" : "+ Προσθήκη"}
                    </button>
                    {item && (
                      <button onClick={async () => { await supabase.from("schedule").delete().eq("id", item.id); onRefresh(); }} style={{ background: "#fee2e2", color: "#b91c1c", border: "none", borderRadius: "8px", padding: "6px 10px", fontSize: "12px", cursor: "pointer" }}>🗑️</button>
                    )}
                  </div>
                </div>

                {isEditing && (
                  <form onSubmit={(e) => saveSlot(e, item)} style={{ marginTop: "12px", paddingTop: "12px", borderTop: "1px dashed #cbd5e1", display: "flex", flexDirection: "column", gap: "8px" }}>
                    <input type="text" placeholder="Τίτλος δραστηριότητας (ή διάλεξε από κάτω)" value={activity} onChange={(e) => setActivity(e.target.value)} style={theme.input} />
                    <input type="text" placeholder="Σημειώσεις" value={notes} onChange={(e) => setNotes(e.target.value)} style={theme.input} />
                    <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1fr 1fr" : "1fr", gap: "8px" }}>
                      <select value={linkedRestId} onChange={(e) => setLinkedRestId(e.target.value)} style={theme.input}>
                        <option value="">🍽️ Επιλογή Εστιατορίου (προαιρετικό)</option>
                        {restaurants.map((r: any) => <option key={r.id} value={r.id}>{r.name} ({r.neighborhood || r.cuisine})</option>)}
                      </select>
                      <select value={linkedIdeaId} onChange={(e) => setLinkedIdeaId(e.target.value)} style={theme.input}>
                        <option value="">💡 Επιλογή Ιδέας / Αξιοθέατου (προαιρετικό)</option>
                        {ideas.map((i: any) => <option key={i.id} value={i.id}>{i.title}</option>)}
                      </select>
                    </div>
                    <div style={{ display: "flex", gap: "8px" }}>
                      <button type="submit" style={theme.primaryBtn}>Αποθήκευση Slot</button>
                      <button type="button" onClick={() => setEditingSlot(null)} style={{ background: "#e2e8f0", border: "none", borderRadius: "10px", padding: "0 16px", cursor: "pointer" }}>Άκυρο</button>
                    </div>
                  </form>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "20px" }}>
      {dayNames.map((dayTitle) => {
        const items = schedule.filter((s: any) => s.day_title === dayTitle);
        return (
          <div key={dayTitle} onClick={() => setSelectedDay(dayTitle)} style={{ ...theme.card, cursor: "pointer", transition: "transform 0.15s" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderBottom: "2px solid #f1f5f9", paddingBottom: "10px", marginBottom: "14px" }}>
              <h3 style={{ margin: 0, color: "#0284c7", fontSize: "17px", fontWeight: 800 }}>{dayTitle}</h3>
              <span style={{ ...theme.tag, background: "#0f172a", color: "#fff" }}>24ωρο & Edit →</span>
            </div>
            {items.length === 0 && <p style={{ fontSize: "13px", color: "#94a3b8", margin: 0 }}>Κάνε κλικ για να οργανώσεις το 24ωρο αυτής της ημέρας.</p>}
            {items.map((item: any) => (
              <div key={item.id} style={{ display: "flex", gap: "12px", marginBottom: "10px", paddingLeft: "10px", borderLeft: "3px solid #38bdf8" }}>
                <span style={{ fontSize: "12px", fontWeight: 800, color: "#0284c7", minWidth: "46px" }}>{item.time_slot}</span>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "14px" }}>{item.activity}</div>
                  {item.notes && <div style={{ fontSize: "12px", color: "#64748b" }}>{item.notes}</div>}
                </div>
              </div>
            ))}
          </div>
        );
      })}
    </div>
  );
}

