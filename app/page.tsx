"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";
import { theme } from "./styles";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export default function FamilyTripApp() {
  const [session, setSession] = useState<any>(null);
const [email, setEmail] = useState("");
const [password, setPassword] = useState("");
const [authError, setAuthError] = useState("");
  const [isDesktop, setIsDesktop] = useState(true);
  const [activeTab, setActiveTab] = useState<"tickets" | "travelers" | "schedule" | "transit" | "tasks" | "ideas" | "chat">("tickets");
  const [settings, setSettings] = useState({ site_title: "New York Family Trip 2027", site_subtitle: "United Airlines • Κράτηση ELQW4T", date_badge: "🗽 22 – 29 ΜΑΪΟΥ 2027" });
  const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0 });

  const [tickets, setTickets] = useState<any[]>([]);
  const [travelers, setTravelers] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [transit, setTransit] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("");
  const [newIdeaTitle, setNewIdeaTitle] = useState("");
  const [newIdeaNote, setNewIdeaNote] = useState("");
  const [chatInput, setChatInput] = useState("");
  const [senderName, setSenderName] = useState("Γιάννης");

  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth >= 768);
    checkScreen();
    window.addEventListener("resize", checkScreen);

    const target = new Date("2027-05-22T10:25:00+03:00").getTime();
    const updateClock = () => {
      const diff = Math.max(0, target - Date.now());
      setCountdown({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
        mins: Math.floor((diff / 1000 / 60) % 60),
      });
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    supabase?.auth.getSession().then(({ data: { session } }) => {
  setSession(session);
  if (session) fetchAllData();
});
    fetchAllData();

    return () => {
      window.removeEventListener("resize", checkScreen);
      clearInterval(timer);
    };
  }, []);

  const fetchAllData = async () => {
    if (!supabase) return;
    const { data: cfg } = await supabase.from("app_settings").select("*").eq("id", 1).single();
    if (cfg) setSettings(cfg);

    const [tRes, trRes, sRes, trnRes, tskRes, iRes, mRes] = await Promise.all([
      supabase.from("tickets").select("*").order("id"),
      supabase.from("travelers").select("*").order("id"),
      supabase.from("schedule").select("*").order("sort_order").order("id"),
      supabase.from("transit").select("*").order("id"),
      supabase.from("tasks").select("*").order("is_done").order("id"),
      supabase.from("ideas").select("*").order("votes", { ascending: false }),
      supabase.from("messages").select("*").order("created_at", { ascending: true }),
    ]);

    if (tRes.data) setTickets(tRes.data);
    if (trRes.data) setTravelers(trRes.data);
    if (sRes.data) setSchedule(sRes.data);
    if (trnRes.data) setTransit(trnRes.data);
    if (tskRes.data) setTasks(tskRes.data);
    if (iRes.data) setIdeas(iRes.data);
    if (mRes.data) setMessages(mRes.data);
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !supabase) return;
    await supabase.from("tasks").insert([{ title: newTaskTitle, assignee: senderName, due_date: newTaskDue || "Πριν το ταξίδι", is_done: false }]);
    setNewTaskTitle("");
    setNewTaskDue("");
    fetchAllData();
  };

  const handleToggleTask = async (id: number, currentStatus: boolean) => {
    if (!supabase) return;
    await supabase.from("tasks").update({ is_done: !currentStatus }).eq("id", id);
    fetchAllData();
  };

  const handleAddIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdeaTitle.trim() || !supabase) return;
    await supabase.from("ideas").insert([{ title: newIdeaTitle, author: senderName, note: newIdeaNote, photo_url: "https://unsplash.com", votes: 1 }]);
    setNewIdeaTitle("");
    setNewIdeaNote("");
    fetchAllData();
  };

  const handleVote = async (id: number, currentVotes: number) => {
    if (!supabase) return;
    await supabase.from("ideas").update({ votes: currentVotes + 1 }).eq("id", id);
    fetchAllData();
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !supabase) return;
    await supabase.from("messages").insert([{ sender: senderName, text: chatInput }]);
    setChatInput("");
    fetchAllData();
  };

  const navItems = [
    { id: "tickets", label: "Εισιτήρια", icon: "✈️" },
    { id: "travelers", label: "Ταξιδιώτες", icon: "👥" },
    { id: "schedule", label: "Πρόγραμμα", icon: "🗓️" },
    { id: "transit", label: "Μετακινήσεις", icon: "🚇" },
    { id: "tasks", label: "Tasks", icon: "✅" },
    { id: "ideas", label: "Ιδέες", icon: "💡" },
    { id: "chat", label: "Chat", icon: "💬" },
  ];

  const groupedSchedule = schedule.reduce((acc: any, item: any) => {
    if (!acc[item.day_title]) acc[item.day_title] = [];
    acc[item.day_title].push(item);
    return acc;
  }, {});

