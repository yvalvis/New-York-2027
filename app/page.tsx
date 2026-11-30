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

  const [activeTab, setActiveTab] = useState<"tickets" | "schedule" | "ideas" | "chat">("tickets");
  const [tickets, setTickets] = useState<any[]>([]);
  const [ideas, setIdeas] = useState<any[]>([]);
  const [messages, setMessages] = useState<any[]>([]);

  const [newIdeaTitle, setNewIdeaTitle] = useState("");
  const [newIdeaNote, setNewIdeaNote] = useState("");
  const [newIdeaPhoto, setNewIdeaPhoto] = useState("");
  const [chatInput, setChatInput] = useState("");

  // Παίρνει το πρώτο κομμάτι του email ως όνομα (π.χ. kostas@gmail.com -> kostas)
  const userName = session?.user?.email ? session.user.email.split("@")[0] : "Μέλος";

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

  if (loading) {
    return <div style={styles.loginScreen}>Φόρτωση...</div>;
  }

  // --- ΟΘΟΝΗ ΣΥΝΔΕΣΗΣ (EMAIL & PASSWORD) ---
  if (!session) {
    return (
      <div style={styles.loginScreen}>
        <form onSubmit={handleLogin} style={styles.loginCard}>
          <h1 style={{ margin: "0 0 8px", fontSize: "24px", textAlign: "center" }}>New York 2027</h1>
          <p style={{ margin: "0 0 20px", fontSize: "14px", color: "#94a3b8", textAlign: "center" }}>
            Ιδιωτική πρόσβαση οικογένειας
          </p>
          {authError && (
            <div style={{ background: "#7f1d1d", color: "#fecaca", padding: "10px", borderRadius: "8px", fontSize: "13px", marginBottom: "12px", textAlign: "center" }}>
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
            Σύνδεση
          </button>
        </form>
      </div>
    );
  }

  // --- ΚΥΡΙΑ ΕΦΑΡΜΟΓΗ ---
  return (
    <div style={styles.appContainer}>
      <header style={styles.header}>
        <div>
          <div style={{ fontSize: "11px", opacity: 0.85, textTransform: "uppercase" }}>Οικογενειακό Ταξίδι</div>
          <h1 style={{ margin: "2px 0 0", fontSize: "20px" }}>New York 2027</h1>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <span style={styles.badge}>{userName}</span>
          <button onClick={handleLogout} style={{ background: "rgba(255,255,255,0.2)", border: "none", color: "#fff", padding: "6px 10px", borderRadius: "12px", fontSize: "11px", cursor: "pointer" }}>
            Έξοδος
          </button>
        </div>
      </header>

      <main style={{ padding: "16px" }}>
        {activeTab === "tickets" && (
          <div>
            <h2 style={styles.sectionTitle}>Εισιτήρια & Διαμονή</h2>
            {tickets.map((t) => (
              <div key={t.id} style={styles.card}>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "6px" }}>
                  <span style={styles.tag}>{t.category}</span>
                  <span style={{ fontSize: "12px", color: "#64748b" }}>{t.date_info}</span>
                </div>
                <h3 style={{ margin: "4px 0", fontSize: "16px" }}>{t.title}</h3>
                <div style={styles.codeBox}>{t.code}</div>
                <p style={{ margin: 0, fontSize: "13px", color: "#475569" }}>{t.details}</p>
              </div>
            ))}
          </div>
        )}

        {activeTab === "schedule" && (
          <div>
            <h2 style={styles.sectionTitle}>Ημερήσιο Πρόγραμμα</h2>
            {SCHEDULE.map((dayBlock, idx) => (
              <div key={idx} style={styles.card}>
                <h3 style={{ margin: "0 0 12px", color: "#0284c7", fontSize: "16px", borderBottom: "1px solid #e2e8f0", paddingBottom: "8px" }}>
                  {dayBlock.day}
                </h3>
                {dayBlock.items.map((item, i) => (
                  <div key={i} style={{ display: "flex", gap: "12px", marginBottom: "10px" }}>
                    <span style={{ fontSize: "12px", fontWeight: "bold", color: "#64748b", width: "45px" }}>{item.time}</span>
                    <div>
                      <div style={{ fontWeight: "bold", fontSize: "14px" }}>{item.title}</div>
                      <div style={{ fontSize: "12px", color: "#64748b" }}>{item.note}</div>
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}

        {activeTab === "ideas" && (
          <div>
            <h2 style={styles.sectionTitle}>Προτάσεις & Ψηφοφορία</h2>
            <form onSubmit={handleAddIdea} style={styles.card}>
              <input
                type="text"
                placeholder="Πρότεινε μαγαζί, μουσείο ή βόλτα..."
                value={newIdeaTitle}
                onChange={(e) => setNewIdeaTitle(e.target.value)}
                style={styles.input}
              />
              <input
                type="text"
                placeholder="Σύντομη περιγραφή / περιοχή"
                value={newIdeaNote}
                onChange={(e) => setNewIdeaNote(e.target.value)}
                style={styles.input}
              />
              <div style={{ display: "flex", gap: "8px" }}>
                <input
                  type="url"
                  placeholder="Link φωτογραφίας (προαιρετικό)"
                  value={newIdeaPhoto}
                  onChange={(e) => setNewIdeaPhoto(e.target.value)}
                  style={{ ...styles.input, marginBottom: 0 }}
                />
                <button type="submit" style={styles.smallBtn}>+ Προσθήκη</button>
              </div>
            </form>

            {ideas.map((idea) => (
              <div key={idea.id} style={{ ...styles.card, padding: 0, overflow: "hidden" }}>
                <img src={idea.photo_url} alt={idea.title} style={{ width: "100%", height: "150px", objectFit: "cover" }} />
                <div style={{ padding: "14px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <div>
                    <h3 style={{ margin: "0 0 4px", fontSize: "15px" }}>{idea.title}</h3>
                    <p style={{ margin: "0 0 6px", fontSize: "13px", color: "#475569" }}>{idea.note}</p>
                    <span style={{ fontSize: "11px", color: "#94a3b8" }}>Από: {idea.author}</span>
                  </div>
                  <button onClick={() => handleVote(idea.id, idea.votes)} style={styles.voteBtn}>
                    ▲ {idea.votes}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTab === "chat" && (
          <div>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h2 style={styles.sectionTitle}>Family Chat</h2>
              <button onClick={fetchAllData} style={{ background: "none", border: "none", color: "#0284c7", fontWeight: "bold", cursor: "pointer" }}>
                ↻ Ανανέωση
              </button>
            </div>
            <div style={{ ...styles.card, minHeight: "280px", maxHeight: "380px", overflowY: "auto" }}>
              {messages.map((m) => (
                <div key={m.id} style={{ background: "#f1f5f9", padding: "10px", borderRadius: "10px", marginBottom: "8px" }}>
                  <div style={{ fontSize: "11px", fontWeight: "bold", color: "#0284c7" }}>{m.sender}</div>
                  <div style={{ fontSize: "14px", marginTop: "2px" }}>{m.text}</div>
                </div>
              ))}
            </div>
            <form onSubmit={handleSendMessage} style={{ display: "flex", gap: "8px" }}>
              <input
                type="text"
                placeholder="Γράψε μήνυμα..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                style={{ ...styles.input, marginBottom: 0, background: "#fff" }}
              />
              <button type="submit" style={styles.smallBtn}>Αποστολή</button>
            </form>
          </div>
        )}
      </main>

      <nav style={styles.nav}>
        {[
          { id: "tickets", label: "Εισιτήρια" },
          { id: "schedule", label: "Πρόγραμμα" },
          { id: "ideas", label: "Ιδέες" },
          { id: "chat", label: "Chat" },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            style={{
              ...styles.navBtn,
              color: activeTab === tab.id ? "#0284c7" : "#64748b",
              background: activeTab === tab.id ? "#e0f2fe" : "transparent",
              fontWeight: activeTab === tab.id ? "bold" : "normal",
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  loginScreen: { minHeight: "100vh", background: "#0f172a", color: "#fff", display: "flex", alignItems: "center", justifyContent: "center", padding: "20px", fontFamily: "sans-serif" },
  loginCard: { background: "#1e293b", padding: "30px", borderRadius: "20px", width: "100%", maxWidth: "360px", boxShadow: "0 10px 25px rgba(0,0,0,0.3)" },
  loginInput: { width: "100%", boxSizing: "border-box", padding: "12px", borderRadius: "10px", border: "none", background: "#334155", color: "#fff", marginBottom: "12px", fontSize: "15px" },
  primaryBtn: { width: "100%", padding: "14px", borderRadius: "10px", border: "none", background: "#0ea5e9", color: "#0f172a", fontWeight: "bold", fontSize: "16px", cursor: "pointer" },
  appContainer: { minHeight: "100vh", background: "#f8fafc", color: "#0f172a", maxWidth: "460px", margin: "0 auto", paddingBottom: "80px", fontFamily: "sans-serif", boxShadow: "0 0 20px rgba(0,0,0,0.08)" },
  header: { background: "#0284c7", color: "#fff", padding: "20px", borderBottomLeftRadius: "24px", borderBottomRightRadius: "24px", display: "flex", justifyContent: "space-between", alignItems: "center" },
  badge: { background: "#0369a1", padding: "6px 12px", borderRadius: "20px", fontSize: "12px" },
  sectionTitle: { fontSize: "18px", margin: "0 0 12px", color: "#1e293b" },
  card: { background: "#fff", padding: "16px", borderRadius: "16px", marginBottom: "12px", boxShadow: "0 2px 8px rgba(0,0,0,0.04)", border: "1px solid #f1f5f9" },
  tag: { background: "#e0f2fe", color: "#0369a1", fontSize: "11px", fontWeight: "bold", padding: "3px 10px", borderRadius: "12px" },
  codeBox: { background: "#f1f5f9", padding: "8px 12px", borderRadius: "8px", fontFamily: "monospace", fontSize: "14px", margin: "8px 0" },
  input: { width: "100%", boxSizing: "border-box", padding: "10px", borderRadius: "10px", border: "1px solid #cbd5e1", marginBottom: "8px", fontSize: "14px" },
  smallBtn: { background: "#0284c7", color: "#fff", border: "none", borderRadius: "10px", padding: "0 16px", fontWeight: "bold", cursor: "pointer", whiteSpace: "nowrap" },
  voteBtn: { background: "#e0f2fe", color: "#0369a1", border: "none", borderRadius: "10px", padding: "10px 14px", fontWeight: "bold", cursor: "pointer" },
  nav: { position: "fixed", bottom: 0, left: 0, right: 0, maxWidth: "460px", margin: "0 auto", background: "#fff", borderTop: "1px solid #e2e8f0", display: "flex", justifyContent: "space-around", padding: "10px 0" },
  navBtn: { border: "none", padding: "8px 14px", borderRadius: "10px", fontSize: "13px", cursor: "pointer" },
};
