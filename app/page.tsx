"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { theme } from "./styles";
import { TravelersTab, AccommodationTab, ScheduleTab } from "./TripSections";
import { RestaurantsTab } from "./RestaurantsSection";
import { TripMapTab } from "./TripMapSection";
import { EventsTab } from "./EventsSection";



const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export default function FamilyTripApp() {
  const [session, setSession] = useState<any>(null);
  const [selectedUser, setSelectedUser] = useState("dalevizou");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isDesktop, setIsDesktop] = useState(true);

  const familyUsers = ["dalevizou", "avalvi", "nvalvis", "fvalvis", "ialevizou", "yvalvis"];

  const [activeTab, setActiveTab] = useState("tickets");
  const [settings, setSettings] = useState({ site_title: "New York Family Trip 2027", site_subtitle: "United Airlines • Κράτηση ELQW4T", date_badge: "🗽 22 – 29 ΜΑΪΟΥ 2027" });
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0 });

  const [tickets, setTickets] = useState<any[]>([]);
  const [travelers, setTravelers] = useState<any[]>([]);
  const [accommodation, setAccommodation] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [restaurants, setRestaurants] = useState<any[]>([]);
  const [transit, setTransit] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("");
  const [newIdeaTitle, setNewIdeaTitle] = useState("");
  const [newIdeaNote, setNewIdeaNote] = useState("");
  const [chatInput, setChatInput] = useState("");
  const userName = session?.user?.email ? session.user.email.split("@")[0] : "Μέλος";

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth >= 768);
    checkScreen();
    window.addEventListener("resize", checkScreen);

    const target = new Date("2027-05-22T10:25:00+03:00").getTime();
    const updateClock = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({ days: Math.floor(diff / 86400000), hours: Math.floor((diff / 3600000) % 24), mins: Math.floor((diff / 60000) % 60) });
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);

    supabase?.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchAllData();
    });

    return () => { window.removeEventListener("resize", checkScreen); clearInterval(timer); };
  }, []);

  const fetchAllData = async () => {
    if (!supabase) return;
    const { data: cfg } = await supabase.from("app_settings").select("*").eq("id", 1).single();
    if (cfg) setSettings(cfg);

    const [tRes, trRes, accRes, sRes, restRes, trnRes, tskRes, iRes, mRes] = await Promise.all([
      supabase.from("tickets").select("*").order("id"),
      supabase.from("travelers").select("*").order("id"),
      supabase.from("accommodation").select("*").order("id"),
      supabase.from("schedule").select("*").order("sort_order").order("id"),
      supabase.from("restaurants").select("*").order("id"),
      supabase.from("transit").select("*").order("id"),
      supabase.from("tasks").select("*").order("is_done").order("id"),
      supabase.from("ideas").select("*").order("votes", { ascending: false }),
      supabase.from("messages").select("*").order("created_at", { ascending: true }),
    ]);

    if (tRes.data) setTickets(tRes.data);
    if (trRes.data) setTravelers(trRes.data);
    if (accRes.data) setAccommodation(accRes.data);
    if (sRes.data) setSchedule(sRes.data);
    if (restRes.data) setRestaurants(restRes.data);
    if (trnRes.data) setTransit(trnRes.data);
    if (tskRes.data) setTasks(tskRes.data);
    if (iRes.data) setIdeas(iRes.data);
    if (mRes.data) setMessages(mRes.data);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!supabase) return;
    const { data, error } = await supabase.auth.signInWithPassword({
      email: `${selectedUser}@ny2027.app`,
      password,
    });
    if (error) setAuthError("Λάθος κωδικός πρόσβασης.");
    else if (data.session) {
      setSession(data.session);
      fetchAllData();
    }
  };

  if (!session) {
    return (
      <div style={{ ...theme.hero, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ maxWidth: "960px", width: "100%", display: "flex", flexWrap: "wrap", gap: "36px", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ flex: "1 1 380px" }}>
            <span style={theme.pillBadge}>{settings.date_badge}</span>
            <h1 style={{ fontSize: isDesktop ? "44px" : "30px", fontWeight: 900, margin: "16px 0 10px", lineHeight: 1.1 }}>{settings.site_title}</h1>
            <p style={{ fontSize: "15px", color: "#cbd5e1", margin: "0 0 22px" }}>{settings.site_subtitle} • Αθήνα (ATH) → Νέα Υόρκη (EWR)</p>
            <div style={theme.countdownRow}>
              {[{ val: countdown.days, label: "ΗΜΕΡΕΣ" }, { val: countdown.hours, label: "ΩΡΕΣ" }, { val: countdown.mins, label: "ΛΕΠΤΑ" }].map((c) => (
                <div key={c.label} style={theme.countdownBox}>
                  <div style={{ fontSize: "24px", fontWeight: 800, color: "#38bdf8" }}>{c.val}</div>
                  <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8" }}>{c.label}</div>
                </div>
              ))}
            </div>
          </div>

          <form onSubmit={handleLogin} style={{ flex: "1 1 320px", maxWidth: "400px", background: "rgba(15,23,42,0.88)", backdropFilter: "blur(16px)", padding: "32px", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.15)", color: "#fff" }}>
            <h2 style={{ fontSize: "22px", fontWeight: 800, margin: "0 0 6px" }}>Είσοδος Οικογένειας</h2>
            <p style={{ fontSize: "13px", color: "#94a3b8", margin: "0 0 18px" }}>Επίλεξε το όνομά σου και βάλε τον κωδικό</p>
            {authError && <div style={{ background: "rgba(239,68,68,0.2)", border: "1px solid #ef4444", color: "#fecaca", padding: "10px", borderRadius: "10px", fontSize: "13px", marginBottom: "14px" }}>{authError}</div>}

            <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "8px", marginBottom: "16px" }}>
              {familyUsers.map((u) => (
                <button
                  type="button"
                  key={u}
                  onClick={() => setSelectedUser(u)}
                  style={{
                    padding: "10px",
                    borderRadius: "12px",
                    border: selectedUser === u ? "2px solid #38bdf8" : "1px solid #334155",
                    background: selectedUser === u ? "rgba(56, 189, 248, 0.2)" : "#0f172a",
                    color: selectedUser === u ? "#7dd3fc" : "#cbd5e1",
                    fontWeight: 700,
                    fontSize: "14px",
                    cursor: "pointer",
                  }}
                >
                  👤 {u}
                </button>
              ))}
            </div>

            <input type="password" placeholder="Κωδικός πρόσβασης" required value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...theme.input, marginBottom: "16px", background: "#0f172a", color: "#fff", borderColor: "#334155" }} />
            <button type="submit" style={{ ...theme.primaryBtn, width: "100%" }}>Σύνδεση ως {selectedUser} →</button>
          </form>
        </div>
      </div>
    );
  }

  const navItems = [
    { id: "tickets", label: "Εισιτήρια", icon: "✈️" },
    { id: "travelers", label: "Ταξιδιώτες", icon: "👥" },
    { id: "accommodation", label: "Διαμονή", icon: "🏨" },
    { id: "schedule", label: "Πρόγραμμα", icon: "🗓️" },
    { id: "restaurants", label: "Εστιατόρια", icon: "🍽️" },
    { id: "transit", label: "Μετακινήσεις", icon: "🚇" },
    { id: "tasks", label: "Tasks", icon: "✅" },
    { id: "ideas", label: "Ιδέες", icon: "💡" },
    { id: "chat", label: "Chat", icon: "💬" },
    { id: "map", label: "Χάρτης", icon: "🗺️" },
  ];

  return (
    <div style={theme.page}>
      <header style={theme.hero}>
        <div style={theme.heroContainer}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span style={theme.pillBadge}>{settings.date_badge}</span>
            <button onClick={() => { supabase?.auth.signOut(); setSession(null); }} style={{ background: "rgba(255,255,255,0.15)", border: "none", color: "#fff", padding: "6px 14px", borderRadius: "20px", fontSize: "12px", cursor: "pointer" }}>Έξοδος ({userName})</button>
          </div>
          <h1 style={{ fontSize: isDesktop ? "42px" : "28px", fontWeight: 900, margin: "14px 0 8px" }}>{settings.site_title}</h1>
          <p style={{ margin: 0, fontSize: "15px", color: "#cbd5e1" }}>{settings.site_subtitle}</p>
          <div style={theme.countdownRow}>
            {[{ val: countdown.days, label: "ΗΜΕΡΕΣ" }, { val: countdown.hours, label: "ΩΡΕΣ" }, { val: countdown.mins, label: "ΛΕΠΤΑ" }].map((c) => (
              <div key={c.label} style={theme.countdownBox}>
                <div style={{ fontSize: "24px", fontWeight: 800, color: "#38bdf8" }}>{c.val}</div>
                <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8" }}>{c.label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div style={theme.floatingNavWrapper}>
        <nav style={theme.floatingNav}>
          {navItems.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id)} style={{ ...theme.navBtn, background: activeTab === tab.id ? "#0f172a" : "transparent", color: activeTab === tab.id ? "#fff" : "#475569" }}>
              <span>{tab.icon}</span> {tab.label}
            </button>
          ))}
        </nav>
      </div>

      <main style={theme.main}>
        {activeTab === "tickets" && (
          <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "20px" }}>
            {tickets.map((t) => (
              <div key={t.id} style={theme.boardingPass}>
                <div style={theme.boardingTop}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}><span style={theme.tag}>{t.category}</span><span style={{ fontSize: "12px", color: "#64748b" }}>{t.date_info}</span></div>
                  <h3 style={{ margin: "12px 0 4px", fontSize: "19px", fontWeight: 800 }}>{t.title}</h3>
                  <div style={theme.codePill}>{t.code}</div>
                </div>
                <div style={theme.boardingDivider} />
                <div style={theme.boardingBottom}>{t.details}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "travelers" && <TravelersTab travelers={travelers} supabase={supabase} onRefresh={fetchAllData} isDesktop={isDesktop} />}
        {activeTab === "accommodation" && <AccommodationTab accommodation={accommodation} />}
        {activeTab === "schedule" && <ScheduleTab schedule={schedule} ideas={ideas} restaurants={restaurants} supabase={supabase} onRefresh={fetchAllData} isDesktop={isDesktop} />}
        {activeTab === "restaurants" && <RestaurantsTab restaurants={restaurants} supabase={supabase} onRefresh={fetchAllData} isDesktop={isDesktop} />}
        {activeTab === "map" && <TripMapTab restaurants={restaurants} ideas={ideas} isDesktop={isDesktop} />}

        {activeTab === "transit" && (
          <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "20px" }}>
            {transit.map((item) => (
              <div key={item.id} style={theme.card}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "10px" }}><span style={theme.tag}>{item.mode_badge}</span><span style={{ fontSize: "12px", fontWeight: 700, color: "#0284c7" }}>{item.duration_cost}</span></div>
                <h3 style={{ margin: "6px 0 8px", fontSize: "18px", fontWeight: 800 }}>{item.route_title}</h3>
                <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#475569" }}>{item.instructions}</p>
                {item.map_url && <a href={item.map_url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", background: "#0f172a", color: "#fff", textDecoration: "none", padding: "10px 16px", borderRadius: "12px", fontSize: "13px", fontWeight: 700 }}>🗺️ Χάρτης ↗</a>}
              </div>
            ))}
          </div>
        )}

        {activeTab === "tasks" && (
          <div style={{ maxWidth: "760px", margin: "0 auto" }}>
            <form onSubmit={async (e) => { e.preventDefault(); if (!newTaskTitle.trim()) return; await supabase?.from("tasks").insert([{ title: newTaskTitle, assignee: userName, due_date: newTaskDue || "Πριν το ταξίδι", is_done: false }]); setNewTaskTitle(""); setNewTaskDue(""); fetchAllData(); }} style={{ ...theme.card, marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <input type="text" placeholder="Νέο task..." value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} style={{ ...theme.input, flex: 2 }} />
              <input type="text" placeholder="Προθεσμία" value={newTaskDue} onChange={(e) => setNewTaskDue(e.target.value)} style={{ ...theme.input, flex: 1 }} />
              <button type="submit" style={theme.primaryBtn}>+ Προσθήκη</button>
            </form>
            {tasks.map((tsk) => (
              <div key={tsk.id} onClick={async () => { await supabase?.from("tasks").update({ is_done: !tsk.is_done }).eq("id", tsk.id); fetchAllData(); }} style={{ ...theme.card, padding: "16px 20px", marginBottom: "10px", display: "flex", justifyContent: "space-between", cursor: "pointer", opacity: tsk.is_done ? 0.55 : 1 }}>
                <div><strong>{tsk.title}</strong><div style={{ fontSize: "12px", color: "#64748b" }}>{tsk.assignee} • {tsk.due_date}</div></div>
                <span style={theme.tag}>{tsk.is_done ? "Έτοιμο" : "Εκκρεμεί"}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "ideas" && <EventsTab ideas={ideas} userName={userName} supabase={supabase} onRefresh={fetchAllData} isDesktop={isDesktop} />}
{activeTab === "map" && <TripMapTab restaurants={restaurants} ideas={ideas} isDesktop={isDesktop} />}
          <div>
            <form onSubmit={async (e) => { e.preventDefault(); if (!newIdeaTitle.trim()) return; await supabase?.from("ideas").insert([{ title: newIdeaTitle, author: userName, note: newIdeaNote, photo_url: "https://unsplash.com", votes: 1 }]); setNewIdeaTitle(""); setNewIdeaNote(""); fetchAllData(); }} style={{ ...theme.card, marginBottom: "24px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <input type="text" placeholder="Τίτλος (π.χ. Εστιατόριο / Αξιοθέατο)..." value={newIdeaTitle} onChange={(e) => setNewIdeaTitle(e.target.value)} style={{ ...theme.input, flex: 1 }} />
              <input type="text" placeholder="Περιγραφή / Περιοχή" value={newIdeaNote} onChange={(e) => setNewIdeaNote(e.target.value)} style={{ ...theme.input, flex: 2 }} />
              <button type="submit" style={theme.primaryBtn}>Προσθήκη</button>
            </form>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "20px" }}>
              {ideas.map((idea) => (
                <div key={idea.id} style={{ ...theme.card, padding: 0, overflow: "hidden" }}>
                  <img src={idea.photo_url} alt={idea.title} style={{ width: "100%", height: "170px", objectFit: "cover" }} />
                  <div style={{ padding: "16px" }}>
                    <h3 style={{ margin: "0 0 6px" }}>{idea.title}</h3>
                    <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#475569" }}>{idea.note}</p>
                    <button onClick={async () => { await supabase?.from("ideas").update({ votes: idea.votes + 1 }).eq("id", idea.id); fetchAllData(); }} style={{ background: "#eff6ff", color: "#1d4ed8", border: "none", borderRadius: "10px", padding: "6px 12px", fontWeight: 800, cursor: "pointer" }}>▲ {idea.votes}</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div style={{ maxWidth: "700px", margin: "0 auto" }}>
            <div style={{ ...theme.card, minHeight: "260px", maxHeight: "380px", overflowY: "auto", marginBottom: "12px", background: "#f8fafc" }}>
              {messages.map((m) => (
                <div key={m.id} style={{ background: m.sender === userName ? "#0f172a" : "#fff", color: m.sender === userName ? "#fff" : "#0f172a", padding: "10px 14px", borderRadius: "14px", marginBottom: "8px", maxWidth: "80%", marginLeft: m.sender === userName ? "auto" : "0" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, opacity: 0.7 }}>{m.sender}</div>
                  <div style={{ fontSize: "14px" }}>{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={async (e) => { e.preventDefault(); if (!chatInput.trim()) return; await supabase?.from("messages").insert([{ sender: userName, text: chatInput }]); setChatInput(""); fetchAllData(); }} style={{ display: "flex", gap: "10px" }}>
              <input type="text" placeholder="Γράψε μήνυμα..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} style={theme.input} />
              <button type="submit" style={theme.primaryBtn}>Αποστολή</button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}