const handleLogin = async (e: React.FormEvent) => {
  e.preventDefault();
  setAuthError("");
  if (!supabase) return;
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) setAuthError("Λάθος email ή κωδικός πρόσβασης.");
  else if (data.session) {
    setSession(data.session);
    fetchAllData();
  }
};

if (!session) {
  return (
    <div style={{ ...theme.hero, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <form onSubmit={handleLogin} style={{ background: "rgba(15, 23, 42, 0.85)", backdropFilter: "blur(16px)", padding: "36px", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.15)", width: "100%", maxWidth: "380px", color: "#fff" }}>
        <span style={theme.pillBadge}>{settings.date_badge}</span>
        <h1 style={{ fontSize: "26px", fontWeight: 900, margin: "14px 0 6px" }}>{settings.site_title}</h1>
        <p style={{ fontSize: "13px", color: "#94a3b8", margin: "0 0 20px" }}>Συνδέσου για να δεις τις κρατήσεις της οικογένειας</p>
        {authError && <div style={{ background: "rgba(239,68,68,0.2)", border: "1px solid #ef4444", color: "#fecaca", padding: "10px", borderRadius: "10px", fontSize: "13px", marginBottom: "14px" }}>{authError}</div>}
        <input type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} style={{ ...theme.input, marginBottom: "12px", background: "#0f172a", color: "#fff", borderColor: "#334155" }} />
        <input type="password" placeholder="Κωδικός πρόσβασης" required value={password} onChange={(e) => setPassword(e.target.value)} style={{ ...theme.input, marginBottom: "16px", background: "#0f172a", color: "#fff", borderColor: "#334155" }} />
        <button type="submit" style={{ ...theme.primaryBtn, width: "100%" }}>Σύνδεση →</button>
      </form>
    </div>
  );
}

  
  return (
    <div style={theme.page}>
      <header style={theme.hero}>
        <div style={theme.heroContainer}>
          <span style={theme.pillBadge}>{settings.date_badge}</span>
          <h1 style={{ fontSize: isDesktop ? "44px" : "28px", fontWeight: 900, margin: "14px 0 8px", letterSpacing: "-1px" }}>{settings.site_title}</h1>
          <p style={{ margin: 0, fontSize: "15px", color: "#cbd5e1" }}>{settings.site_subtitle} • Αθήνα (ATH) → Νέα Υόρκη (EWR)</p>
          <div style={theme.countdownRow}>
            {[{ val: countdown.days, label: "ΗΜΕΡΕΣ" }, { val: countdown.hours, label: "ΩΡΕΣ" }, { val: countdown.mins, label: "ΛΕΠΤΑ" }].map((c) => (
              <div key={c.label} style={theme.countdownBox}>
                <div style={{ fontSize: "24px", fontWeight: 800, color: "#38bdf8" }}>{c.val}</div>
                <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", marginTop: "2px" }}>{c.label}</div>
              </div>
            ))}
          </div>
        </div>
      </header>

      <div style={theme.floatingNavWrapper}>
        <nav style={theme.floatingNav}>
          {navItems.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} style={{ ...theme.navBtn, background: activeTab === tab.id ? "#0f172a" : "transparent", color: activeTab === tab.id ? "#ffffff" : "#475569" }}>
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
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <span style={theme.tag}>{t.category}</span>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: "#64748b" }}>{t.date_info}</span>
                  </div>
                  <h3 style={{ margin: "12px 0 4px", fontSize: "19px", fontWeight: 800 }}>{t.title}</h3>
                  <div style={theme.codePill}>{t.code}</div>
                </div>
                <div style={theme.boardingDivider} />
                <div style={theme.boardingBottom}>{t.details}</div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "travelers" && (
          <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "20px" }}>
            {travelers.map((tr) => (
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
                <div style={{ background: "#f8fafc", padding: "14px", borderRadius: "14px", fontSize: "13px", lineHeight: 1.8 }}>
                  <div><strong>🛫 Μετάβαση:</strong> {tr.seat_outbound}</div>
                  <div><strong>🛬 Επιστροφή:</strong> {tr.seat_return}</div>
                  <div><strong>🧳 Αποσκευές:</strong> {tr.baggage_info}</div>
                  <div><strong>🛂 ESTA:</strong> {tr.esta_status}</div>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "schedule" && (
          <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "20px" }}>
            {Object.keys(groupedSchedule).map((dayTitle) => (
              <div key={dayTitle} style={theme.card}>
                <h3 style={{ margin: "0 0 18px", color: "#0284c7", fontSize: "17px", fontWeight: 800 }}>{dayTitle}</h3>
                                  {groupedSchedule[dayTitle].map((item: any) => (
                  <div key={item.id} style={{ display: "flex", gap: "14px", marginBottom: "16px", paddingLeft: "12px", borderLeft: "3px solid #38bdf8" }}>
                    <span style={{ fontSize: "12px", fontWeight: 800, color: "#0284c7", minWidth: "46px" }}>{item.time_slot}</span>
                    <div>
                      <div style={{ fontWeight: 700, fontSize: "15px" }}>{item.activity}</div>
                      <div style={{ fontSize: "13px", color: "#64748b" }}>{item.notes}</div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {activeTab === "transit" && (
          <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "20px" }}>
            {transit.map((item) => (
              <div key={item.id} style={theme.card}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                  <span style={theme.tag}>{item.mode_badge}</span>
                  <span style={{ fontSize: "12px", fontWeight: 700, color: "#0284c7" }}>{item.duration_cost}</span>
                </div>
                <h3 style={{ margin: "6px 0 8px", fontSize: "18px", fontWeight: 800 }}>{item.route_title}</h3>
                <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#475569", lineHeight: 1.6 }}>{item.instructions}</p>
                {item.map_url && <a href={item.map_url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", background: "#0f172a", color: "#fff", textDecoration: "none", padding: "10px 16px", borderRadius: "12px", fontSize: "13px", fontWeight: 700 }}>🗺️ Χάρτης & Δρομολόγια ↗</a>}
              </div>
            ))}
          </div>
        )}

        {activeTab === "tasks" && (
          <div style={{ maxWidth: "760px", margin: "0 auto" }}>
            <form onSubmit={handleAddTask} style={{ ...theme.card, marginBottom: "20px", display: "flex", gap: "10px", flexWrap: "wrap" }}>
              <input type="text" placeholder="Νέο task..." value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} style={{ ...theme.input, flex: 2, minWidth: "200px" }} />
              <input type="text" placeholder="Προθεσμία" value={newTaskDue} onChange={(e) => setNewTaskDue(e.target.value)} style={{ ...theme.input, flex: 1, minWidth: "130px" }} />
              <button type="submit" style={theme.primaryBtn}>+ Προσθήκη</button>
            </form>
            {tasks.map((tsk) => (
              <div key={tsk.id} onClick={() => handleToggleTask(tsk.id, tsk.is_done)} style={{ ...theme.card, padding: "16px 20px", marginBottom: "10px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", opacity: tsk.is_done ? 0.55 : 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <input type="checkbox" checked={tsk.is_done} onChange={() => {}} style={{ width: "20px", height: "20px" }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "15px", textDecoration: tsk.is_done ? "line-through" : "none" }}>{tsk.title}</div>
                    <div style={{ fontSize: "12px", color: "#64748b" }}>Υπεύθυνος: <strong>{tsk.assignee}</strong> • {tsk.due_date}</div>
                  </div>
                </div>
                <span style={{ ...theme.tag, background: tsk.is_done ? "#dcfce7" : "#fef3c7", color: tsk.is_done ? "#166534" : "#92400e" }}>{tsk.is_done ? "Έτοιμο" : "Εκκρεμεί"}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "ideas" && (
          <div>
            <form onSubmit={handleAddIdea} style={{ ...theme.card, marginBottom: "24px", display: "flex", gap: "12px", flexWrap: "wrap" }}>
              <input type="text" placeholder="Τίτλος πρότασης..." value={newIdeaTitle} onChange={(e) => setNewIdeaTitle(e.target.value)} style={{ ...theme.input, flex: 1, minWidth: "200px" }} />
              <input type="text" placeholder="Περιγραφή / περιοχή" value={newIdeaNote} onChange={(e) => setNewIdeaNote(e.target.value)} style={{ ...theme.input, flex: 2, minWidth: "220px" }} />
              <button type="submit" style={theme.primaryBtn}>Προσθήκη</button>
            </form>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "20px" }}>
              {ideas.map((idea) => (
                <div key={idea.id} style={{ ...theme.card, padding: 0, overflow: "hidden" }}>
                  <img src={idea.photo_url} alt={idea.title} style={{ width: "100%", height: "180px", objectFit: "cover" }} />
                  <div style={{ padding: "18px" }}>
                    <h3 style={{ margin: "0 0 6px", fontSize: "17px", fontWeight: 800 }}>{idea.title}</h3>
                    <p style={{ margin: "0 0 14px", fontSize: "13px", color: "#475569" }}>{idea.note}</p>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontSize: "12px", color: "#94a3b8" }}>Από: <strong>{idea.author}</strong></span>
                      <button onClick={() => handleVote(idea.id, idea.votes)} style={{ background: "#eff6ff", color: "#1d4ed8", border: "none", borderRadius: "10px", padding: "8px 14px", fontWeight: 800, cursor: "pointer" }}>▲ {idea.votes}</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div style={{ maxWidth: "700px", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "14px" }}>
              <h2 style={{ ...theme.sectionHeading, margin: 0 }}>💬 Family Chat</h2>
              <select value={senderName} onChange={(e) => setSenderName(e.target.value)} style={{ padding: "8px 12px", borderRadius: "10px", border: "1px solid #cbd5e1" }}>
                <option value="Γιάννης">Γιάννης</option>
                <option value="Δήμητρα">Δήμητρα</option>
                <option value="Ηλέκτρα">Ηλέκτρα</option>
                <option value="Νικόλαος">Νικόλαος</option>
                <option value="Άλκηστις">Άλκηστις</option>
              </select>
            </div>
            <div style={{ ...theme.card, minHeight: "280px", maxHeight: "400px", overflowY: "auto", marginBottom: "12px", background: "#f8fafc" }}>
              {messages.map((m) => (
                <div key={m.id} style={{ background: m.sender === senderName ? "#0f172a" : "#ffffff", color: m.sender === senderName ? "#ffffff" : "#0f172a", padding: "12px 16px", borderRadius: "16px", marginBottom: "10px", maxWidth: "80%", marginLeft: m.sender === senderName ? "auto" : "0" }}>
                  <div style={{ fontSize: "11px", fontWeight: 700, opacity: 0.75 }}>{m.sender}</div>
                  <div style={{ fontSize: "14px" }}>{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "10px" }}>
              <input type="text" placeholder="Γράψε μήνυμα..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} style={theme.input} />
              <button type="submit" style={theme.primaryBtn}>Αποστολή</button>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

