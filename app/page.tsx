"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

export default function FamilyTripApp() {
    const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isDesktop, setIsDesktop] = useState(false);

  const [activeTab, setActiveTab] = useState<"tickets" | "travelers" | "schedule" | "transit" | "tasks" | "ideas" | "chat">("tickets");
  const [tickets, setTickets] = useState<any[]>([]);
  const [travelers, setTravelers] = useState<any[]>([]);
  const [schedule, setSchedule] = useState<any[]>([]);
  const [transit, setTransit] = useState<any[]>([]);
  const [tasks, setTasks] = useState<any[]>([]);
  const [extraSections, setExtraSections] = useState<any[]>([]);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);
  const [settings, setSettings] = useState({ site_title: "New York Family Trip 2027", site_subtitle: "Κράτηση United Airlines: ELQW4T", date_badge: "🗽 22 – 29 ΜΑΪΟΥ 2027" });


  // Φόρμες γρήγορης προσθήκης μέσα από το site
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDue, setNewTaskDue] = useState("");
  const [newIdeaTitle, setNewIdeaTitle] = useState("");
  const [newIdeaNote, setNewIdeaNote] = useState("");
  const [newIdeaPhoto, setNewIdeaPhoto] = useState("");
  const [chatInput, setChatInput] = useState("");

  const userName = session?.user?.email ? session.user.email.split("@") : "Μέλος";

const [countdown, setCountdown] = useState({ days: 0, hours: 0, mins: 0, secs: 0 });

