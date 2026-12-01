"use client";

import React, { useState, useEffect } from "react";
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const SCHEDULE = [
  {
    day: "Ημέρα 1 • Άφιξη & Hoboken",
    items: [
      { time: "15:00", title: "Check-in στο κατάλυμα", note: "Τακτοποίηση & βόλτα στη Washington St" },
      { time: "18:30", title: "Pier A Park", note: "Ηλιοβασίλεμα με θέα το Manhattan" },
    ],
  },
  {
    day: "Ημέρα 2 • Midtown Manhattan",
    items: [
      { time: "09:30", title: "PATH Train για 33rd St", note: "~18 λεπτά από Hoboken Terminal ($3)" },
      { time: "11:00", title: "Bryant Park & Public Library", note: "Καφές και βόλτα" },
      { time: "16:15", title: "Top of the Rock", note: "Τα εισιτήρια είναι στην καρτέλα Εισιτήρια" },
    ],
  },
];

export default function FamilyTripApp() {
  const [session, setSession] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [isDesktop, setIsDesktop] = useState(false);

    const [activeTab, setActiveTab] = useState<"tickets" | "travelers" | "schedule" | "ideas" | "chat">("tickets");
  const [travelers, setTravelers] = useState<any[]>([]);
  const [tickets, setTickets] = useState<any[]>([]);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  const [newIdeaTitle, setNewIdeaTitle] = useState("");
  const [newIdeaNote, setNewIdeaNote] = useState("");
  const [newIdeaPhoto, setNewIdeaPhoto] = useState("");
  const [chatInput, setChatInput] = useState("");

  const userName = session?.user?.email ? session.user.email.split("@")[0] : "Μέλος";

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
    const { data: tData } = await supabase.from("tickets").select("*").order("id");
    if (tData) setTickets(tData);

    const { data: iData } = await supabase.from("ideas").select("*").order("votes", { ascending: false });
    if (iData) setIdeas(iData);

    const { data: mData } = await supabase.from("messages").select("*").order("created_at", { ascending: true });
    if (mData) setMessages(mData);
      
    const { data: trData } = await supabase.from("travelers").select("*").order("id");
    if (trData) setTravelers(trData);
};

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    if (!supabase) return;
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError("Λάθος email ή κωδικός πρόσβασης.");
  };

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const handleAddIdea = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newIdeaTitle.trim() || !supabase) return;
    await supabase.from("ideas").insert([
      {
        title: newIdeaTitle,
        author: userName,
        note: newIdeaNote,
        photo_url:
          newIdeaPhoto.trim() ||
          "https://unsplash.com",
        votes: 1,
      },
    ]);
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
    { id: "tickets", label: "Εισιτήρια & Διαμονή", icon: "🎟️" },
    { id: "travelers", label: "Ταξιδιώτες", icon: "👥" },
    { id: "schedule", label: "Πρόγραμμα", icon: "📅" },
    { id: "ideas", label: "Ιδέες & Ψήφοι", icon: "💡" },
    { id: "chat", label: "Family Chat", icon: "💬" },
  ];

  ];

  if (loading) {
    return <div style={styles.loginScreen}>Φόρτωση...</div>;
  }

  if (!session) {
    return (
      <div style={styles.loginScreen}>
        <form onSubmit={handleLogin} style={styles.loginCard}>
          <div style={{ fontSize: "36px", textAlign: "center", marginBottom: "8px" }}>🗽</div>
          <h1 style={{ margin: "0 0 6px", fontSize: "26px", textAlign: "center", fontWeight: 800 }}>New York 2027</h1>
          <p style={{ margin: "0 0 24px", fontSize: "14px", color: "#94a3b8", textAlign: "center" }}>
            Οικογενειακός Οδηγός & Κρατήσεις
          </p>
          {authError && (
            <div style={{ background: "rgba(220, 38, 38, 0.2)", border: "1px solid #ef4444", color: "#fecaca", padding: "10px", borderRadius: "10px", fontSize: "13px", marginBottom: "14px", textAlign: "center" }}>
              {authError}
            </div>
          )}
          <input
            type="email"
            placeholder="Email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            style={styles.loginInput}
          />
          <input
            type="password"
            placeholder="Κωδικός πρόσβασης"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={styles.loginInput}
          />
          <button type="submit" style={styles.primaryBtn}>
            Είσοδος
          </button>
        </form>
      </div>
    );
  }

  return (
    <div style={styles.pageBg}>
      <header style={styles.heroHeader}>
        <div style={styles.heroInner}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "12px" }}>
            <div>
              <span style={styles.heroTag}>🗽 ΟΙΚΟΓΕΝΕΙΑΚΟ ΤΑΞΙΔΙ</span>
              <h1 style={{ margin: "6px 0 2px", fontSize: isDesktop ? "30px" : "22px", fontWeight: 800 }}>
                New York & Hoboken 2027
              </h1>
              <p style={{ margin: 0, fontSize: "13px", opacity: 0.9 }}>Όλα τα εισιτήρια, το πρόγραμμα και οι ιδέες μας σε ένα μέρος</p>
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span style={styles.userBadge}>👤 {userName}</span>
              <button onClick={handleLogout} style={styles.logoutBtn}>Έξοδος</button>
            </div>
          </div>

          {isDesktop && (
            <nav style={styles.desktopNav}>
              {navItems.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  style={{
                    ...styles.desktopNavBtn,
                    background: activeTab === tab.id ? "#ffffff" : "rgba(255,255,255,0.12)",
                    color: activeTab === tab.id ? "#0f172a" : "#ffffff",
                  }}
                >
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
            <h2 style={styles.sectionTitle}>🎟️ Εισιτήρια & Διαμονή</h2>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "16px" }}>
              {tickets.map((t) => (
                <div key={t.id} style={styles.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "8px" }}>
                    <span style={styles.tag}>{t.category}</span>
                    <span style={{ fontSize: "12px", fontWeight: 600, color: "#64748b" }}>{t.date_info}</span>
                  </div>
                  <h3 style={{ margin: "6px 0", fontSize: "18px", color: "#0f172a" }}>{t.title}</h3>
                  <div style={styles.codeBox}>{t.code}</div>
                  <p style={{ margin: 0, fontSize: "14px", color: "#475569", lineHeight: 1.5 }}>{t.details}</p>
                </div>
              ))}
            </div>
          </div>
        )}

                {/* ΚΑΡΤΕΛΑ ΤΑΞΙΔΙΩΤΩΝ */}
        {activeTab === "travelers" && (
          <div>
            <h2 style={styles.sectionTitle}>👥 Στοιχεία Ταξιδιωτών (Κράτηση ELQW4T)</h2>
            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(2, 1fr)" : "1fr", gap: "16px" }}>
              {travelers.map((tr) => (
                <div key={tr.id} style={styles.card}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "10px" }}>
                    <h3 style={{ margin: 0, fontSize: "18px", color: "#0f172a" }}>👤 {tr.full_name}</h3>
                    <span style={styles.tag}>{tr.role_label}</span>
                  </div>
                  <div style={styles.codeBox}>eTicket: {tr.eticket_number}</div>
                  <div style={{ fontSize: "13px", color: "#334155", lineHeight: 1.7, marginTop: "8px" }}>
                    <div><strong>✈️ Θέση Μετάβασης:</strong> {tr.seat_outbound}</div>
                    <div><strong>✈️ Θέση Επιστροφής:</strong> {tr.seat_return}</div>
                    <div><strong>🧳 Αποσκευές:</strong> {tr.baggage_info}</div>
                    <div><strong>🛂 Κατάσταση ESTA:</strong> {tr.esta_status}</div>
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
              {SCHEDULE.map((dayBlock, idx) => (
                <div key={idx} style={styles.card}>
                  <h3 style={{ margin: "0 0 14px", color: "#0284c7", fontSize: "17px", borderBottom: "2px solid #f1f5f9", paddingBottom: "10px" }}>
                    {dayBlock.day}
                  </h3>
                  {dayBlock.items.map((item, i) => (
                    <div key={i} style={{ display: "flex", gap: "14px", marginBottom: "14px", alignItems: "flex-start" }}>
                      <span style={styles.timePill}>{item.time}</span>
                      <div>
                        <div style={{ fontWeight: 700, fontSize: "15px", color: "#1e293b" }}>{item.title}</div>
                        <div style={{ fontSize: "13px", color: "#64748b", marginTop: "2px" }}>{item.note}</div>
                      </div>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "ideas" && (
          <div>
            <h2 style={styles.sectionTitle}>💡 Προτάσεις & Ψηφοφορία</h2>
            <form onSubmit={handleAddIdea} style={{ ...styles.card, marginBottom: "24px", background: "#f8fafc", border: "1px dashed #cbd5e1" }}>
              <div style={{ fontWeight: 700, fontSize: "14px", marginBottom: "10px", color: "#334155" }}>+ Πρότεινε ένα νέο μέρος ή δραστηριότητα</div>
              <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "1fr 1fr" : "1fr", gap: "10px", marginBottom: "10px" }}>
                <input
                  type="text"
                  placeholder="Τίτλος (π.χ. Joe's Pizza, Central Park...)"
                  value={newIdeaTitle}
                  onChange={(e) => setNewIdeaTitle(e.target.value)}
                  style={{ ...styles.input, marginBottom: 0 }}
                />
                <input
                  type="text"
                  placeholder="Σύντομη περιγραφή / περιοχή"
                  value={newIdeaNote}
                  onChange={(e) => setNewIdeaNote(e.target.value)}
                  style={{ ...styles.input, marginBottom: 0 }}
                />
              </div>
              <div style={{ display: "flex", gap: "10px" }}>
                <input
                  type="url"
                  placeholder="Link φωτογραφίας (προαιρετικό)"
                  value={newIdeaPhoto}
                  onChange={(e) => setNewIdeaPhoto(e.target.value)}
                  style={{ ...styles.input, marginBottom: 0 }}
                />
                <button type="submit" style={styles.smallBtn}>Προσθήκη</button>
              </div>
            </form>

            <div style={{ display: "grid", gridTemplateColumns: isDesktop ? "repeat(3, 1fr)" : "1fr", gap: "18px" }}>
              {ideas.map((idea) => (
                <div key={idea.id} style={{ ...styles.card, padding: 0, overflow: "hidden", display: "flex", flexDirection: "column" }}>
                  <img src={idea.photo_url} alt={idea.title} style={{ width: "100%", height: "180px", objectFit: "cover" }} />
                  <div style={{ padding: "16px", flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between" }}>
                    <div>
                      <h3 style={{ margin: "0 0 6px", fontSize: "16px", color: "#0f172a" }}>{idea.title}</h3>
                      <p style={{ margin: "0 0 12px", fontSize: "13px", color: "#475569", lineHeight: 1.4 }}>{idea.note}</p>
                    </div>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f1f5f9", paddingTop: "10px" }}>
                      <span style={{ fontSize: "12px", color: "#94a3b8" }}>Από: <strong>{idea.author}</strong></span>
                      <button onClick={() => handleVote(idea.id, idea.votes)} style={styles.voteBtn}>
                        ▲ {idea.votes}
                      </button>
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
              <button onClick={fetchAllData} style={{ background: "#e0f2fe", border: "none", color: "#0284c7", padding: "6px 12px", borderRadius: "8px", fontWeight: "bold", fontSize: "12px", cursor: "pointer" }}>
                ↻ Ανανέωση
              </button>
            </div>
            <div style={{ ...styles.card, minHeight: "340px", maxHeight: "440px", overflowY: "auto", background: "#f8fafc" }}>
              {messages.length === 0 && (
                <p style={{ textAlign: "center", color: "#94a3b8", fontSize: "14px", marginTop: "120px" }}>
                  Δεν υπάρχουν μηνύματα ακόμα. Γράψε το πρώτο!
                </p>
              )}
              {messages.map((m) => {
                const isMe = m.sender === userName;
                return (
                  <div
                    key={m.id}
                    style={{
                      background: isMe ? "#0284c7" : "#ffffff",
                      color: isMe ? "#ffffff" : "#0f172a",
                      padding: "12px 16px",
                      borderRadius: "16px",
                      marginBottom: "10px",
                      maxWidth: "80%",
                      marginLeft: isMe ? "auto" : "0",
                      boxShadow: "0 1px 4px rgba(0,0,0,0.05)",
                    }}
                  >
                    <div style={{ fontSize: "11px", fontWeight: "bold", opacity: 0.85, marginBottom: "3px" }}>{m.sender}</div>
                    <div style={{ fontSize: "14px", lineHeight: 1.4 }}>{m.text}</div>
                  </div>
                );
              })}
            </div>
            <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "10px" }}>
              <input
                type="text"
                placeholder="Γράψε μήνυμα στην οικογένεια..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                style={{ ...styles.input, marginBottom: 0, background: "#fff", padding: "14px" }}
              />
              <button type="submit" style={{ ...styles.smallBtn, padding: "0 24px", fontSize: "14px" }}>Αποστολή</button>
            </form>
          </div>
        )}
      </main>

      {!isDesktop && (
        <nav style={styles.mobileNav}>
          {navItems.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                ...styles.mobileNavBtn,
                color: activeTab === tab.id ? "#0284c7" : "#64748b",
                background: activeTab === tab.id ? "#e0f2fe" : "transparent",
                fontWeight: activeTab === tab.id ? 700 : 500,
              }}
            >
              <div style={{ fontSize: "16px", marginBottom: "2px" }}>{tab.icon}</div>
              <div>{tab.label.split(" ")}</div>
            </button>
          ))}
        </nav>
      )}
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  loginScreen: { minHeight: "100vh", background: "linear-gradient(135deg, #0f172a 0%, #1e293b 100%)", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", fontFamily: "system-ui, -apple-system, sans-serif" },
  loginCard: { background: "rgba(30, 41, 59, 0.95)", padding: "36px", borderRadius: "24px", width: "100%", maxWidth: "380px", boxShadow: "0 20px 40px rgba(0,0,0,0.4)", border: "1px solid rgba(255,255,255,0.08)" },
  loginInput: { width: "100%", boxSizing: "border-box", padding: "14px", borderRadius: "12px", border: "1px solid #334155", background: "#0f172a", color: "#fff", marginBottom: "14px", fontSize: "15px" },
  primaryBtn: { width: "100%", padding: "14px", borderRadius: "12px", border: "none", background: "linear-gradient(90deg, #0284c7, #38bdf8)", color: "#0f172a", fontWeight: 800, fontSize: "16px", cursor: "pointer" },
  pageBg: { minHeight: "100vh", background: "#f1f5f9", color: "#0f172a", fontFamily: "system-ui, -apple-system, sans-serif" },
  heroHeader: { background: "linear-gradient(135deg, #0f172a 0%, #0369a1 100%)", color: "#fff", padding: "28px 20px", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" },
  heroInner: { maxWidth: "1040px", margin: "0 auto" },
  heroTag: { background: "rgba(255,255,255,0.15)", padding: "4px 10px", borderRadius: "20px", fontSize: "11px", fontWeight: 700, letterSpacing: "0.5px" },
  userBadge: { background: "rgba(255,255,255,0.15)", padding: "6px 14px", borderRadius: "20px", fontSize: "13px", fontWeight: 600 },
  logoutBtn: { background: "rgba(239, 68, 68, 0.25)", border: "1px solid rgba(239, 68, 68, 0.4)", color: "#fff", padding: "6px 12px", borderRadius: "20px", fontSize: "12px", cursor: "pointer" },
  desktopNav: { display: "flex", gap: "10px", marginTop: "24px", borderTop: "1px solid rgba(255,255,255,0.15)", paddingTop: "18px" },
  desktopNavBtn: { border: "none", padding: "10px 18px", borderRadius: "12px", fontSize: "14px", fontWeight: 700, cursor: "pointer", display: "flex", alignItems: "center", gap: "8px", transition: "all 0.2s" },
  mainContainer: { maxWidth: "1040px", margin: "0 auto", padding: "24px 20px" },
  sectionTitle: { fontSize: "20px", fontWeight: 800, margin: "0 0 18px", color: "#0f172a" },
  card: { background: "#ffffff", padding: "20px", borderRadius: "18px", boxShadow: "0 4px 15px rgba(0,0,0,0.04)", border: "1px solid #e2e8f0" },
  tag: { background: "#e0f2fe", color: "#0369a1", fontSize: "12px", fontWeight: 700, padding: "4px 12px", borderRadius: "12px" },
  codeBox: { background: "#f8fafc", border: "1px solid #e2e8f0", padding: "10px 14px", borderRadius: "10px", fontFamily: "monospace", fontSize: "15px", fontWeight: 700, color: "#0f172a", margin: "10px 0" },
  timePill: { background: "#e0f2fe", color: "#0369a1", fontSize: "12px", fontWeight: 800, padding: "4px 8px", borderRadius: "8px", flexShrink: 0 },
  input: { width: "100%", boxSizing: "border-box", padding: "12px", borderRadius: "10px", border: "1px solid #cbd5e1", marginBottom: "10px", fontSize: "14px", background: "#fff" },
  smallBtn: { background: "#0284c7", color: "#fff", border: "none", borderRadius: "10px", padding: "0 18px", fontWeight: 700, cursor: "pointer", whiteSpace: "nowrap" },
  voteBtn: { background: "#e0f2fe", color: "#0369a1", border: "none", borderRadius: "10px", padding: "8px 14px", fontWeight: 800, fontSize: "13px", cursor: "pointer" },
  mobileNav: { position: "fixed", bottom: 0, left: 0, right: 0, background: "#ffffff", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "space-around", padding: "8px 4px", boxShadow: "0 -4px 12px rgba(0,0,0,0.05)" },
  mobileNavBtn: { border: "none", padding: "6px 12px", borderRadius: "12px", fontSize: "11px", cursor: "pointer", flex: 1, maxWidth: "85px" },
};