useEffect(() => {
  const target = new Date("2027-05-22T10:25:00+03:00").getTime();
  const timer = setInterval(() => {
    const diff = Math.max(0, target - Date.now());
    setCountdown({
      days: Math.floor(diff / (1000 * 60 * 60 * 24)),
      hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
      mins: Math.floor((diff / 1000 / 60) % 60),
      secs: Math.floor((diff / 1000) % 60),
    });
  }, 1000);
  return () => clearInterval(timer);
}, []);
  
  useEffect(() => {
    const checkScreen = () => setIsDesktop(window.innerWidth >= 768);
    checkScreen();
    window.addEventListener("resize", checkScreen);
    return () => window.removeEventListener("resize", checkScreen);
  }, []);

     useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });
    return () => subscription.unsubscribe();
  }, []);


  useEffect(() => {
    if (session) fetchAllData();
  }, [session]);

  const fetchAllData = async () => {
       if (!supabase) return;
    const { data: cfg } = await supabase.from("app_settings").select("*").eq("id", 1).single();
    if (cfg) setSettings(cfg);

    const [tRes, trRes, sRes, trnRes, tskRes, exRes, iRes, mRes] = await Promise.all([
      supabase.from("tickets").select("*").order("id"),
      supabase.from("travelers").select("*").order("id"),
      supabase.from("schedule").select("*").order("sort_order").order("id"),
      supabase.from("transit").select("*").order("id"),
      supabase.from("tasks").select("*").order("is_done").order("id"),
      supabase.from("extra_sections").select("*").order("id"),
      supabase.from("ideas").select("*").order("votes", { ascending: false }),
      supabase.from("messages").select("*").order("created_at", { ascending: true }),
    ]);

    if (tRes.data) setTickets(tRes.data);
    if (trRes.data) setTravelers(trRes.data);
    if (sRes.data) setSchedule(sRes.data);
    if (trnRes.data) setTransit(trnRes.data);
    if (tskRes.data) setTasks(tskRes.data);
    if (exRes.data) setExtraSections(exRes.data);
    if (iRes.data) setIdeas(iRes.data);
    if (mRes.data) setMessages(mRes.data);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError("Λάθος email ή κωδικός πρόσβασης.");
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
  };

  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim() || !supabase) return;
    await supabase.from("tasks").insert([{ title: newTaskTitle, assignee: userName, due_date: newTaskDue || "Πριν το ταξίδι", is_done: false }]);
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
    await supabase.from("ideas").insert([{
      title: newIdeaTitle,
      author: userName,
      note: newIdeaNote,
      photo_url: newIdeaPhoto.trim() || "https://unsplash.com",
      votes: 1,
    }]);
    setNewIdeaTitle("");
    setNewIdeaNote("");
    setNewIdeaPhoto("");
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
    await supabase.from("messages").insert([{ sender: userName, text: chatInput }]);
    setChatInput("");
    fetchAllData();
  };

  const navItems = [
    { id: "tickets", label: "Εισιτήρια", icon: "🎟️" },
    { id: "travelers", label: "Ταξιδιώτες", icon: "👥" },
    { id: "schedule", label: "Πρόγραμμα", icon: "📅" },
    { id: "transit", label: "Μετακινήσεις", icon: "🚇" },
    { id: "tasks", label: "Tasks", icon: "✅" },
    { id: "ideas", label: "Ιδέες", icon: "💡" },
    { id: "chat", label: "Chat", icon: "💬" },
  ];

  // Ομαδοποίηση προγράμματος ανά ημέρα
  const groupedSchedule = schedule.reduce((acc: any, item: any) => {
    if (!acc[item.day_title]) acc[item.day_title] = [];
    acc[item.day_title].push(item);
    return acc;
  }, {});

  if (loading) return <div style={styles.loginScreen}>Φόρτωση...</div>;

      if (!session) {

  return (
    <div style={{ minHeight: "100vh", backgroundImage: "linear-gradient(rgba(15, 23, 42, 0.72), rgba(15, 23, 42, 0.88)), url('https://unsplash.com')", backgroundSize: "cover", backgroundPosition: "center", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "24px", fontFamily: "system-ui, sans-serif" }}>
      <div style={{ maxWidth: "1000px", width: "100%", display: "flex", flexWrap: "wrap", gap: "40px", alignItems: "center", justifyContent: "space-between" }}>
        {/* Αριστερά: Τίτλος, Badges & Live Countdown */}
        <div style={{ flex: "1 1 420px" }}>
          <span style={{ background: "rgba(56, 189, 248, 0.2)", border: "1px solid rgba(56, 189, 248, 0.4)", color: "#7dd3fc", padding: "6px 14px", borderRadius: "20px", fontSize: "12px", fontWeight: 700 }}>
            🗽 22 – 29 ΜΑΪΟΥ 2027 • UNITED AIRLINES
          </span>
          <h1 style={{ fontSize: "42px", fontWeight: 900, margin: "16px 0 12px", lineHeight: 1.1 }}>
            {settings.site_title}
          </h1>
          <p style={{ fontSize: "16px", color: "#cbd5e1", margin: "0 0 24px", lineHeight: 1.5 }}>
            Αθήνα (ATH) ✈️ Νέα Υόρκη (EWR) • 5 Ταξιδιώτες • 8 Ημέρες. Όλα τα εισιτήρια, το πρόγραμμα και οι ιδέες μας σε ένα μέρος.
          </p>
          {/* Countdown Boxes */}
          <div style={{ display: "flex", gap: "12px" }}>
            {[
              { val: countdown.days, label: "ΗΜΕΡΕΣ" },
              { val: countdown.hours, label: "ΩΡΕΣ" },
              { val: countdown.mins, label: "ΛΕΠΤΑ" },
              { val: countdown.secs, label: "ΔΕΥΤ." },
            ].map((b) => (
              <div key={b.label} style={{ background: "rgba(15, 23, 42, 0.65)", backdropFilter: "blur(8px)", border: "1px solid rgba(255,255,255,0.15)", borderRadius: "14px", padding: "12px 16px", textAlign: "center", minWidth: "65px" }}>
                <div style={{ fontSize: "24px", fontWeight: 800, color: "#38bdf8" }}>{b.val}</div>
                <div style={{ fontSize: "10px", fontWeight: 700, color: "#94a3b8", marginTop: "2px" }}>{b.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Δεξιά: Glassmorphism Κάρτα Εισόδου */}
        <form onSubmit={handleLogin} style={{ flex: "1 1 320px", maxWidth: "380px", background: "rgba(30, 41, 59, 0.75)", backdropFilter: "blur(16px)", padding: "32px", borderRadius: "24px", border: "1px solid rgba(255,255,255,0.15)", boxShadow: "0 20px 40px rgba(0,0,0,0.4)" }}>
          <h2 style={{ margin: "0 0 6px", fontSize: "22px", fontWeight: 800 }}>Είσοδος Οικογένειας</h2>
          <p style={{ margin: "0 0 20px", fontSize: "13px", color: "#94a3b8" }}>Συνδέσου για να δεις τις κρατήσεις</p>
          {authError && <div style={{ background: "rgba(220,38,38,0.25)", border: "1px solid #ef4444", color: "#fecaca", padding: "10px", borderRadius: "10px", fontSize: "13px", marginBottom: "14px" }}>{authError}</div>}
          <input type="email" placeholder="Email" required value={email} onChange={(e) => setEmail(e.target.value)} style={styles.loginInput} />
          <input type="password" placeholder="Κωδικός πρόσβασης" required value={password} onChange={(e) => setPassword(e.target.value)} style={styles.loginInput} />
          <button type="submit" style={styles.primaryBtn}>Σύνδεση στο Ταξίδι →</button>
        </form>
      </div>
    </div>
  );
}

  return (
    <div style={styles.pageBg}>
      <header style={styles.heroHeader}>
        <div style={styles.heroInner}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
            <div>
                            <span style={styles.heroTag}>{settings.date_badge}</span>
              <h1 style={{ margin: "6px 0 2px", fontSize: isDesktop ? "30px" : "22px", fontWeight: 800 }}>{settings.site_title}</h1>
              <p style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>{settings.site_subtitle}</p>

            </div>
            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={styles.userBadge}>👤 {userName}</span>
              <button onClick={handleLogout} style={styles.logoutBtn}>Έξοδος</button>
            </div>
          </div>

          {isDesktop && (
            <nav style={styles.desktopNav}>
              {navItems.map((tab) => (
                <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} style={{ ...styles.desktopNavBtn, background: activeTab === tab.id ? "#ffffff" : "rgba(255,255,255,0.12)", color: activeTab === tab.id ? "#0f172a" : "#ffffff" }}>
                  <span>{tab.icon}</span> {tab.label}
                </button>
              ))}
            </nav>
          )}
        </div>
      </header>

      <main style={{ ...styles.mainContainer, paddingBottom: isDesktop ? "50px" : "95px" }}>
        {activeTab === "tickets" && (
          <div>
            <h2 style={styles.sectionTitle}>🎟️ Εισιτήρια, Διαμονή & Σημαντικές Πληροφορίες</h2>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "16px" }}>
              {tickets.map((t) => (
                <div key={t.id} style={styles.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={styles.tag}>{t.category}</span>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: "#64748b" }}>{t.date_info}</span>
                  </div>
                  <h3 style={{ margin: "6px 0", fontSize: "18px" }}>{t.title}</h3>
                  <div style={styles.codeBox}>{t.code}</div>
                  <p style={{ margin: 0, fontSize: "14px", color: "#475569", lineHeight: 1.5 }}>{t.details}</p>
                </div>
              ))}
              {extraSections.map((ex) => (
                <div key={ex.id} style={styles.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={styles.tag}>{ex.section_name}</span>
                    {ex.badge && <span style={{ fontSize: "12px", fontWeight: 600, color: "#64748b" }}>{ex.badge}</span>}
                  </div>
                  <h3 style={{ margin: "6px 0", fontSize: "18px" }}>{ex.card_title}</h3>
                  <p style={{ margin: "8px 0 0", fontSize: "14px", color: "#475569", lineHeight: 1.5 }}>{ex.body}</p>
                  {ex.link_url && <a href={ex.link_url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", marginTop: "10px", color: "#0284c7", fontWeight: 700, fontSize: "13px" }}>Άνοιγμα συνδέσμου ↗</a>}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "travelers" && (
          <div>
            <h2 style={styles.sectionTitle}>👥 Στοιχεία Ταξιδιωτών (5 Επιβάτες)</h2>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "16px" }}>
              {travelers.map((tr) => (
                <div key={tr.id} style={styles.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <h3 style={{ margin: 0, fontSize: "18px" }}>👤 {tr.full_name}</h3>
                    <span style={styles.tag}>{tr.role_label}</span>
                  </div>
                  <div style={styles.codeBox}>eTicket: {tr.eticket_number}</div>
                  <div style={{ fontSize: "13px", color: "#334155", lineHeight: 1.7, marginTop: "8px" }}>
                    <div><strong>✈️ Μετάβαση:</strong> {tr.seat_outbound}</div>
                    <div><strong>✈️ Επιστροφή:</strong> {tr.seat_return}</div>
                    <div><strong>🧳 Αποσκευές:</strong> {tr.baggage_info}</div>
                    <div><strong>🛂 ESTA:</strong> {tr.esta_status}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "schedule" && (
          <div>
            <h2 style={styles.sectionTitle}>📅 Ημερήσιο Πρόγραμμα</h2>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "16px" }}>
              {Object.keys(groupedSchedule).map((dayTitle) => (
                <div key={dayTitle} style={styles.card}>
                  <h3 style={{ margin: "0 0 14px", color: "#0284c7", fontSize: "17px", borderBottom: "2px solid #f1f5f9", paddingBottom: "10px" }}>{dayTitle}</h3>
                  {groupedSchedule[dayTitle].map((item: any) => (
                    <div key={item.id} style={{ display: "flex", gap: "14px", marginBottom: "14px", alignItems: "flex-start" }}>
                      <span style={styles.timePill}>{item.time_slot}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "15px" }}>{item.activity}</div>
                        <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>{item.notes}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "transit" && (
          <div>
            <h2 style={styles.sectionTitle}>🚇 Δρομολόγια, Εισιτήρια & Χάρτες</h2>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "16px" }}>
              {transit.map((item) => (
                <div key={item.id} style={styles.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px", gap: "8px", flexWrap: "wrap" }}>
                    <span style={styles.tag}>{item.mode_badge}</span>
                    <span style={{ fontSize: "12px", fontWeight: 700, color: "#0284c7" }}>{item.duration_cost}</span>
                  </div>
                  <h3 style={{ margin: "6px 0 8px", fontSize: "17px" }}>{item.route_title}</h3>
                  <p style={{ margin: "0 0 14px", fontSize: "13px", color: "#475569", lineHeight: 1.6 }}>{item.instructions}</p>
                  {item.map_url && (
                    <a href={item.map_url} target="_blank" rel="noopener noreferrer" style={{ display: "inline-block", background: "#0f172a", color: "#fff", textDecoration: "none", padding: "8px 14px", borderRadius: "10px", fontSize: "12px", fontWeight: 700 }}>
                      🗺️ Άνοιγμα Επίσημου Χάρτη / Δρομολογίων ↗
                    </a>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "tasks" && (
          <div style={{ maxWidth: "720px", margin: "0 auto" }}>
            <h2 style={styles.sectionTitle}>✅ Λίστα Ετοιμασιών (Tasks)</h2>
            <form onSubmit={handleAddTask} style={{ ...styles.card, marginBottom: "20px", background: "#f8fafc", border: "1px dashed #cbd5e1" }}>
              <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
                <input type="text" placeholder="Νέο task (π.χ. Κράτηση μουσείου...)" value={newTaskTitle} onChange={(e) => setNewTaskTitle(e.target.value)} style={{ ...styles.input, marginBottom: 0, flex: 2, minWidth: "200px" }} />
                <input type="text" placeholder="Προθεσμία" value={newTaskDue} onChange={(e) => setNewTaskDue(e.target.value)} style={{ ...styles.input, marginBottom: 0, flex: 1, minWidth: "130px" }} />
                <button type="submit" style={{ ...styles.smallBtn, padding: "12px 18px" }}>+ Προσθήκη</button>
              </div>
            </form>
            {tasks.map((tsk) => (
              <div key={tsk.id} onClick={() => handleToggleTask(tsk.id, tsk.is_done)} style={{ ...styles.card, marginBottom: "10px", display: "flex", alignItems: "center", justifyContent: "space-between", cursor: "pointer", opacity: tsk.is_done ? 0.6 : 1 }}>
                <div style={{ display: "flex", alignItems: "center", gap: "14px" }}>
                  <input type="checkbox" checked={tsk.is_done} onChange={() => {}} style={{ width: "20px", height: "20px", accentColor: "#0284c7" }} />
                  <div>
                    <div style={{ fontWeight: 700, fontSize: "15px", textDecoration: tsk.is_done ? "line-through" : "none" }}>{tsk.title}</div>
                    <div style={{ fontSize: "12px", color: "#64748b", marginTop: "2px" }}>Υπεύθυνος: <strong>{tsk.assignee}</strong> • {tsk.due_date}</div>
                  </div>
                </div>
                <span style={{ ...styles.tag, background: tsk.is_done ? "#dcfce7" : "#fef3c7", color: tsk.is_done ? "#166534" : "#92400e" }}>{tsk.is_done ? "Έτοιμο" : "Εκκρεμεί"}</span>
              </div>
            ))}
          </div>
        )}

        {activeTab === "ideas" && (
          <div>
            <h2 style={styles.sectionTitle}>💡 Προτάσεις & Ψηφοφορία</h2>
            <form onSubmit={handleAddIdea} style={{ ...styles.card, marginBottom: "24px", background: "#f8fafc", border: "1px dashed #cbd5e1" }}>
              <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1fr 1fr" : "1fr", gap: "10px", marginBottom: "10px" }}>
                <input type="text" placeholder="Τίτλος πρότασης..." value={newIdeaTitle} onChange={(e) => setNewIdeaTitle(e.target.value)} style={{ ...styles.input, marginBottom: 0 }} />
                <input type="text" placeholder="Περιγραφή / περιοχή" value={newIdeaNote} onChange={(e) => setNewIdeaNote(e.target.value)} style={{ ...styles.input, marginBottom: 0 }} />
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <input type="url" placeholder="Link φωτογραφίας (προαιρετικό)" value={newIdeaPhoto} onChange={(e) => setNewIdeaPhoto(e.target.value)} style={{ ...styles.input, marginBottom: 0 }} />
                <button type="submit" style={styles.smallBtn}>Προσθήκη</button>
              </div>
            </form>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "18px" }}>
              {ideas.map((idea) => (
                <div key={idea.id} style={{ ...styles.card, padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                  <img src={idea.photo_url} alt={idea.title} style={{ width: "100%", height: "180px", objectFit: "cover" }} />
                  <div style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h3 style={{ margin: "0 0 6px", fontSize: "16px" }}>{idea.title}</h3>
                      <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#475569" }}>{idea.note}</p>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f1f5f9", paddingTop: "10px" }}>
                      <span style={{ fontSize: "12px", color: "#94a3b8" }}>Από: <strong>{idea.author}</strong></span>
                      <button onClick={() => handleVote(idea.id, idea.votes)} style={styles.voteBtn}>▲ {idea.votes}</button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "chat" && (
          <div style={{ maxWidth: "680px", margin: "0 auto" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
              <h2 style={{ ...styles.sectionTitle, margin: 0 }}>💬 Family Chat</h2>
              <button onClick={fetchAllData} style={{ background: "#e0f2fe", border: "none", color: "#0284c7", padding: "6px 12px", borderRadius: "8px", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}>↻ Ανανέωση</button>
            </div>
            <div style={{ ...styles.card, minHeight: "300px", maxHeight: "420px", overflowY: "auto", background: "#f8fafc" }}>
              {messages.map((m) => (
                <div key={m.id} style={{ background: m.sender === userName ? "#0284c7" : "#fff", color: m.sender === userName ? "#fff" : "#0f172a", padding: "12px 16px", borderRadius: "16px", marginBottom: "10px", maxWidth: "80%", marginLeft: m.sender === userName ? "auto" : "0" }}>
                  <div style={{ fontSize: "11px", fontWeight: "bold", opacity: 0.85 }}>{m.sender}</div>
                  <div style={{ fontSize: "14px", marginTop: "2px" }}>{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "10px" }}>
              <input type="text" placeholder="Γράψε μήνυμα..." value={chatInput} onChange={(e) => setChatInput(e.target.value)} style={{ ...styles.input, marginBottom: 0, background: "#fff" }} />
              <button type="submit" style={{ ...styles.smallBtn, padding: "0 24px" }}>Αποστολή</button>
            </form>
          </div>
        )}
      </main>

      {!isDesktop && (
        <nav style={styles.mobileNav}>
          {navItems.map((tab) => (
            <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} style={{ ...styles.mobileNavBtn, color: activeTab === tab.id ? "#0284c7" : "#64748b", background: activeTab === tab.id ? "#e0f2fe" : "transparent", fontWeight: activeTab === tab.id ? 700 : 500 }}>
              <div style={{ fontSize: "16px" }}>{tab.icon}</div>
              <div>{tab.label}</div>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  loginScreen: { minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", fontFamily: "system-ui, sans-serif" },
  loginCard: { background: "rgba(30, 41, 59, 0.95)", padding: "36px", borderRadius: "24px", width: "100%", maxWidth: "380px" },
  loginInput: { width: "100%", boxSizing: "border-box", padding: "14px", borderRadius: "12px", border: "1px solid #334155", background: "#0f172a", color: "#fff", marginBottom: "14px", fontSize: "15px" },
  primaryBtn: { width: "100%", padding: "14px", borderRadius: "12px", border: "none", background: "linear-gradient(90deg, #0284c7, #38bdf8)", color: "#0f172a", fontWeight: 800, fontSize: "16px", cursor: "pointer" },
  pageBg: { minHeight: "100vh", background: "#f1f5f9", color: "#0f172a", fontFamily: "system-ui, sans-serif" },
  heroHeader: { background: "linear-gradient(135deg, #0f172a 0%, #0369a1 100%)", color: "#fff", padding: "28px 20px" },
  heroInner: { maxWidth: "1040px", margin: "0 auto" },
  heroTag: { background: "rgba(255,255,255,0.15)", padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: 700 },
  userBadge: { background: "rgba(255,255,255,0.15)", padding: "6px 14px", borderRadius: "20px", fontSize: "13px", fontWeight: 600 },
  logoutBtn: { background: "rgba(239, 68, 68, 0.25)", border: "1px solid rgba(239, 68, 68, 0.4)", color: "#fff", padding: "6px 12px", borderRadius: "20px", fontSize: "12px", cursor: "pointer" },
  desktopNav: { display: "flex", gap: "8px", marginTop: "24px", borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: "18px", flexWrap: "wrap" },
  desktopNavBtn: { border: "none", padding: "9px 15px", borderRadius: "12px", fontSize: "13px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "6px" },
  mainContainer: { maxWidth: "1040px", margin: "0 auto", padding: "24px 20px" },
  sectionTitle: { fontSize: "20px", fontWeight: 800, margin: "0 0 18px", color: "#0f172a" },
  card: { background: "#ffffff", padding: "20px", borderRadius: "18px", boxShadow: "0 4px 15px rgba(0,0,0,0.04)", border: "1px solid #e2e8f0" },
  tag: { background: "#e0f2fe", color: "#0369a1", fontSize: "12px", fontWeight: 700, padding: "4px 12px", borderRadius: "12px" },
  codeBox: { background: "#f8fafc", border: "1px solid #e2e8f0", padding: "10px 14px", borderRadius: "10px", fontFamily: "monospace", fontSize: "15px", fontWeight: 700, margin: "10px 0" },
  timePill: { background: "#e0f2fe", color: "#0369a1", fontSize: "12px", fontWeight: 800, padding: "4px 8px", borderRadius: "8px", flexShrink: 0 },
  input: { width: "100%", boxSizing: "border-box", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", marginBottom: "10px", fontSize: "14px" },
  smallBtn: { background: "#0284c7", color: "#fff", border: "none", borderRadius: "10px", padding: "0 18px", fontWeight: 700, cursor: "pointer" },
  voteBtn: { background: "#e0f2fe", color: "#0369a1", border: "none", borderRadius: "10px", padding: "8px 14px", fontWeight: 800, fontSize: "13px", cursor: "pointer" },
  mobileNav: { position: "fixed", bottom: 0, left: 0, right: 0, background: "#ffffff", borderTop: "1px solid #e2e8f0", display: "flex", overflowX: "auto", padding: "8px 6px", gap: "4px" },
  mobileNavBtn: { border: "none", padding: "6px 10px", borderRadius: "12px", fontSize: "11px", cursor: "pointer", flexShrink: 0 },
};
